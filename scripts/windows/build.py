"""Build a self-contained Windows x64 ZIP from the checkout and upstream assets."""

import argparse
from collections import deque
from hashlib import file_digest
from importlib.metadata import distributions
import json
import os
from pathlib import Path, PurePosixPath
import platform
import re
import shutil
import stat
import subprocess
import tarfile
import sys
from tempfile import TemporaryDirectory
import tomllib
from uuid import uuid4
from zipfile import ZIP_DEFLATED, ZipFile

from packaging.requirements import Requirement
from packaging.utils import canonicalize_name


SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent.parent
DIST = ROOT / "dist"
NAME = "aigc-tool-plus-windows-x64"
APP_DIRS = ("src", "web", "prompts", "docs", ".storyline/skills")
APP_FILES = ("agent_fastapi.py", "cli.py", "README.md", "README_zh.md", "LICENSE", "requirements.txt", "scripts/qwen_tts_server.py")
FFMPEG_ARCHIVE = "ffmpeg-9.0.2-essentials_build.zip"
FFMPEG_SOURCE = "ffmpeg-9.0.2.tar.xz"
FFMPEG_SHA256 = "60f467265b1e312373dbcd92200c2618a74850f98d3d078e94296bb3fa2047ba"
SENSITIVE_FIELD = re.compile(r"(api_key|access_token|password|secret)$", re.I)


def git(*args: str) -> bytes:
    return subprocess.check_output(
        ["git", "-c", f"safe.directory={ROOT.as_posix()}", *args], cwd=ROOT
    )


def check_config(node: dict) -> None:
    for key, value in node.items():
        if isinstance(value, dict):
            check_config(value)
        elif SENSITIVE_FIELD.search(key) and value:
            raise RuntimeError(f"Remove the value of {key} from the committed config before packaging.")
        elif isinstance(value, str) and re.match(r"^(?:[a-zA-Z]:[\\/]|[\\/]{2}|/Users/)", value):
            raise RuntimeError(f"The committed config contains a local path in {key}.")


def add_application(bundle: ZipFile) -> None:
    # Use tracked paths for the application and the committed template for credentials.
    tracked = git("ls-files", "-z", "--", *APP_DIRS, *APP_FILES).decode("utf-8").split("\0")
    for relative in filter(None, tracked):
        bundle.write(ROOT / relative, f"{NAME}/app/{relative}")
    config = git("show", "HEAD:config.toml").decode("utf-8")
    check_config(tomllib.loads(config))
    config, replacements = re.subn(r"(?m)^(port\s*=\s*)8001\b", r"\g<1>18001", config)
    if replacements != 1:
        raise RuntimeError("Expected one default MCP port in config.toml.")
    bundle.writestr(f"{NAME}/app/config.toml", config)
    bundle.write(SCRIPTS / "launch.py", f"{NAME}/app/launch.py")


def add_assets(bundle: ZipFile, assets_dir: Path) -> None:
    ffmpeg_archive = assets_dir / FFMPEG_ARCHIVE
    with ffmpeg_archive.open("rb") as stream:
        if file_digest(stream, "sha256").hexdigest() != FFMPEG_SHA256:
            raise RuntimeError("The FFmpeg archive failed its SHA-256 check.")
    sources = (
        ("models.zip", ".storyline/models"),
        ("resource.zip", "resource"),
        (FFMPEG_ARCHIVE, "tools/ffmpeg"),
    )
    for filename, target in sources:
        with ZipFile(assets_dir / filename) as archive:
            for item in archive.infolist():
                path = PurePosixPath(item.filename)
                if (path.is_absolute() or ".." in path.parts or "\\" in item.filename
                        or ":" in item.filename or stat.S_ISLNK(item.external_attr >> 16)):
                    raise ValueError(f"Unexpected path in {filename}: {item.filename}")
                if item.is_dir() or any(part.startswith(".") for part in path.parts):
                    continue
                if filename == FFMPEG_ARCHIVE:
                    path = PurePosixPath(*path.parts[1:])
                    if str(path) not in {"bin/ffmpeg.exe", "bin/ffprobe.exe", "LICENSE", "README.txt"}:
                        continue
                with archive.open(item) as source, bundle.open(f"{NAME}/app/{target}/{path}", "w") as output:
                    shutil.copyfileobj(source, output, length=1024 * 1024)
    source_archive = assets_dir / FFMPEG_SOURCE
    with tarfile.open(source_archive, "r:xz") as source:
        source.getmember("ffmpeg-9.0.2/configure")
    bundle.write(source_archive, f"{NAME}/app/tools/ffmpeg/{FFMPEG_SOURCE}")


def wheel_dependencies(site: Path):
    installed = {canonicalize_name(dist.metadata["Name"]): dist
                 for dist in distributions(path=[str(site)])}
    requirements = (ROOT / "requirements.txt").read_text(encoding="utf-8").splitlines()
    pending = deque(Requirement(line) for line in requirements if line and not line.startswith("#"))
    checked = set()
    copied = set()
    while pending:
        requirement = pending.popleft()
        name = canonicalize_name(requirement.name)
        selection = (name, frozenset(requirement.extras))
        if selection in checked:
            continue
        checked.add(selection)
        dist = installed.get(name)
        if dist is None or not requirement.specifier.contains(dist.version):
            raise RuntimeError(f"The build environment needs {requirement}.")
        if dist.read_text("direct_url.json"):
            raise RuntimeError(f"Install {name} from its package index before packaging.")
        if name not in copied:
            copied.add(name)
            yield dist
        extras = requirement.extras | {""}
        for declared in dist.requires or []:
            dependency = Requirement(declared)
            if not dependency.marker or any(dependency.marker.evaluate({"extra": extra}) for extra in extras):
                pending.append(dependency)


