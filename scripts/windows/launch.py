import argparse
from contextlib import ExitStack
from hashlib import file_digest
import msvcrt
import os
from pathlib import Path, PurePosixPath
import shutil
import socket
import stat
import subprocess
import sys
from tempfile import TemporaryDirectory
import time
import tomllib
from urllib.request import ProxyHandler, build_opener, urlopen
import webbrowser
from zipfile import ZipFile


ROOT = Path(__file__).resolve().parent
ASSET_BASE = "https://image-url-2-feature-1251524319.cos.ap-shanghai.myqcloud.com/openstoryline"
FFMPEG_URL = "https://www.gyan.dev/ffmpeg/builds/packages/ffmpeg-9.0.2-essentials_build.zip"
FFMPEG_SHA256 = "60f467265b1e312373dbcd92200c2618a74850f98d3d078e94296bb3fa2047ba"
PORT = 17860
APP_URL = f"http://127.0.0.1:{PORT}/"
LOCAL_HTTP = build_opener(ProxyHandler({}))


def download(url: str, target: Path) -> None:
    print(f"正在下载 {target.name}，请保持网络连接。", flush=True)
    with urlopen(url, timeout=60) as response, target.open("wb") as output:
        total = int(response.headers.get("Content-Length") or 0)
        downloaded = last_report = 0
        while chunk := response.read(1024 * 1024):
            output.write(chunk)
            downloaded += len(chunk)
            if downloaded - last_report >= 32 * 1024 * 1024:
                progress = f" / {total / 1024**2:.0f} MB" if total else ""
                print(f"  {downloaded / 1024**2:.0f} MB{progress}", flush=True)
                last_report = downloaded
    if total and downloaded != total:
        raise OSError(f"{target.name} 下载不完整。")


def unpack(archive: ZipFile, destination: Path) -> None:
    for entry in archive.infolist():
        relative = PurePosixPath(entry.filename)
        if (relative.is_absolute() or ".." in relative.parts
                or any(":" in part or "\\" in part for part in relative.parts)
                or stat.S_ISLNK(entry.external_attr >> 16)):
            raise ValueError(f"压缩包内含不支持的路径：{entry.filename}")
        archive.extract(entry, destination)


def install_zip(url: str, destination: Path, expected: tuple[str, ...], digest: str = "") -> None:
    if all((destination / item).is_file() for item in expected):
        return
    with TemporaryDirectory(prefix="download-", dir=ROOT / "logs") as temp_name:
        temp = Path(temp_name)
        archive_path = temp / url.rsplit("/", 1)[-1]
        download(url, archive_path)
        if digest:
            with archive_path.open("rb") as stream:
                actual = file_digest(stream, "sha256").hexdigest()
            if actual != digest:
                raise ValueError(f"{archive_path.name} 的 SHA-256 校验失败。")
        unpacked = temp / "unpacked"
        with ZipFile(archive_path) as archive:
            unpack(archive, unpacked)
        source = unpacked
        if digest:
            matches = list(unpacked.glob("*/bin/ffmpeg.exe"))
            if len(matches) != 1:
                raise ValueError("FFmpeg 压缩包结构与预期不符。")
            source = matches[0].parent.parent
        if not all((source / item).is_file() for item in expected):
            raise ValueError(f"{archive_path.name} 缺少项目需要的文件。")
        destination.parent.mkdir(parents=True, exist_ok=True)
        if destination.exists():
            shutil.copytree(source, destination, dirs_exist_ok=True)
        else:
            source.rename(destination)


def prepare_resources() -> None:
    install_zip(f"{ASSET_BASE}/models.zip", ROOT / ".storyline/models", (
        "transnetv2-pytorch-weights.pth", "all-MiniLM-L6-v2/config.json",
        "all-MiniLM-L6-v2/model.safetensors",
    ))
    install_zip(f"{ASSET_BASE}/resource.zip", ROOT / "resource", (
        "fonts/font_info.json", "fonts/SourceHanSansSC/SourceHanSansSC-Normal.otf",
        "bgms/meta.json", "script_templates/meta.json", "tts/tts_providers.json",
        "unicode_emojis.json",
    ))
    install_zip(FFMPEG_URL, ROOT / "tools/ffmpeg", (
        "bin/ffmpeg.exe", "bin/ffprobe.exe",
    ), FFMPEG_SHA256)


def require_free_port(port: int) -> None:
    with socket.socket() as connection:
        connection.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        try:
            connection.bind(("127.0.0.1", port))
        except OSError as exc:
            raise RuntimeError(f"本地端口 {port} 已被占用。请关闭其他正在运行的测试版后重试。") from exc


