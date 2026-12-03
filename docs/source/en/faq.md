# aigc-tool-plus troubleshooting

## The browser reports a refused connection on port 7860

Check that the web service is running. On Windows, follow the [startup instructions](../../../README.md#windows-powershell) to start the web and editing tool services separately. The app runs at `127.0.0.1:7860`, and the editing tool server defaults to `127.0.0.1:8001/mcp`. If the app loads but cannot reach the tools, check the MCP terminal and the port under `[local_mcp_server]` in `config.toml`.

## PowerShell blocks the virtual environment activation script

Use `.\.venv\Scripts\python.exe` directly for installation and startup. See the [README](../../../README.md).

## A model, font, or FFmpeg is missing

Check for `.storyline/models/transnetv2-pytorch-weights.pth` and `resource/fonts/font_info.json`. If the extractor added an outer folder, move its contents to the documented location. Run `ffmpeg -version` and `ffprobe -version` in the same terminal you use to start the service.

## Sending an edit request returns HTTP 401

Use the model type from the error to check the key, endpoint, workspace, and permissions. See [model and service configuration](api-key.md#http-401).

## Some files are missing after a folder import

The default limit is 100 media items per project. Check that the missing files are in a supported image, audio, or video format, then look for upload errors or a limit message in the app.
