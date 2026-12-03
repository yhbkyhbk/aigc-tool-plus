# aigc-tool-plus 常见问题

## 打开 7860 端口时提示连接被拒绝

确认网页服务正在运行。Windows 需要按 [启动说明](../../../README_zh.md) 分别启动剪辑工具服务和网页服务。网页在 `127.0.0.1:7860`，剪辑工具服务默认在 `127.0.0.1:8001/mcp`。如果网页能打开但剪辑工具无法连接，查看 MCP 窗口的日志及 `config.toml` 的 `[local_mcp_server]` 端口设置。

## PowerShell 禁止运行激活脚本

可以直接使用 `.\.venv\Scripts\python.exe` 执行安装和启动命令。参见 [README](../../../README_zh.md)。

## 找不到模型、字体或 FFmpeg

检查 `.storyline/models/transnetv2-pytorch-weights.pth` 和 `resource/fonts/font_info.json`。如果解压程序创建了额外的外层文件夹，将包内内容移动到说明中的位置。然后在启动服务的终端分别运行 `ffmpeg -version` 和 `ffprobe -version` 检查是否能找到命令。

## 发送指令后提示 HTTP 401

根据报错里的模型类型核对密钥、接口地址、工作空间和权限，详见 [模型与服务配置](api-key.md#http-401)。

## 导入文件夹后看不到所有文件

项目素材默认上限为 100 个。确认缺失文件属于受支持的图片、音频或视频格式，并查看上传提示中是否有失败或达到上限的信息。