def wait_started(process: subprocess.Popen, port: int, url: str | None = None) -> None:
    started = time.monotonic()
    limit = started + 300
    next_report = started + 20
    while time.monotonic() < limit:
        if process.poll() is not None:
            raise RuntimeError(f"服务启动失败，请查看 logs 内的日志。端口 {port}。")
        now = time.monotonic()
        if now >= next_report:
            print(f"仍在加载服务（端口 {port}），已等待 {int(now - started)} 秒。", flush=True)
            next_report = now + 20
        try:
            if url:
                with LOCAL_HTTP.open(url, timeout=2) as response:
                    if response.status == 200:
                        return
            else:
                with socket.create_connection(("127.0.0.1", port), timeout=1):
                    return
        except OSError:
            time.sleep(0.4)
    raise RuntimeError(f"服务启动超时，请查看 logs 内的日志。端口 {port}。")


def stop_services(processes: list[subprocess.Popen]) -> None:
    for process in reversed(processes):
        if process.poll() is None:
            process.terminate()
    for process in processes:
        try:
            process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def run_services(no_browser: bool, smoke_test: bool) -> None:
    with (ROOT / "config.toml").open("rb") as stream:
        mcp_port = tomllib.load(stream)["local_mcp_server"]["port"]
    require_free_port(PORT)
    require_free_port(mcp_port)
    system = Path(os.environ["SystemRoot"])
    ffmpeg_dir = ROOT / "tools/ffmpeg/bin"
    env = dict(os.environ)
    for variable in ("PYTHONHOME", "PYTHONDONTWRITEBYTECODE", "PYTHONPYCACHEPREFIX",
                     "VIRTUAL_ENV", "OPENSTORYLINE_CONFIG", "FFMPEG_BINARY", "FFMPEG_BIN",
                     "FFPROBE_BIN", "IMAGEIO_FFMPEG_EXE", "CONDA_PREFIX"):
        env.pop(variable, None)
    env.update(
        PYTHONPATH=str(ROOT / "src"), PYTHONNOUSERSITE="1", PYTHONUTF8="1",
        OPENSTORYLINE_CONFIG=str(ROOT / "config.toml"),
        FFMPEG_BIN=str(ffmpeg_dir / "ffmpeg.exe"), FFPROBE_BIN=str(ffmpeg_dir / "ffprobe.exe"),
        FFMPEG_BINARY=str(ffmpeg_dir / "ffmpeg.exe"),
        IMAGEIO_FFMPEG_EXE=str(ffmpeg_dir / "ffmpeg.exe"),
        PATH=os.pathsep.join(map(str, (ffmpeg_dir, Path(sys.executable).parent,
                                     system / "System32", system))),
    )
    processes: list[subprocess.Popen] = []
    with ExitStack() as stack:
        stack.callback(stop_services, processes)
        print("正在启动剪辑工具和网页服务…", flush=True)
        services = (
            ("mcp", ["open_storyline.mcp.server"], mcp_port, None),
            ("web", ["uvicorn", "agent_fastapi:app", "--host", "127.0.0.1", "--port", str(PORT)],
             PORT, APP_URL),
        )
        for name, command, port, url in services:
            log = stack.enter_context((ROOT / f"logs/{name}.log").open("wb"))
            child = subprocess.Popen([sys.executable, "-u", "-m", *command], cwd=ROOT,
                                     env=env, stdout=log, stderr=subprocess.STDOUT)
            processes.append(child)
            wait_started(child, port, url)
        print(f"已启动 {APP_URL}", flush=True)
        if smoke_test:
            return
        if not no_browser:
            webbrowser.open(APP_URL)
        print("关闭此窗口或按 Ctrl+C 停止服务。", flush=True)
        while all(process.poll() is None for process in processes):
            time.sleep(0.6)
        raise RuntimeError("剪辑服务意外退出，请查看 logs 内的日志。")


def main() -> int:
    parser = argparse.ArgumentParser(description="aigc-tool-plus Windows 测试版启动器")
    parser.add_argument("--no-browser", action="store_true", help="启动时不打开浏览器")
    parser.add_argument("--smoke-test", action="store_true", help="验证服务启动，然后退出")
    args = parser.parse_args()
    (ROOT / "logs").mkdir(exist_ok=True)
    try:
        with (ROOT / "logs/launcher.lock").open("a+b") as lock:
            try:
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            except OSError as exc:
                raise RuntimeError(f"已有一个启动器正在运行。可在浏览器打开 {APP_URL}") from exc
            prepare_resources()
            run_services(args.no_browser, args.smoke_test)
    except KeyboardInterrupt:
        return 0
    except Exception as exc:
        print(f"启动失败：{exc}", file=sys.stderr, flush=True)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
