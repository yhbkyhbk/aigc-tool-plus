# aigc-tool-plus user guide

Follow the [README](../../../README.md) to install dependencies and start the web and editing tool services.

## Manage projects and media

Choose **新建项目** (New project) in the sidebar and enter a unique name. Double-click a project name to rename it inline. You can also right-click a project to rename or delete it. Download any videos you want to keep before deleting a project.

In **项目素材** (Project media), choose **上传素材** (Upload media) and select files or a folder. Folder imports include supported files in subfolders. The default limit is 100 media items per project, and you can mix images and videos. If your browser cannot select folders, upload multiple files instead.

## Edit and export

1. Set up the LLM and VLM using the [model configuration guide](api-key.md).
2. In **AI 剪辑** (AI editing), describe the edit. Include a target duration, shots to include or avoid, and any caption or sound requirements.
3. Click **发送** (Send) and follow the results in the step cards. To revise the edit, send a follow-up in the same project, for example “Keep the opening, remove the duplicate application shot, and hold the packaging shot for one more second.”
4. In **成片** (Finished videos), preview and download the rendered video. The list follows the selected project.

## Add editing resources

| Resource | Path | How to add it |
| --- | --- | --- |
| Music | `resource/bgms/` | Add audio you have permission to use and follow existing entries in `meta.json` to describe and tag it. |
| Fonts | `resource/fonts/` | Add the font and update `font_info.json`. |
| Copy templates | `resource/script_templates/` | Follow the existing template format and update `meta.json` in the same directory. |
| Editing skills | `.storyline/skills/` | Create a directory with a `SKILL.md`. Give it a `name` that matches the directory and a `description` of when to use it, then document the editing steps and constraints. |

Restart the editing tool server after changing these resources. See [troubleshooting](faq.md) for startup and rendering issues.
