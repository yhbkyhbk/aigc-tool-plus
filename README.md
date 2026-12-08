# aigc-tool-plus

[简体中文](README_zh.md) · [English](README.md)

**aigc-tool-plus** is a project-based AI video editor. Import your own images and videos, describe the edit you want, follow the editing steps, and export the finished video from the browser.

## What you can do

- **Manage separate projects.** Each project has its own media, editing conversation, and rendered videos. Create, rename, or delete projects from the sidebar.
- **Import local media.** Select individual files or import a folder with nested subfolders. The default limit is 100 media items per project.
- **Edit with natural-language instructions.** The workflow can split shots, analyze visuals, select and group clips, generate copy, and assemble a timeline. Follow up in the same project to refine an edit.
- **Choose models and services.** Configure the language and vision models independently. Connect voice synthesis, AI-generated transitions, and Pexels search as needed.

## Install and run

You need Git, Python 3.11, and `ffmpeg` and `ffprobe` on your `PATH`. Run the remaining commands from the repository root.

```sh
git clone https://github.com/yhbkyhbk/aigc-tool-plus.git
cd aigc-tool-plus
```

### Windows (PowerShell)

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Download the [shot detection and retrieval models](https://image-url-2-feature-1251524319.cos.ap-shanghai.myqcloud.com/openstoryline/models.zip) and [font, music, and template resources](https://image-url-2-feature-1251524319.cos.ap-shanghai.myqcloud.com/openstoryline/resource.zip). Extract the model archive into `.storyline/models/` and the resource archive into `resource/`. Check that `.storyline/models/transnetv2-pytorch-weights.pth` and `resource/fonts/font_info.json` exist at those paths.

Open two PowerShell windows in the repository root. In the first, start the editing tool server:

```powershell
$env:PYTHONPATH = 'src'
.\.venv\Scripts\python.exe -m open_storyline.mcp.server
```

In the second, start the web service:

```powershell
.\.venv\Scripts\python.exe -m uvicorn agent_fastapi:app --host 127.0.0.1 --port 7860
```

### macOS and Linux

The download script requires `wget` and `unzip`.

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
bash download.sh
HOST=127.0.0.1 bash run.sh
```

With both services running, open [http://127.0.0.1:7860/](http://127.0.0.1:7860/). The editing tool server defaults to `127.0.0.1:8001/mcp`.

### Portable Windows test build

Share the generated `aigc-tool-plus-windows-x64.zip` with testers. After extracting it in full, double-click `aigc-tool-plus.exe` to open the app in the default browser. The package includes Python, the editing models, basic resources, and FFmpeg. Testers supply their own LLM and VLM settings. Local Qwen3-TTS runs as a separate service with its own dependencies.

Prepare `models.zip` and `resource.zip` from the upstream resource downloads, Gyan's `ffmpeg-9.0.2-essentials_build.zip`, and the matching `ffmpeg-9.0.2.tar.xz` source archive in `tmp` (or pass `--assets-dir`). Build from the repository root with the project dependencies installed in a Windows x64 Python 3.11 virtual environment.

```powershell
.\.venv\Scripts\python.exe scripts/windows/build.py
```

The ZIP and its SHA-256 digest are written to `dist/`.

## Make your first edit

1. In **模型与服务** (Models and services), enter the model name, base URL, and API key for the LLM and VLM. The LLM handles instructions, planning, and copy. The VLM analyzes images and sampled video frames. Both use OpenAI-compatible Chat Completions endpoints, and the VLM must accept images.
2. Create a named project in the sidebar. In **项目素材** (Project media), use **上传素材** (Upload media) to select files or a folder.
3. In **AI 剪辑** (AI editing), describe your edit. Enter inserts a line break. Click **发送** (Send) to submit the prompt.
4. When rendering finishes, preview or download the video under **成片** (Finished videos).

> Make a roughly 15-second product video from the project media. Open with a close-up, show the lid opening and the product texture, then hold on the full packaging. Keep the original sound clear, use short captions, and skip the voiceover.

Configure voice synthesis, AI transitions, or Pexels only if your edit needs them. Service charges depend on the provider. When you use remote models, prompts and media frames selected for analysis may be sent to the configured provider. [Model and API key setup](docs/source/en/api-key.md)

## Editing workflow

Solid arrows show typical editing steps. Dashed arrows show optional steps. The tools used for a particular edit depend on the media and the request.

```mermaid
flowchart TD
    search[Search for media] -.-> load[Load project media]
    load --> split[Split shots]
    split --> understand[Analyze visuals]
    understand --> filter[Select clips]
    filter --> group[Group clips]
    group --> script[Write copy]
    group --> timeline[Build timeline]
    script --> timeline
    script -.-> voice[Generate voiceover] -.-> timeline
    script -.-> music[Select background music] -.-> timeline
    group -.-> style[Suggest caption styles and transitions] -.-> timeline
    timeline --> render[Render video]
```

[Node parameters and outputs](web/node_map/workflow.json)

## Repository layout

| Path | Contents |
| --- | --- |
| `web/` | Project workspace and node reference |
| `agent_fastapi.py` | Web, project, and media APIs |
| `src/open_storyline/` | Editing agent, MCP server, editing nodes, and rendering |
| `config.toml` | Service endpoints, model configuration, and node settings |
| `prompts/`, `.storyline/skills/` | Node prompts and editing skills |
| `outputs/` | Local uploads and rendered videos |

[User guide](docs/source/en/guide.md) · [Models and API keys](docs/source/en/api-key.md) · [Troubleshooting](docs/source/en/faq.md)

## Attribution and license

Maintained by [yhbkyhbk](https://github.com/yhbkyhbk). This project is based on FireRedTeam's [FireRed-OpenStoryline](https://github.com/FireRedTeam/FireRed-OpenStoryline) and retains its attribution and [Apache License 2.0](LICENSE). Downloaded models, fonts, and audio are subject to their own licenses.