def add_dependencies(bundle: ZipFile, site: Path) -> None:
    for dist in wheel_dependencies(site):
        if dist.files is None:
            raise RuntimeError(f"Missing wheel file manifest for {dist.metadata['Name']}.")
        for entry in dist.files:
            relative = Path(entry)
            if ".." in relative.parts or relative.is_absolute() or "__pycache__" in relative.parts:
                continue
            source = site / relative
            if source.suffix in {".pyc", ".pyo"}:
                continue
            if not source.is_file() or source.is_symlink():
                raise RuntimeError(f"Wheel file is missing or unexpected: {relative}")
            bundle.write(source, f"{NAME}/runtime/Lib/site-packages/{relative.as_posix()}")


def add_tree(bundle: ZipFile, root: Path, target: str, skipped: set[str]) -> None:
    for current, subdirs, files in os.walk(root):
        subdirs[:] = sorted(set(subdirs) - skipped)
        for filename in sorted(files):
            source = Path(current) / filename
            if source.suffix in {".pyc", ".pyo", ".pdb"}:
                continue
            relative = source.relative_to(root).as_posix()
            bundle.write(source, f"{NAME}/runtime/{target}/{relative}")


def add_runtime(bundle: ZipFile) -> None:
    base = Path(sys.base_prefix)
    site = Path(sys.prefix) / "Lib/site-packages"
    add_tree(bundle, base / "Lib", "Lib", {
        "site-packages", "__pycache__", "test", "tests", "idlelib", "ensurepip",
    })
    add_tree(bundle, base / "DLLs", "DLLs", set())
    library = base / "Library/bin"
    binaries = {p.name.lower(): p for p in (*base.glob("*.dll"), *library.glob("*.dll"))}
    for binary in (*binaries.values(), base / "python.exe"):
        bundle.write(binary, f"{NAME}/runtime/{binary.name}")
    for license_file in (*base.glob("LICENSE*.txt"), *base.glob("LICENSE")):
        if license_file.is_file():
            bundle.write(license_file, f"{NAME}/runtime/{license_file.name}")
    # Preserve Conda's notices for the redistributed Python and native libraries.
    for manifest in sorted((base / "conda-meta").glob("*.json")):
        package = json.loads(manifest.read_text(encoding="utf-8"))
        files = package.get("files", [])
        if not any(path.endswith(".dll") or path == "python.exe" for path in files):
            continue
        origin = package.get("link", {}).get("source")
        if origin and (folder := Path(origin) / "info/licenses").is_dir():
            add_tree(bundle, folder, f"licenses/{package['name']}", set())
    add_dependencies(bundle, site)


def build(output_dir: Path, assets_dir: Path) -> Path:
    if sys.platform != "win32" or platform.machine().upper() != "AMD64" or sys.version_info[:2] != (3, 11):
        raise RuntimeError("Build from a 64-bit Python 3.11 virtual environment on Windows.")
    if sys.prefix == sys.base_prefix:
        raise RuntimeError("Build using the project's prepared .venv.")
    compiler = Path(os.environ["SystemRoot"]) / "Microsoft.NET/Framework64/v4.0.30319/csc.exe"
    if not compiler.is_file():
        raise RuntimeError("The Windows .NET Framework C# compiler is required for the launcher.")

    for filename in ("models.zip", "resource.zip", FFMPEG_ARCHIVE, FFMPEG_SOURCE):
        if not (assets_dir / filename).is_file():
            raise FileNotFoundError(assets_dir / filename)
    output_dir.mkdir(parents=True, exist_ok=True)
    output = output_dir / f"{NAME}.zip"
    with TemporaryDirectory(prefix=".windows-build-", dir=output_dir) as folder:
        stage = Path(folder)
        launcher = stage / "aigc-tool-plus.exe"
        subprocess.run([str(compiler), "/nologo", "/target:exe", "/platform:x64",
                        f"/out:{launcher}", str(SCRIPTS / "Launcher.cs")], check=True, cwd=stage)
        # Create the archive in dist so its permissions are inherited from the
        # output directory, rather than the builder's private staging directory.
        archive = output_dir / f".{uuid4().hex}.zip"
        try:
            print("Adding the application and bundled runtime to the ZIP...", flush=True)
            with ZipFile(archive, "x", compression=ZIP_DEFLATED, compresslevel=1) as bundle:
                add_application(bundle)
                add_runtime(bundle)
                print("Adding the editing models, resources and FFmpeg...", flush=True)
                add_assets(bundle, assets_dir)
                bundle.write(launcher, f"{NAME}/{launcher.name}")
                instructions = SCRIPTS / "测试版使用说明.txt"
                bundle.write(instructions, f"{NAME}/{instructions.name}")
            with archive.open("rb") as stream:
                digest = file_digest(stream, "sha256").hexdigest()
            os.replace(archive, output)
        finally:
            archive.unlink(missing_ok=True)
    output.with_suffix(".zip.sha256").write_text(f"{digest}  {output.name}\n", encoding="ascii")
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=DIST)
    parser.add_argument("--assets-dir", type=Path, default=ROOT / "tmp")
    args = parser.parse_args()
    print(build(args.output_dir.resolve(), args.assets_dir.resolve()))
