# aigc-tool-plus

[简体中文](README_zh.md) · [English](README.md)

**aigc-tool-plus** 是一个以项目为单位的 AI 视频剪辑工具。把已有的图片和视频导入项目，用中文描述想要的时长、镜头和节奏，查看每个步骤的执行结果，并在成片区下载视频。

## 可以做什么

- **管理项目**：素材、剪辑对话和成片按项目保存。项目可以新建、重命名和删除，项目名不能重复。
- **整理本地素材**：选择多个文件，或导入包含多级子目录的文件夹。默认每个项目可导入 100 个素材。
- **用自然语言剪辑**：通过镜头切分、画面理解、片段筛选、文案生成和时间线编排，将素材组合成视频。可以继续在同一项目中提出调整要求。
- **按任务配置模型**：文字和视觉模型可独立指定。按需接入配音、AI 转场和 Pexels 素材搜索。

## 安装与启动

准备 Git、Python 3.11、以及命令行可用的 `ffmpeg` 和 `ffprobe`。克隆仓库后，在项目根目录执行后续命令。

```sh
git clone https://github.com/yhbkyhbk/aigc-tool-plus.git
cd aigc-tool-plus
```

### Windows（PowerShell）

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

下载 [镜头切分与检索模型](https://image-url-2-feature-1251524319.cos.ap-shanghai.myqcloud.com/openstoryline/models.zip) 和 [字体、音乐等基础资源](https://image-url-2-feature-1251524319.cos.ap-shanghai.myqcloud.com/openstoryline/resource.zip)。将模型包内容解压到 `.storyline/models/`，资源包内容解压到 `resource/`。确认能直接找到 `.storyline/models/transnetv2-pytorch-weights.pth` 和 `resource/fonts/font_info.json`。

在项目根目录打开两个 PowerShell 窗口。第一个运行剪辑工具服务：

```powershell
$env:PYTHONPATH = 'src'
.\.venv\Scripts\python.exe -m open_storyline.mcp.server
```

第二个运行网页后端：

```powershell
.\.venv\Scripts\python.exe -m uvicorn agent_fastapi:app --host 127.0.0.1 --port 7860
```

### macOS 与 Linux

`download.sh` 需要 `wget` 和 `unzip`。

```bash
python3.11 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
bash download.sh
HOST=127.0.0.1 bash run.sh
```

保持服务运行，浏览器打开 [http://127.0.0.1:7860/](http://127.0.0.1:7860/)。剪辑工具服务默认使用 `127.0.0.1:8001/mcp`。

### Windows 便携测试版

将打包生成的 `aigc-tool-plus-windows-x64.zip` 发给测试者。完整解压后双击 `aigc-tool-plus.exe`，应用会在默认浏览器打开。包内附带 Python、剪辑模型、基础资源和 FFmpeg。测试者需填写自己的 LLM 和 VLM 配置。使用本地 Qwen3-TTS 时，需单独安装和启动配音服务。

将上游 `models.zip`、`resource.zip`、Gyan 的 `ffmpeg-9.0.2-essentials_build.zip` 和对应的 FFmpeg 源码 `ffmpeg-9.0.2.tar.xz` 放入 `tmp`，也可用 `--assets-dir` 指定目录。在已安装项目依赖的 Windows x64 Python 3.11 虚拟环境中，从仓库根目录构建。

```powershell
.\.venv\Scripts\python.exe scripts/windows/build.py
```

测试包和 SHA-256 校验文件生成在 `dist/`。请分享生成的 ZIP。

## 第一次剪辑

1. 打开「模型与服务」，分别填写 LLM 和 VLM 的模型名称、接口地址、API 密钥。LLM 负责理解指令、规划和文案，VLM 负责分析图片与视频采样画面。两者都使用兼容 OpenAI Chat Completions 的接口，VLM 所用模型还须支持图片输入。
2. 在左侧新建项目并输入项目名。进入「项目素材」后，使用「上传素材」选择文件或文件夹。
3. 在「AI 剪辑」输入要求。Enter 用于换行，点击「发送」提交。可以指定时长、必用镜头、字幕和配音需求。
4. 渲染结束后，在「成片」预览或下载视频。

> 把这个项目里的素材剪成约 15 秒的短片。开头用产品特写，中段展示开盖和质地，结尾停留在完整包装。保留清晰的现场声，字幕简短，不用配音。

配音、AI 转场和 Pexels 搜索仅在使用对应能力时配置。各服务按供应商规则计费。使用远程模型时，剪辑指令和供模型分析的素材画面可能会发给对应服务商。[模型和密钥配置](docs/source/zh/api-key.md)

## 剪辑节点地图

实线表示常见剪辑步骤，虚线表示按需求使用的节点。具体调用由素材和剪辑要求决定。

```mermaid
flowchart TD
    search[搜索素材] -.-> load[读取项目素材]
    load --> split[镜头切分]
    split --> understand[理解素材]
    understand --> filter[筛选片段]
    filter --> group[片段分组]
    group --> script[生成文案]
    group --> timeline[组织时间线]
    script --> timeline
    script -.-> voice[生成配音] -.-> timeline
    script -.-> music[推荐背景音乐] -.-> timeline
    group -.-> style[推荐花字与转场] -.-> timeline
    timeline --> render[渲染成片]
```

[节点参数与输出字段](web/node_map/workflow.json)

## 仓库结构

| 路径 | 内容 |
| --- | --- |
| `web/` | 项目工作区与节点说明 |
| `agent_fastapi.py` | 网页、项目与素材接口 |
| `src/open_storyline/` | 剪辑 Agent、MCP 服务、剪辑节点与渲染 |
| `config.toml` | 服务地址、模型配置和节点参数 |
| `prompts/`、`.storyline/skills/` | 节点提示词与剪辑技能 |
| `outputs/` | 本地上传素材和渲染成片 |

[使用指南](docs/source/zh/guide.md) · [模型和密钥](docs/source/zh/api-key.md) · [常见问题](docs/source/zh/faq.md)

## 来源与许可

由 [yhbkyhbk](https://github.com/yhbkyhbk) 维护。项目基于 FireRedTeam 的 [FireRed-OpenStoryline](https://github.com/FireRedTeam/FireRed-OpenStoryline) 开发，保留上游署名并沿用 [Apache License 2.0](LICENSE)。下载的模型、字体和音频适用各自的许可。
