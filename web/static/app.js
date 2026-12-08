// /static/app.js
const $ = (sel) => document.querySelector(sel);
const DEVBAR_COLLAPSED_KEY = "openstoryline_devbar_collapsed";
const AUDIO_PREVIEW_MAX = 3;
const DEFAULT_MEDIA_LIMIT = 100;
const CUSTOM_MODEL_KEY = "__custom__";
const SESSION_ID_KEY = "openstoryline_session_id";
const SESSION_LIST_KEY = "openstoryline_session_list_v1";
const LANGUAGE_KEY = "openstoryline_language";
const WORKSPACE_PANELS = {
  media: "workspaceMedia",
  edit: "workspaceEdit",
  results: "workspaceResults",
  settings: "workspaceSettings",
};
let interfaceLanguage = localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "zh";

const __OS_I18N = {
  zh: {
    "workspace.projects": "项目",
    "workspace.modules": "项目模块",
    "workspace.new_project": "新建项目",
    "workspace.untitled": "未命名项目",
    "workspace.no_projects": "暂无项目",
    "workspace.edit": "AI 剪辑",
    "workspace.media": "项目素材",
    "workspace.results": "成片",
    "workspace.settings": "模型与服务",
    "workspace.start": "开始剪辑",
    "workspace.start_help": "从「项目素材」添加图片或视频，再描述你的剪辑需求。",
    "workspace.start_no_project": "从左侧新建或选择项目后开始剪辑。",
    "workspace.import": "上传素材",
    "workspace.import_file": "选择文件",
    "workspace.import_folder": "选择文件夹",
    "workspace.no_media": "还没有素材",
    "workspace.no_media_help": "上传或拖入图片和视频，再回到 AI 剪辑发送。",
    "workspace.media_no_project": "从左侧新建或选择项目后，即可上传素材。",
    "workspace.create_failed": "新建项目失败，请重试。",
    "workspace.create_confirm": "创建",
    "workspace.rename_project": "重命名项目",
    "workspace.rename_confirm": "保存",
    "workspace.name_required": "请输入项目名称。",
    "workspace.duplicate_name": "项目名称已存在，请换一个名称。",
    "workspace.rename_failed": "保存项目名称失败，请重试。",
    "workspace.create_busy": "请等待当前操作完成后再创建项目。",
    "workspace.rename_missing": "该项目已不在列表中。",
    "workspace.delete_project": "删除项目",
    "workspace.delete_prompt": "删除「{name}」及其项目素材和成片？",
    "workspace.delete_confirm": "删除",
    "workspace.delete_busy": "请等待当前操作完成后再删除项目。",
    "workspace.delete_failed": "删除项目失败，请重试。",
    "workspace.no_results": "还没有成片",
    "workspace.no_results_help": "渲染完成的视频会出现在这里。",
    "workspace.download": "下载",
    "workspace.pending_media": "待发送素材",
    "workspace.uploading_switch": "素材正在上传，完成后可以切换项目。",
    // topbar
    "main.greeting": "🎬 你好，创作者",

    // aria
    "aria.sidebar": "侧边栏",
    "aria.sidebar_scroll": "侧边栏滚动区",
    "composer.placeholder": "描述你的剪辑需求",
    "assistant.placeholder": "正在调用大模型中…",

    // sidebar
    "sidebar.new_chat": "创建新对话",
    "sidebar.history_title": "对话历史",
    "sidebar.history_empty": "暂无历史会话",
    "sidebar.history_aria": "历史会话列表",

    // common
    "common.retry_after_suffix": "（{seconds}s后再试）",

    // toast
    "toast.interrupt_failed": "打断失败：{msg}",
    "toast.pending_limit": "待发送素材已达上限（{max} 个），请先发送/删除后再上传。",
    "toast.media_limit": "项目素材已达上限（{max} 个）。",
    "toast.pending_limit_partial": "最多还能上传 {remain} 个素材（上限 {max}）。将只上传前 {remain} 个。",
    "toast.uploading": "正在上传素材中… {pct}%{extra}",
    "toast.uploading_file": "正在上传素材（{i}/{n}）：{name}… {pct}%{extra}",
    "toast.upload_failed": "上传失败：{msg}",
    "toast.folder_picker_unavailable": "当前浏览器无法选择文件夹，请用「上传素材」选择文件。",
    "toast.upload_project_changed": "当前项目已切换，请在要导入素材的项目中重新选择。",
    "toast.delete_failed": "删除失败：{msg}",
    "toast.uploading_cannot_send": "素材正在上传中，上传完成后才能发送。",
    "toast.switch_while_streaming": "正在生成回复，暂时无法切换会话。请先等待完成或打断当前回复。",
    "toast.session_restore_unavailable": "暂时无法从服务器恢复会话（网络或服务繁忙）。请稍后刷新或重试；本地会话 ID 已保留。",
    "toast.media_all_filtered": "仅支持上传视频或图片文件。",
    "toast.media_partial_filtered": "已过滤 {n} 个不支持的文件类型，仅上传视频/图片。",
    "toast.audio_not_supported": "暂不支持音频文件上传（后端尚未支持音频处理）。",

    // tools
    "tool.card.default_name": "工具调用",
    "tool.card.fallback_name": "MCP 工具",

    "tool.preview.render_title": "成片预览",
    "tool.preview.other_videos": "其它视频（点击预览）",
    "tool.preview.videos": "视频（点击预览）",
    "tool.preview.images": "图片（点击预览）",
    "tool.preview.audio": "音频",
    "tool.preview.listen": "试听",
    "tool.preview.split_shots": "镜头切分结果（点击预览）",

    "tool.preview.btn_modal": "弹窗预览",
    "tool.preview.btn_open": "打开",

    "tool.preview.more_items": "还有 {n} 个未展示",
    "tool.preview.more_audios": "还有 {n} 个音频未展示",

    "tool.preview.label.audio": "音频 {i}",
    "tool.preview.label.video": "视频 {i}",
    "tool.preview.label.image": "图片 {i}",
    "tool.preview.label.shot": "镜头 {i}",

    "preview.unsupported": "该类型暂不支持内嵌预览：",
    "preview.open_download": "打开/下载",
    "settings.language": "界面语言",
    "settings.menu": "设置",
    "settings.models_help": "配置剪辑、配音和素材搜索使用的模型与服务。",
    "subtitles.language": "粗剪字幕",
    "subtitles.chinese": "中文",
    "subtitles.english": "英文",
    "subtitles.review": "核对字幕",
    "subtitles.cue": "字幕 {number}",
    "subtitles.render": "渲染视频",
    "subtitles.download": "下载字幕",
    "settings.llm": "LLM 模型",
    "settings.vlm": "VLM 模型",
    "settings.tts": "TTS 配音",
    "settings.transition": "AI 转场",
    "settings.pexels": "Pexels 素材搜索",
    "settings.model": "模型名称",
    "settings.url": "接口地址",
    "settings.key": "API 密钥",
    "settings.required": "请在「模型与服务」填写 {model} 的模型名称、接口地址和 API 密钥。",
    "settings.invalid_url": "「{model}」的接口地址须为有效的 HTTP 或 HTTPS 地址。",
    "settings.url_scheme": "{model} 的接口地址须以 http:// 或 https:// 开头。",
    "workspace.project_name": "项目名称",
    "workspace.project_actions": "项目操作",
    "workspace.rename": "重命名",
    "workspace.delete": "删除",
    "common.cancel": "取消",
    "common.close": "关闭",
    "aria.scroll_bottom": "滚动到底部",
    "composer.region": "消息输入区",
    "composer.send": "发送",
    "composer.stop": "打断",
    "assistant.no_response": "（未生成最终答复）",
    "assistant.error": "发生错误：{message}",
    "toast.session_removed": "该会话已失效或不可用，已从历史列表中移除。",
    "toast.load_project_failed": "暂时无法加载该项目，请稍后重试。",
    "dev.sidebar": "开发者侧边栏",
    "dev.toggle": "收起/展开开发者侧边栏",
    "dev.summary": "工具执行摘要",
    "dev.no_summary": "（无摘要）",
  },
  en: {
    "workspace.projects": "Projects",
    "workspace.modules": "Project sections",
    "workspace.new_project": "New project",
    "workspace.untitled": "Untitled project",
    "workspace.no_projects": "No projects yet",
    "workspace.edit": "AI Editing",
    "workspace.media": "Project Media",
    "workspace.results": "Finished Videos",
    "workspace.settings": "Models & Services",
    "workspace.start": "Start editing",
    "workspace.start_help": "Add images or videos in Project Media, then describe your edit.",
    "workspace.start_no_project": "Create or select a project in the sidebar to start editing.",
    "workspace.import": "Upload media",
    "workspace.import_file": "Select files",
    "workspace.import_folder": "Select folder",
    "workspace.no_media": "No media yet",
    "workspace.no_media_help": "Upload or drop images and videos, then send them from AI Editing.",
    "workspace.media_no_project": "Create or select a project to upload media.",
    "workspace.create_failed": "Could not create the project. Try again.",
    "workspace.create_confirm": "Create",
    "workspace.rename_project": "Rename project",
    "workspace.rename_confirm": "Save",
    "workspace.name_required": "Enter a project name.",
    "workspace.duplicate_name": "A project already has that name. Choose another.",
    "workspace.rename_failed": "Could not save the project name. Try again.",
    "workspace.create_busy": "Wait for the current operation to finish before creating a project.",
    "workspace.rename_missing": "This project is no longer in the list.",
    "workspace.delete_project": "Delete project",
    "workspace.delete_prompt": "Delete “{name}” and its media and finished videos?",
    "workspace.delete_confirm": "Delete",
    "workspace.delete_busy": "Wait for the current operation to finish before deleting a project.",
    "workspace.delete_failed": "Could not delete the project. Try again.",
    "workspace.no_results": "No finished videos yet",
    "workspace.no_results_help": "Rendered videos will appear here.",
    "workspace.download": "Download",
    "workspace.pending_media": "Attached media",
    "workspace.uploading_switch": "Wait for the upload to finish before switching projects.",
    "main.greeting": "🎬 Hello, creator",
    "aria.sidebar": "Sidebar",
    "aria.sidebar_scroll": "Project sidebar",
    "composer.placeholder": "Describe your edit",
    "assistant.placeholder": "Preparing a response…",
    "sidebar.new_chat": "New chat",
    "sidebar.history_title": "Chat history",
    "sidebar.history_empty": "No chats yet",
    "sidebar.history_aria": "Chat history list",
    "common.retry_after_suffix": " (try again in {seconds}s)",
    "toast.interrupt_failed": "Could not stop the response: {msg}",
    "toast.pending_limit": "You can attach up to {max} files. Send or remove some before adding more.",
    "toast.media_limit": "This project has reached its limit of {max} media files.",
    "toast.pending_limit_partial": "Only the first {remain} files will upload. The limit is {max}.",
    "toast.uploading": "Uploading media… {pct}%{extra}",
    "toast.uploading_file": "Uploading {i} of {n}: {name}… {pct}%{extra}",
    "toast.upload_failed": "Upload failed: {msg}",
    "toast.folder_picker_unavailable": "This browser does not support folder selection. Select files instead.",
    "toast.upload_project_changed": "The active project changed. Select files again in the intended project.",
    "toast.delete_failed": "Could not delete: {msg}",
    "toast.uploading_cannot_send": "Wait for the upload to finish before sending.",
    "toast.switch_while_streaming": "Wait for the response to finish or stop it before switching projects.",
    "toast.session_restore_unavailable": "Could not restore the session. Your local session ID was kept. Refresh or try again later.",
    "toast.media_all_filtered": "Select video or image files.",
    "toast.media_partial_filtered": "Skipped {n} unsupported files.",
    "toast.audio_not_supported": "Audio-only uploads are unavailable.",
    "tool.card.default_name": "Tool call",
    "tool.card.fallback_name": "MCP tool",
    "tool.preview.render_title": "Finished video preview",
    "tool.preview.other_videos": "Other videos",
    "tool.preview.videos": "Videos",
    "tool.preview.images": "Images",
    "tool.preview.audio": "Audio",
    "tool.preview.listen": "Listen",
    "tool.preview.split_shots": "Detected shots",
    "tool.preview.btn_modal": "Preview",
    "tool.preview.btn_open": "Open",
    "tool.preview.more_items": "{n} more items",
    "tool.preview.more_audios": "{n} more audio files",
    "tool.preview.label.audio": "Audio {i}",
    "tool.preview.label.video": "Video {i}",
    "tool.preview.label.image": "Image {i}",
    "tool.preview.label.shot": "Shot {i}",
    "preview.unsupported": "Inline preview is unavailable for this file type:",
    "preview.open_download": "Open or download",
    "settings.language": "Interface language",
    "settings.menu": "Settings",
    "settings.models_help": "Connect the models and services used for editing, voiceover, and media search.",
    "subtitles.language": "Rough-cut subtitles",
    "subtitles.chinese": "Chinese",
    "subtitles.english": "English",
    "subtitles.review": "Review subtitles",
    "subtitles.cue": "Subtitle {number}",
    "subtitles.render": "Render video",
    "subtitles.download": "Download subtitles",
    "settings.llm": "Language model (LLM)",
    "settings.vlm": "Vision model (VLM)",
    "settings.tts": "Text-to-speech (TTS)",
    "settings.transition": "AI transitions",
    "settings.pexels": "Pexels media search",
    "settings.model": "Model name",
    "settings.url": "API URL",
    "settings.key": "API key",
    "settings.required": "Enter a model name, API URL, and API key for {model} in Models & Services.",
    "settings.invalid_url": "The API URL for {model} must be a valid HTTP or HTTPS address.",
    "settings.url_scheme": "The API URL for {model} must start with http:// or https://.",
    "workspace.project_name": "Project name",
    "workspace.project_actions": "Project actions",
    "workspace.rename": "Rename",
    "workspace.delete": "Delete",
    "common.cancel": "Cancel",
    "common.close": "Close",
    "aria.scroll_bottom": "Scroll to bottom",
    "composer.region": "Message input",
    "composer.send": "Send",
    "composer.stop": "Stop",
    "assistant.no_response": "No final response was generated.",
    "assistant.error": "Error: {message}",
    "toast.session_removed": "This session is unavailable and was removed from the history list.",
    "toast.load_project_failed": "Could not load this project. Try again later.",
    "dev.sidebar": "Developer sidebar",
    "dev.toggle": "Toggle developer sidebar",
    "dev.summary": "Tool execution summary",
    "dev.no_summary": "No summary",
  },
};

function __osFormat(tpl, vars) {
  const s = String(tpl ?? "");
  return s.replace(/\{(\w+)\}/g, (_, k) => {
    if (!vars || vars[k] == null) return "";
    return String(vars[k]);
  });
}

function __t(key, vars) {
  return __osFormat(__OS_I18N[interfaceLanguage][key] ?? key, vars);
}

function __applyI18n(root = document) {
  // textContent
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (!k) return;
    el.textContent = __t(k);
  });

  // attributes
  root.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const k = el.getAttribute("data-i18n-title");
    if (!k) return;
    el.setAttribute("title", __t(k));
  });

  root.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
    const k = el.getAttribute("data-i18n-aria-label");
    if (!k) return;
    el.setAttribute("aria-label", __t(k));
  });

  root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const k = el.getAttribute("data-i18n-placeholder");
    if (!k) return;
    el.setAttribute("placeholder", __t(k));
  });
}

document.documentElement.lang = interfaceLanguage === "en" ? "en" : "zh-CN";
__applyI18n();

/** Thrown by ApiClient for HTTP failures; callers use `status` (e.g. 404 vs transient). */
class HttpError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

/** GET /api/sessions/:id — 404 means this id is not valid on the server; safe to drop local pointer. */
function isSessionNotFoundError(err) {
  return !!(err && err.status === 404);
}

/** Network failure, 429, or 5xx (incl. 503 session state unavailable); may retry — not "session gone". */
function isRetryableSessionLoadError(err) {
  const st = err && err.status;
  if (st == null || st === 0) return true;
  if (Number(st) === 429) return true;
  if (Number(st) >= 500 && Number(st) < 600) return true;
  return false;
}

class ApiClient {
  async createSession() {
    const r = await fetch("/api/sessions", { method: "POST" });
    if (!r.ok) throw new Error(await r.text());
    return await r.json();
  }

  async getSession(sessionId) {
    const r = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`);
    if (!r.ok) {
      throw new HttpError(await this._readFetchError(r), r.status);
    }
    return await r.json();
  }

  async deleteSession(sessionId) {
    const r = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, { method: "DELETE" });
    if (!r.ok && r.status !== 404) throw new HttpError(await this._readFetchError(r), r.status);
  }

  async cancelTurn(sessionId) {
    const r = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/cancel`, { method: "POST" });
    if (!r.ok) throw new Error(await this._readFetchError(r));
    return await r.json();
  }

  async _readFetchError(r) {
    const t = await r.text();
    try {
      const j = JSON.parse(t);
      // 兼容 middleware/接口的 429: {detail:"Too Many Requests", retry_after:n}
      if (j && typeof j === "object") {
        const ra = (j.retry_after != null) ? Number(j.retry_after) : (j.detail && j.detail.retry_after != null ? Number(j.detail.retry_after) : null);

        if (typeof j.detail === "string") return ra != null ? `${j.detail}${__t("common.retry_after_suffix", { seconds: ra })}` : j.detail;
        if (j.detail && typeof j.detail === "object") {
          const msg = j.detail.message || j.detail.detail || j.detail.error || JSON.stringify(j.detail);
          return ra != null ? `${msg}${__t("common.retry_after_suffix", { seconds: ra })}` : msg;
        }
        if (typeof j.message === "string") return ra != null ? `${j.message}${__t("common.retry_after_suffix", { seconds: ra })}` : j.message;
      }
    } catch {}
    return t || `HTTP ${r.status}`;
  }

  async initResumableMedia(sessionId, file, { chunkSize } = {}) {
    const r = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/media/init`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        size: file.size,
        mime_type: file.type,
        last_modified: file.lastModified,
        chunk_size: chunkSize, // 服务端可忽略（以服务端配置为准）
      }),
    });
    if (!r.ok) throw new Error(await this._readFetchError(r));
    return await r.json();
  }

  uploadResumableChunk(sessionId, uploadId, index, blob, onProgress) {
    return new Promise((resolve, reject) => {
      const form = new FormData();
      form.append("index", String(index));
      // 这里用 blob（分片），而不是整文件
      form.append("chunk", blob, "chunk");

      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `/api/sessions/${encodeURIComponent(sessionId)}/media/${encodeURIComponent(uploadId)}/chunk`,
        true
      );

      xhr.upload.onprogress = (e) => {
        if (typeof onProgress === "function") {
          const loaded = e && typeof e.loaded === "number" ? e.loaded : 0;
          const total = e && typeof e.total === "number" ? e.total : (blob ? blob.size : 0);
          onProgress(loaded, total);
        }
      };

      xhr.onload = () => {
        const ok = xhr.status >= 200 && xhr.status < 300;
        if (ok) {
          try { resolve(JSON.parse(xhr.responseText || "{}")); }
          catch (e) { resolve({}); }
          return;
        }

        // 错误：尽量把 JSON detail 解析成可读信息
        const text = xhr.responseText || "";
        let msg = text || `HTTP ${xhr.status}`;
        try {
          const j = JSON.parse(text);
          const ra = (j && typeof j === "object" && j.retry_after != null) ? Number(j.retry_after) : null;
          if (j && typeof j.detail === "string") msg = ra != null ? `${j.detail}${__t("common.retry_after_suffix", { seconds: ra })}` : j.detail;
          else if (j && typeof j.detail === "object") {
            const m = j.detail.message || j.detail.detail || j.detail.error || JSON.stringify(j.detail);
            msg = ra != null ? `${m}${__t("common.retry_after_suffix", { seconds: ra })}` : m;
          }
        } catch {}
        reject(new Error(msg));
      };

      xhr.onerror = () => reject(new Error("network error"));
      xhr.send(form);
    });
  }

  async completeResumableMedia(sessionId, uploadId) {
    const r = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/media/${encodeURIComponent(uploadId)}/complete`, {
      method: "POST",
    });
    if (!r.ok) throw new Error(await this._readFetchError(r));
    return await r.json(); // { media, pending_media }
  }

  async cancelResumableMedia(sessionId, uploadId) {
    try {
      await fetch(`/api/sessions/${encodeURIComponent(sessionId)}/media/${encodeURIComponent(uploadId)}/cancel`, { method: "POST" });
    } catch {}
  }

  // 单文件：init -> chunk... -> complete
  async uploadMediaChunked(sessionId, file, { chunkSize, onProgress } = {}) {
    const init = await this.initResumableMedia(sessionId, file, { chunkSize });
    const uploadId = init.upload_id;
    const cs = Number(init.chunk_size) || Number(chunkSize) || (32 * 1024 * 1024);

    const totalChunks = Number(init.total_chunks) || Math.ceil((file.size || 0) / cs) || 1;

    let confirmed = 0; // 已完成分片字节数（本文件内）
    try {
      for (let i = 0; i < totalChunks; i++) {
        const start = i * cs;
        const end = Math.min(file.size, start + cs);
        const blob = file.slice(start, end);

        await this.uploadResumableChunk(sessionId, uploadId, i, blob, (loaded) => {
          if (typeof onProgress === "function") {
            // confirmed + 当前分片已上传字节
            onProgress(Math.min(file.size, confirmed + (loaded || 0)), file.size);
          }
        });

        confirmed += blob.size;
        if (typeof onProgress === "function") onProgress(Math.min(file.size, confirmed), file.size);
      }

      return await this.completeResumableMedia(sessionId, uploadId);
    } catch (e) {
      // 失败尽量清理服务端临时文件
      await this.cancelResumableMedia(sessionId, uploadId);
      throw e;
    }
  }


  async deletePendingMedia(sessionId, mediaId) {
    const r = await fetch(
      `/api/sessions/${encodeURIComponent(sessionId)}/media/pending/${encodeURIComponent(mediaId)}`,
      { method: "DELETE" }
    );
    if (!r.ok) throw new Error(await r.text());
    return await r.json();
  }
}

class WsClient {
  constructor(url, onEvent) {
    this.url = url;
    this.onEvent = onEvent;
    this.ws = null;
    this._timer = null;
    this._closedByUser = false;
  }

  connect() {
    this._closedByUser = false;
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      // 心跳（可选）
      this._timer = setInterval(() => {
        if (this.ws && this.ws.readyState === 1) {
          this.send("ping", {});
        }
      }, 25000);
    };

    this.ws.onmessage = (e) => {
      let msg;
      try { msg = JSON.parse(e.data); } catch { return; }
      if (this.onEvent) this.onEvent(msg);
    };

    this.ws.onclose = (ev) => {
      if (this._timer) clearInterval(this._timer);
      this._timer = null;

      console.warn("[ws] closed", {
        code: ev?.code,
        reason: ev?.reason,
        wasClean: ev?.wasClean,
      });
      
      if (this._closedByUser) return;

      // session 不存在就不要重连
      if (ev && ev.code === 4404) {
        localStorage.removeItem(SESSION_ID_KEY);
        location.reload();
        return;
      }

      setTimeout(() => this.connect(), 1000);
    };
  }

  close() {
    this._closedByUser = true;
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
    if (this.ws) {
      try { this.ws.close(1000, "client switch session"); } catch {}
      this.ws = null;
    }
  }

  send(type, data) {
    if (!this.ws || this.ws.readyState !== 1) return;
    this.ws.send(JSON.stringify({ type, data }));
  }
}

class ChatUI {
  constructor() {
    this.chatEl = $("#chat");
    this.pendingBarEl = $("#pendingBar");
    this.pendingRowEl = $("#pendingRow");
    this.toastEl = $("#toast");
    // developer
    this.devLogEl = $("#devLog")
    this.devDomByID = new Map()

    this.modalEl = $("#modal");
    this.modalBackdrop = $("#modalBackdrop");
    this.modalClose = $("#modalClose");
    this.modalContent = $("#modalContent");

    this.toolDomById = new Map();
    this.toolMediaDomById = new Map();
    this.currentAssistant = null; // { bubbleEl, rawText }

    this.mdStreaming = true;          // 是否启用流式 markdown
    this._mdRaf = 0;                  // requestAnimationFrame id
    this._mdTimer = null;             // setTimeout id
    this._mdLastRenderAt = 0;         // 上次渲染时间
    this._mdRenderInterval = 80;      // 渲染时间间隔

    this._toolUi = this._loadToolUiConfig();

    this.scrollBtnEl = $("#scrollToBottomBtn");
    this._bindScrollJumpBtn();
    this._bindScrollWatcher();

  }

  setSessionId(sessionId) {
    this._sessionId = sessionId;
    const s = `session_id: ${sessionId}`;
    const el = $("#sidebarSid");
    if (el) el.textContent = s;
  }

  _setToastText(text) {
    this.toastEl.textContent = String(text ?? "");
    this.toastEl.classList.remove("hidden");
  }

  showToast(text) {
    this._setToastText(text);
  }

  showToastI18n(key, vars) {
    this._setToastText(__t(key, vars));
  }

  hideToast() {
    this.toastEl.classList.add("hidden");
  }


  _docScrollHeight() {
    const de = document.documentElement;
    return (de && de.scrollHeight) ? de.scrollHeight : document.body.scrollHeight;
  }

  isNearBottom(threshold = 160) {
    const top = window.scrollY || window.pageYOffset || 0;
    const h = window.innerHeight || 0;
    return (top + h) >= (this._docScrollHeight() - threshold);
  }

  _updateScrollJumpBtnVisibility(force) {
    if (!this.scrollBtnEl) return;

    let show;
    if (force === true) show = true;
    else if (force === false) show = false;
    else show = !this.isNearBottom();

    this.scrollBtnEl.classList.toggle("hidden", !show);
  }

  scrollToBottom({ behavior = "smooth" } = {}) {
    requestAnimationFrame(() => {
      if (this.chatEl.closest("[hidden]")) return;
      window.scrollTo({ top: this._docScrollHeight(), behavior });
    });
  }

  maybeAutoScroll(wasNearBottom, { behavior = "auto" } = {}) {
    if (wasNearBottom) {
      this.scrollToBottom({ behavior });
      this._updateScrollJumpBtnVisibility(false);
    } else {
      this._updateScrollJumpBtnVisibility(true);
    }
  }

  _bindScrollJumpBtn() {
    if (!this.scrollBtnEl || this._scrollBtnBound) return;
    this._scrollBtnBound = true;

    this.scrollBtnEl.addEventListener("click", (e) => {
      e.preventDefault();
      this.scrollToBottom({ behavior: "smooth" });
      this._updateScrollJumpBtnVisibility(false);
    });
  }

  _bindScrollWatcher() {
    if (this._scrollWatchBound) return;
    this._scrollWatchBound = true;

    const handler = () => this._updateScrollJumpBtnVisibility();
    window.addEventListener("scroll", handler, { passive: true });
    window.addEventListener("resize", handler, { passive: true });

    requestAnimationFrame(handler);
  }


  clearAll() {
    this.chatEl.innerHTML = "";

    // 停掉所有假进度条 timer
    for (const [, dom] of this.toolDomById) {
      if (dom && dom._fakeTimer) {
        clearInterval(dom._fakeTimer);
        dom._fakeTimer = null;
      }
    }

    this.toolDomById.clear();
    this.currentAssistant = null;

    if (this.devLogEl) this.devLogEl.innerHTML = "";
    this.devDomByID.clear()

    // 清掉 tool 外部媒体块
    if (this.toolMediaDomById) {
      for (const [, dom] of this.toolMediaDomById) {
        try { dom?.wrap?.remove(); } catch {}
      }
      this.toolMediaDomById.clear();
    }

  }
  
  setBubbleContent(bubbleEl, text, { markdown = true } = {}) {
    const s = String(text ?? "");

    // 纯文本模式：用于 user bubble（避免 marked 生成 <p> 导致默认 margin 撑大气泡）
    if (!markdown || !window.marked || !window.DOMPurify) {
      bubbleEl.textContent = s;
      return;
    }

    if (!this._mdInited) {
      window.marked.setOptions({
        gfm: true,
        breaks: true,
        headerIds: false,
        mangle: false,
      });

      window.DOMPurify.addHook("afterSanitizeAttributes", (node) => {
        if (node.tagName === "A") {
          node.setAttribute("target", "_blank");
          node.setAttribute("rel", "noopener noreferrer");
        }
      });

      this._mdInited = true;
    }

    const rawHtml = window.marked.parse(s);
    const safeHtml = window.DOMPurify.sanitize(rawHtml, { USE_PROFILES: { html: true } });
    bubbleEl.innerHTML = safeHtml;
  }


  renderPendingMedia(pendingMedia) {
    this.pendingRowEl.innerHTML = "";
    if (!pendingMedia || !pendingMedia.length) {
      this.pendingBarEl.classList.add("hidden");
      return;
    }
    this.pendingBarEl.classList.remove("hidden");

    for (const a of pendingMedia) {
      this.pendingRowEl.appendChild(this.renderMediaThumb(a, { removable: true }));
    }
  }

  mediaTag(kind) {
    if (kind === "image") return "IMG";
    if (kind === "video") return "VID";
    return "";
  }

  renderMediaThumb(media, { removable } = { removable: false }) {
    const el = document.createElement("div");
    el.className = "media-item";
    el.title = media.name || "";

    const img = document.createElement("img");
    img.src = media.thumb_url;
    img.alt = media.name || "";
    el.appendChild(img);

    const tag = document.createElement("div");
    tag.className = "media-tag";
    tag.textContent = this.mediaTag(media.kind);
    el.appendChild(tag);

    if (media.kind === "video") {
      const play = document.createElement("div");
      play.className = "media-play";
      el.appendChild(play);
    }

    el.addEventListener("click", (e) => {
      if (e.target?.classList?.contains("media-remove")) return;
      this.openPreview(media);
    });

    if (removable) {
      const rm = document.createElement("div");
      rm.className = "media-remove";
      rm.textContent = "×";
      rm.dataset.mediaId = media.id;
      el.appendChild(rm);
    }

    return el;
  }

  renderAttachmentsRow(attachments, alignRight) {
    if (!attachments || !attachments.length) return null;

    const wrap = document.createElement("div");
    wrap.className = "attach-wrap";
    if (alignRight) wrap.classList.add("align-right");

    const row = document.createElement("div");
    row.className = "attach-row";

    for (const a of attachments) {
      row.appendChild(this.renderMediaThumb(a, { removable: false }));
    }

    wrap.appendChild(row);
    return wrap;
  }

  appendUserMessage(text, attachments) {
    const wrap = document.createElement("div");
    wrap.className = "msg user";

    const container = document.createElement("div");
    container.style.maxWidth = "78%";

    const attachRow = this.renderAttachmentsRow(attachments, true);
    if (attachRow) container.appendChild(attachRow);

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    this.setBubbleContent(bubble, text, { markdown: false });
    container.appendChild(bubble);

    wrap.appendChild(container);
    this.chatEl.appendChild(wrap);
    this.scrollToBottom({ behavior: "smooth" });
    this._updateScrollJumpBtnVisibility(false);
  }

  startAssistantMessage({ placeholder = true } = {}) {
    const wasNearBottom = this.isNearBottom();
    const wrap = document.createElement("div");
    wrap.className = "msg assistant";

    const bubble = document.createElement("div");
    bubble.className = "bubble";

    const phKey = "assistant.placeholder";
    if (placeholder) {
      this.setBubbleContent(bubble, __t(phKey));
    } else {
      this.setBubbleContent(bubble, "");
    }

    wrap.appendChild(bubble);
    this.chatEl.appendChild(wrap);
    this.maybeAutoScroll(wasNearBottom, { behavior: "auto" });

    this.currentAssistant = {
      wrapEl: wrap,
      bubbleEl: bubble,
      rawText: "",
      _placeholderKey: placeholder ? phKey : null,
    };
  }


  _normalizeStreamingMarkdown(s) {
    s = String(s ?? "").replace(/\r\n?/g, "\n");

    const ticks = (s.match(/```/g) || []).length;
    if (ticks % 2 === 1) s += "\n```";

    return s;
  }

  _renderAssistantStreaming(cur) {
    this._mdLastRenderAt = Date.now();

    const wasNearBottom = this.isNearBottom(160);

    const md = this._normalizeStreamingMarkdown(cur.rawText);
    this.setBubbleContent(cur.bubbleEl, md);

    if (wasNearBottom) this.scrollToBottom({ behavior: "auto" });
    else this._updateScrollJumpBtnVisibility(true); 
  }

  appendAssistantDelta(delta) {
    console.log("md deps", !!window.marked, !!window.DOMPurify);

    if (!this.currentAssistant) this.startAssistantMessage({ placeholder: false });

    const cur = this.currentAssistant;
    cur.rawText += (delta || "");

    // 节流：避免每 token 都 parse + sanitize
    const now = Date.now();
    const due = now - this._mdLastRenderAt >= this._mdRenderInterval;

    if (due) {
      this._renderAssistantStreaming(cur);
      return;
    }

    if (this._mdTimer) return;
    const wait = Math.max(0, this._mdRenderInterval - (now - this._mdLastRenderAt));
    this._mdTimer = setTimeout(() => {
      this._mdTimer = null;
      if (this.currentAssistant) this._renderAssistantStreaming(this.currentAssistant);
    }, wait);
  }

  finalizeAssistant(text) {
    const wasNearBottom = this.isNearBottom();
    if (!this.currentAssistant) {
      this.startAssistantMessage({ placeholder: false});
    }
    const cur = this.currentAssistant;
    cur.rawText = (text ?? cur.rawText ?? "").trim();
    this.setBubbleContent(cur.bubbleEl, cur.rawText || __t("assistant.no_response"));
    this.currentAssistant = null;
    this.maybeAutoScroll(wasNearBottom, { behavior: "auto" });
  }

  // 结束当前 assistant 分段（用于 tool.start 前封口）
  flushAssistantSegment() {
    const wasNearBottom = this.isNearBottom();
    const cur = this.currentAssistant;
    if (!cur) return;

    const text = (cur.rawText || "").trim();
    if (!text) {
      // 没有任何 token（只有占位文案）=> 直接移除
      if (cur.wrapEl) cur.wrapEl.remove();
    } else {
      this.setBubbleContent(cur.bubbleEl, text);
    }

    this.currentAssistant = null;
    this.maybeAutoScroll(wasNearBottom, { behavior: "auto" });
  }

  // 结束整个 turn（对应后端 assistant.end）
  endAssistantTurn(text) {
    const wasNearBottom = this.isNearBottom();
    const s = String(text ?? "").trim();

    if (this.currentAssistant) {
      const cur = this.currentAssistant;

      // 如果服务端给了最终文本，以服务端为准
      if (s) cur.rawText = s;

      const finalText = (cur.rawText || "").trim();
      if (!finalText) {
        if (cur.wrapEl) cur.wrapEl.remove();
      } else {
        this.setBubbleContent(cur.bubbleEl, finalText);
      }

      this.currentAssistant = null;
      this.maybeAutoScroll(wasNearBottom, { behavior: "auto" });
      return;
    }

    // 没有正在流的 bubble：只有当确实有文本时才新建一条
    if (s) {
      this.startAssistantMessage({ placeholder: false });
      const cur = this.currentAssistant;
      cur.rawText = s;
      this.setBubbleContent(cur.bubbleEl, s);
      this.currentAssistant = null;
      this.scrollToBottom();
    }
  }

  _loadToolUiConfig() {
    const cfg = (window.OPENSTORYLINE_TOOL_UI && typeof window.OPENSTORYLINE_TOOL_UI === "object")
      ? window.OPENSTORYLINE_TOOL_UI
      : {};

    const labels =
      (cfg.labels && typeof cfg.labels === "object") ? cfg.labels :
      (window.OPENSTORYLINE_TOOL_LABELS && typeof window.OPENSTORYLINE_TOOL_LABELS === "object") ? window.OPENSTORYLINE_TOOL_LABELS :
      {};

    const estimatesMs =
      (cfg.estimates_ms && typeof cfg.estimates_ms === "object") ? cfg.estimates_ms :
      (cfg.estimatesMs && typeof cfg.estimatesMs === "object") ? cfg.estimatesMs :
      (window.OPENSTORYLINE_TOOL_ESTIMATES && typeof window.OPENSTORYLINE_TOOL_ESTIMATES === "object") ? window.OPENSTORYLINE_TOOL_ESTIMATES :
      {};

    const defaultEstimateMs = Number(cfg.default_estimate_ms ?? cfg.defaultEstimateMs ?? 8000);
    const tickMs = Number(cfg.tick_ms ?? cfg.tickMs ?? 120);
    const capRunning = Number(cfg.cap_running_progress ?? cfg.capRunningProgress ?? 0.99);

    return {
      labels,
      estimatesMs,
      defaultEstimateMs: (Number.isFinite(defaultEstimateMs) && defaultEstimateMs > 0) ? defaultEstimateMs : 8000,
      tickMs: (Number.isFinite(tickMs) && tickMs >= 30) ? tickMs : 120,
      capRunningProgress: (Number.isFinite(capRunning) && capRunning > 0 && capRunning < 1) ? capRunning : 0.99,

      // autoOpenWhileRunning: (cfg.auto_open_while_running != null) ? !!cfg.auto_open_while_running : false,
      // autoCollapseOnDone: (cfg.auto_collapse_on_done != null) ? !!cfg.auto_collapse_on_done : false,

      hideRawToolName: (cfg.hide_raw_tool_name != null) ? !!cfg.hide_raw_tool_name : true,
      showRawToolNameInDev: (cfg.show_raw_tool_name_in_dev != null) ? !!cfg.show_raw_tool_name_in_dev : false,
    };
  }

  _toolFullName(server, name) {
    return `${server || ""}.${name || ""}`.replace(/^\./, "");
  }

  _toolDisplayName(server, name) {
    const full = this._toolFullName(server, name);
    const labels = (this._toolUi && this._toolUi.labels) || {};

    const hit =
      labels[full] ??
      labels[name] ??
      labels[String(full).toLowerCase()] ??
      labels[String(name).toLowerCase()] ??
      labels[String(name).replace(/^storyline_/, "")];

    if (hit != null) {
      if (typeof hit === "string") return String(hit);

      const localized = hit[interfaceLanguage] ?? hit.zh;
      if (localized != null) return String(localized);
    }

    if (this._toolUi && this._toolUi.hideRawToolName) return __t("tool.card.default_name");
    return full || __t("tool.card.fallback_name");
  }

  _toolEstimateMs(server, name) {
    const full = this._toolFullName(server, name);
    const map = (this._toolUi && this._toolUi.estimatesMs) || {};
    const v = map[full] ?? map[name];
    const ms = Number(v);
    if (Number.isFinite(ms) && ms > 0) return ms;
    return (this._toolUi && this._toolUi.defaultEstimateMs) ? this._toolUi.defaultEstimateMs : 8000;
  }

  _normToolState(s) {
    s = String(s || "");
    if (s === "running") return "running";
    if (s === "error" || s === "failed") return "error";
    if (s === "success" || s === "complete" || s === "done") return "success";
    return "running";
  }

  _calcFakeProgress(dom) {
    const est = Math.max(1, Number(dom._fakeEstimateMs || 8000));
    const startAt = Number(dom._fakeStartAt || Date.now());
    const cap = (this._toolUi && this._toolUi.capRunningProgress) ? this._toolUi.capRunningProgress : 0.99;

    const elapsed = Math.max(0, Date.now() - startAt);
    const raw = elapsed / est;

    // 慢了就停 99%
    const p = Math.min(Math.max(raw, 0), cap);

    dom._fakeProgress = p;
    return p;
  }

  _updateFakeProgress(dom) {
    if (!dom || !dom.data) return;
    if (this._normToolState(dom.data.state) !== "running") return;

    const p = this._calcFakeProgress(dom);

    if (dom.fill) dom.fill.style.width = `${Math.round(p * 100)}%`;

    // 百分比：最多显示 99%
    const pct = Math.min(99, Math.max(0, Math.floor(p * 100)));
    if (dom.pctEl) dom.pctEl.textContent = `${pct}%`;
  }

  _ensureFakeProgress(dom, { server, name, progress } = {}) {
    if (!dom) return;

    dom._fakeEstimateMs = this._toolEstimateMs(server, name);

    const cap = (this._toolUi && this._toolUi.capRunningProgress) ? this._toolUi.capRunningProgress : 0.99;
    const init = Math.min(Math.max(Number(progress) || 0, 0), cap);

    if (!Number.isFinite(dom._fakeInitProgress)) dom._fakeInitProgress = init;
    else dom._fakeInitProgress = Math.max(dom._fakeInitProgress, init);

    if (!Number.isFinite(dom._fakeStartAt)) dom._fakeStartAt = NaN;

    this._updateFakeProgress(dom);
    if (dom._fakeTimer) return;

    if (dom._fakeDelayTimer) return;

    const tickMs = (this._toolUi && this._toolUi.tickMs) ? this._toolUi.tickMs : 120;
    const delayMs = (this._toolUi && Number.isFinite(this._toolUi.fakeDelayMs))
      ? Math.max(0, Number(this._toolUi.fakeDelayMs))
      : 2000;

    dom._fakeDelayTimer = setTimeout(() => {
      dom._fakeDelayTimer = null;

      if (!dom || !dom.data) return;

      const st = this._normToolState(dom.data.state);
      if (st !== "running") return;

      if (dom._progressMode === "real") return;

      if (dom._fakeTimer) return;

      const init2 = Math.min(Math.max(Number(dom._fakeInitProgress) || 0, 0), cap);
      dom._fakeStartAt = Date.now() - init2 * dom._fakeEstimateMs;
      this._updateFakeProgress(dom);

      dom._fakeTimer = setInterval(() => {
        if (!dom || !dom.data) {
          if (dom && dom._fakeTimer) clearInterval(dom._fakeTimer);
          if (dom) dom._fakeTimer = null;
          return;
        }

        const st2 = this._normToolState(dom.data.state);
        if (st2 !== "running") {
          if (dom._fakeTimer) clearInterval(dom._fakeTimer);
          dom._fakeTimer = null;
          return;
        }

        if (dom._progressMode === "real") {
          if (dom._fakeTimer) clearInterval(dom._fakeTimer);
          dom._fakeTimer = null;
          return;
        }

        this._updateFakeProgress(dom);
      }, tickMs);
    }, delayMs);
  }

  _stopFakeProgress(dom) {
    if (!dom) return;

    if (dom._fakeDelayTimer) {
      clearTimeout(dom._fakeDelayTimer);
      dom._fakeDelayTimer = null;
    }

    if (dom._fakeTimer) {
      clearInterval(dom._fakeTimer);
      dom._fakeTimer = null;
    }

    dom._fakeStartAt = NaN;
    dom._fakeProgress = 0;
    dom._fakeInitProgress = NaN;
  }

  _summaryToObject(summary) {
    if (summary == null) return null;
    if (typeof summary === "object") return summary;

    if (typeof summary === "string") {
      // 后端可能把 summary 转成 JSON 字符串
      try {
        const obj = JSON.parse(summary);
        return (obj && typeof obj === "object") ? obj : null;
      } catch {
        return null;
      }
    }
    return null;
  }

  // tool 卡片：按 tool_call_id upsert（可折叠、极简、带状态符号）
  upsertToolCard(tool_call_id, patch) {
    const wasNearBottom = this.isNearBottom();
    const clamp01 = (n) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
    const safeStringify = (x) => {
      try { return JSON.stringify(x); } catch { return String(x ?? ""); }
    };
    const truncate = (s, n = 160) => {
      s = String(s ?? "");
      return s.length > n ? (s.slice(0, n) + "…") : s;
    };
    const normState = (s) => {
      s = String(s || "");
      if (s === "running") return "running";
      if (s === "error" || s === "failed") return "error";
      if (s === "success" || s === "complete" || s === "done") return "success";
      return "running";
    };

    let dom = this.toolDomById.get(tool_call_id);

    if (!dom) {
      const wrap = document.createElement("div");
      wrap.className = "msg assistant";

      const details = document.createElement("details");
      details.className = "tool-card";
      details.open = false; // 强制默认折叠

      const head = document.createElement("summary");
      head.className = "tool-head";

      // 单行：状态符号 + 工具名 + args 预览（ellipsis）
      const line = document.createElement("div");
      line.className = "tool-line";

      const left = document.createElement("div");
      left.className = "tool-left";

      const statusEl = document.createElement("span");
      statusEl.className = "tool-status";

      const nameEl = document.createElement("span");
      nameEl.className = "tool-name";

      left.appendChild(statusEl);
      left.appendChild(nameEl);

      const argsPreviewEl = document.createElement("div");
      argsPreviewEl.className = "tool-args-preview";

      line.appendChild(left);
      line.appendChild(argsPreviewEl);

      // 自定义短进度条 + 百分比
      const progRow = document.createElement("div");
      progRow.className = "tool-progress-row";

      const prog = document.createElement("div");
      prog.className = "tool-progress";

      const fill = document.createElement("div");
      fill.className = "tool-progress-fill";
      prog.appendChild(fill);

      const pctEl = document.createElement("span");
      pctEl.className = "tool-progress-pct";
      pctEl.textContent = "0%";

      progRow.appendChild(prog);
      progRow.appendChild(pctEl);

      head.appendChild(line);
      head.appendChild(progRow);

      // 展开内容：args + summary
      const bodyWrap = document.createElement("div");
      bodyWrap.className = "tool-body-wrap";

      const pre = document.createElement("pre");
      pre.className = "tool-body";

      const preview = document.createElement("div");
      preview.className = "tool-preview";
      preview.style.display = "none"; // 永久隐藏：不在 tool-card 内展示媒体

      bodyWrap.appendChild(pre);
      bodyWrap.appendChild(preview);

      details.appendChild(head);
      details.appendChild(bodyWrap);

      wrap.appendChild(details);
      this.chatEl.appendChild(wrap);
      this.maybeAutoScroll(wasNearBottom, { behavior: "auto" });

      dom = {
        wrap, details, statusEl, nameEl, argsPreviewEl, progRow, prog, fill, pctEl, pre, preview,
        data: { server: "", name: "", args: undefined, message: "", summary: null, state: "running", progress: 0 },
        _progressMode: "fake",
      };
      this.toolDomById.set(tool_call_id, dom);
    }
  
    // merge patch -> dom.data（关键：progress/end 不传 args 时要保留 start 的 args）
    const d = dom.data || {};
    const merged = {
      server: (patch && patch.server != null) ? patch.server : d.server,
      name:   (patch && patch.name != null)   ? patch.name   : d.name,
      state:  (patch && patch.state != null)  ? patch.state  : d.state,
      progress: (patch && typeof patch.progress === "number") ? patch.progress : d.progress,
      message: (patch && Object.prototype.hasOwnProperty.call(patch, "message")) ? (patch.message || "") : d.message,
      summary: (patch && Object.prototype.hasOwnProperty.call(patch, "summary")) ? patch.summary : d.summary,
      args:    (patch && Object.prototype.hasOwnProperty.call(patch, "args")) ? patch.args : d.args,
    };
    dom.data = merged;

    const shouldUseRealProgress =
      !!(patch && patch.__progress_mode === "real") ||
      !!(
        patch &&
        patch.state === "running" &&
        typeof patch.progress === "number" &&
        Number.isFinite(patch.progress) &&
        patch.progress > 0
      );

    if (shouldUseRealProgress) {
      dom._progressMode = "real";
    }

    const st = this._normToolState(merged.state);
    const isRenderTool = /(?:^|[._])render_video$/i.test(merged.name);
    const message = isRenderTool && /^rendering \d+(?:\.\d+)?%$/i.test(merged.message)
      ? "" : merged.message;
    dom.pctEl.hidden = isRenderTool;

    const displayName = this._toolDisplayName(merged.server, merged.name);
    dom.nameEl.textContent = displayName;

    // 状态符号
    dom.statusEl.classList.remove("is-running", "is-success", "is-error");
    if (st === "running") {
      dom.statusEl.textContent = "";
      dom.statusEl.classList.add("is-running");
    } else if (st === "success") {
      dom.statusEl.textContent = "✓";
      dom.statusEl.classList.add("is-success");
    } else {
      dom.statusEl.textContent = "!";
      dom.statusEl.classList.add("is-error");
    }

    // args 预览（单行）
    dom.argsPreviewEl.style.display = "none";
    dom.argsPreviewEl.textContent = "";

    if (st === "running") {
      dom.progRow.style.display = "flex";

      if (message) {
        dom.argsPreviewEl.style.display = "block";
        dom.argsPreviewEl.textContent = message;
      } else {
        dom.argsPreviewEl.style.display = "none";
        dom.argsPreviewEl.textContent = "";
      }

      if (dom._progressMode === "real") {
        this._stopFakeProgress(dom);

        const p = clamp01(merged.progress);
        if (dom.fill) dom.fill.style.width = `${Math.round(p * 100)}%`;
        if (dom.pctEl) dom.pctEl.textContent = `${Math.round(p * 100)}%`;
      } else {
        this._ensureFakeProgress(dom, {
          server: merged.server,
          name: merged.name,
          progress: merged.progress,
        });
        this._updateFakeProgress(dom);
      }
    } else {
      this._stopFakeProgress(dom);

      dom.argsPreviewEl.style.display = "none";
      dom.argsPreviewEl.textContent = "";

      dom.progRow.style.display = "none";
      dom.fill.style.width = "0%";
      if (dom.pctEl) dom.pctEl.textContent = "0%";
    }


    // 展开体内容（完整展示参数/消息/结果摘要）
    const lines = [];
    if (merged.args != null) lines.push(`args = ${JSON.stringify(merged.args, null, 2)}`);
    if (message) lines.push(`message: ${message}`);
    if (merged.summary != null) {
      // 把“可见的 \n”解码成真实换行
      const unescapeVisible = (s) => {
        if (typeof s !== "string") return s;
        return s
          .replace(/\\r\\n/g, "\n")
          .replace(/\\n/g, "\n")
          .replace(/\\r/g, "\r")
          .replace(/\\t/g, "\t");
      };

      let obj = merged.summary;
      if (typeof obj === "string") {
        try { obj = JSON.parse(obj); }
        catch { obj = null; }
      }

      let v = (obj && typeof obj === "object") ? obj["INFO_USER"] : undefined;

      if (typeof v === "string") {
        v = unescapeVisible(v);

        const t = v.trim();
        if ((t.startsWith("{") && t.endsWith("}")) || (t.startsWith("[") && t.endsWith("]"))) {
          try { v = JSON.stringify(JSON.parse(t), null, 2); } catch {}
        }
        lines.push(`\n${v}`);
      } else if (v != null) {
        lines.push(`${JSON.stringify(v, null, 2)}`);
      } else {
        lines.push(``);
      }
    }


    dom.pre.textContent = lines.join("\n\n").trim();

    if (merged && merged.summary != null) {
      this._upsertToolMediaMessage(tool_call_id, merged, dom);
    } else {
      // 没 summary 就清理对应媒体块（通常发生在 running/progress 阶段）
      this._removeToolMediaMessage(tool_call_id);
    }
  }
  appendDevSummary(tool_call_id, { server, name, summary, is_error } = {}) {
    // 只有 developer mode 才输出
    if (!document.body.classList.contains("dev-mode")) return;
    if (!this.devLogEl) return;
    if (!tool_call_id) return;

    const fullName = `${server || ""}.${name || ""}`.replace(/^\./, "") || "MCP Tool";
    const headText = `${fullName} (${tool_call_id})${is_error ? " [error]" : ""}`;

    let summaryText = "";
    if (summary == null) {
      summaryText = __t("dev.no_summary");
    } else if (typeof summary === "string") {
      summaryText = summary;
    } else {
      try { summaryText = JSON.stringify(summary, null, 2); }
      catch { summaryText = String(summary); }
    }

    let dom = this.devDomByID.get(tool_call_id);
    if (!dom) {
      const item = document.createElement("div");
      item.className = "devlog-item";

      const head = document.createElement("div");
      head.className = "devlog-head";
      head.textContent = headText;

      const pre = document.createElement("pre");
      pre.className = "devlog-pre";
      pre.textContent = summaryText;

      item.appendChild(head);
      item.appendChild(pre);

      this.devLogEl.appendChild(item);
      this.devDomByID.set(tool_call_id, { item, head, pre });
    } else {
      dom.head.textContent = headText;
      dom.pre.textContent = summaryText;
    }

    // 自动滚到底部，便于实时追踪
    requestAnimationFrame(() => {
      const el = this.devLogEl;
      if (!el) return;
      el.scrollTop = el.scrollHeight;
    });
  }

  // 工具调用结果中展示视频、图片、音频
  _stripUrlQueryHash(u) {
    return String(u ?? "").split("#")[0].split("?")[0];
  }

  _basenameFromUrl(u) {
    const s = this._stripUrlQueryHash(u);
    const parts = s.split(/[\\/]/);
    return parts[parts.length - 1] || s;
  }

  _guessMediaKindFromUrl(u) {
    const s = this._stripUrlQueryHash(u).toLowerCase();
    const m = s.match(/\.([a-z0-9]+)$/);
    const ext = m ? "." + m[1] : "";

    if ([".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".svg"].includes(ext)) return "image";
    if ([".mp4", ".mov", ".webm", ".mkv", ".avi", ".m4v"].includes(ext)) return "video";
    if ([".mp3", ".wav", ".m4a", ".aac", ".flac", ".ogg", ".opus"].includes(ext)) return "audio";
    return "unknown";
  }

  _isSafeMediaUrl(u) {
    const s = String(u ?? "").trim();
    if (!s) return false;
    try {
      const parsed = new URL(s, window.location.href);
      const proto = String(parsed.protocol || "").toLowerCase();
      // allow: same-origin relative -> becomes http(s) here; allow absolute http(s) and blob
      return proto === "http:" || proto === "https:" || proto === "blob:";
    } catch {
      return false;
    }
  }

  _getPreviewUrlsFromSummary(summary) {
    let obj = summary;
    if (typeof obj === "string") {
      try { obj = JSON.parse(obj); } catch { return []; }
    }
    const urls = obj && obj.preview_urls;
    if (!Array.isArray(urls)) return [];
    return urls.filter((u) => typeof u === "string" && u.trim());
  }

  _extractMediaItemsFromSummary(summary) {
    const raws = this._getPreviewUrlsFromSummary(summary);
    const out = [];
    const seen = new Set();

    for (const raw of raws) {
      const url = this._normalizePreviewUrl(raw);
      if (!url) continue;

      // 关键：kind 用 raw 判定（因为 /preview?path=... 本身不带后缀）
      const kind = this._guessMediaKindFromUrl(String(raw));
      if (kind === "unknown") continue;

      const key = this._stripUrlQueryHash(String(raw));
      if (seen.has(key)) continue;
      seen.add(key);

      out.push({
        url,                               // 可访问 URL：网络/或 /api/.../preview?path=...
        kind,
        name: this._basenameFromUrl(String(raw)),
      });
    }

    return out;
  }

  _makeToolPreviewTitle(text) {
    const t = document.createElement("div");
    t.className = "tool-preview-title";
    t.textContent = String(text ?? "");
    return t;
  }

  _makeInlineVideoBlock(item, title) {
    const block = document.createElement("div");
    block.className = "tool-preview-block";

    if (title) block.appendChild(this._makeToolPreviewTitle(title));

    const v = document.createElement("video");
    v.style.objectFit = "contain";
    v.style.objectPosition = "center";
    v.className = "tool-inline-video";
    v.controls = true;
    v.preload = "metadata";
    v.playsInline = true;
    v.src = item.url;
    block.appendChild(v);

    const actions = document.createElement("div");
    actions.className = "tool-preview-actions";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tool-preview-btn";
    btn.textContent = __t("tool.preview.btn_modal");
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.openPreview({ kind: "video", file_url: item.url, name: item.name });
    });
    actions.appendChild(btn);

    const link = document.createElement("a");
    link.className = "tool-preview-link";
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = __t("tool.preview.btn_open");
    actions.appendChild(link);

    block.appendChild(actions);

    return block;
  }

  _makeAudioListBlock(items, title, { maxItems = AUDIO_PREVIEW_MAX } = {}) {
    const block = document.createElement("div");
    block.className = "tool-preview-block";

    if (title) block.appendChild(this._makeToolPreviewTitle(title));

    const list = document.createElement("div");
    list.className = "tool-audio-list";

    const show = items.slice(0, maxItems);
    show.forEach((it, idx) => {
      const row = document.createElement("div");
      row.className = "tool-audio-item";

      const label = document.createElement("div");
      label.className = "tool-media-label";
      label.textContent = it.name || __t("tool.preview.label.audio", { i: idx + 1 });
      row.appendChild(label);

      const a = document.createElement("audio");
      a.controls = true;
      a.preload = "metadata";
      a.src = it.url;
      row.appendChild(a);

      list.appendChild(row);
    });

    block.appendChild(list);

    if (items.length > maxItems) {
      const more = document.createElement("div");
      more.className = "tool-media-more";
      more.textContent = __t("tool.preview.more_audios", { n: items.length - maxItems });
      block.appendChild(more);
    }

    return block;
  }

  _makeMediaGridBlock(items, { title, kind, labelKey, maxItems = 12 } = {}) {
    const block = document.createElement("div");
    block.className = "tool-preview-block";

    if (title) block.appendChild(this._makeToolPreviewTitle(title));

    const grid = document.createElement("div");
    grid.className = "tool-media-grid";

    // 根据宽高给 thumb 打标签，动态调整 aspect-ratio
    const applyThumbAspect = (thumb, w, h) => {
      const W = Number(w) || 0;
      const H = Number(h) || 0;
      if (!(W > 0 && H > 0)) return;

      thumb.classList.remove("is-portrait", "is-square");
      const r = W / H;

      // square: 0.92~1.08
      if (r >= 0.92 && r <= 1.08) {
        thumb.classList.add("is-square");
        return;
      }
      // portrait: r < 1
      if (r < 1) {
        thumb.classList.add("is-portrait");
      }
    };

    const show = items.slice(0, maxItems);
    show.forEach((it, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tool-media-item";
      btn.title = it.name || it.url;

      const thumb = document.createElement("div");
      thumb.className = "tool-media-thumb";

      if (kind === "image") {
        const img = document.createElement("img");
        img.src = it.url;
        img.alt = it.name || "";

        // FIX(1): 强制不裁切（不依赖 CSS 是否命中/是否被覆盖）
        img.style.objectFit = "contain";
        img.style.objectPosition = "center";

        img.addEventListener("load", () => {
          applyThumbAspect(thumb, img.naturalWidth, img.naturalHeight);
        });

        thumb.appendChild(img);
      } else if (kind === "video") {
        const v = document.createElement("video");
        v.preload = "metadata";
        v.muted = true;
        v.playsInline = true;

        // FIX(1): 强制不裁切
        v.style.objectFit = "contain";
        v.style.objectPosition = "center";

        const apply = () => applyThumbAspect(thumb, v.videoWidth, v.videoHeight);
        // 先绑定，再设置 src，避免缓存命中导致事件丢失
        v.addEventListener("loadedmetadata", apply, { once: true });
        // 少数浏览器/资源场景 loadedmetadata 不稳定，再用 loadeddata 兜底一次
        v.addEventListener("loadeddata", apply, { once: true });

        v.src = it.url;

        thumb.appendChild(v);
        if (v.readyState >= 1) apply();

        const play = document.createElement("div");
        play.className = "tool-media-play";
        thumb.appendChild(play);
      }

      btn.appendChild(thumb);

      const label = document.createElement("div");
      label.className = "tool-media-label";
      const fallbackKey =
        labelKey ||
        (kind === "video" ? "tool.preview.label.video" : "tool.preview.label.image");

      label.textContent = it.name || __t(fallbackKey, { i: idx + 1 });
      btn.appendChild(label);

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.openPreview({ kind, file_url: it.url, name: it.name });
      });

      grid.appendChild(btn);
    });

    block.appendChild(grid);

    if (items.length > maxItems) {
      const more = document.createElement("div");
      more.className = "tool-media-more";
      more.textContent = __t("tool.preview.more_items", { n: items.length - maxItems });
      block.appendChild(more);
    }

    return block;
  }

  _removeToolMediaMessage(tool_call_id) {
    const dom = this.toolMediaDomById && this.toolMediaDomById.get(tool_call_id);
    if (dom) {
      try { dom.wrap?.remove(); } catch {}
      this.toolMediaDomById.delete(tool_call_id);
    }
  }

  // 在 chat 列表中，把“媒体预览块”插在 tool-card 后面（不放进 tool-card）
  _upsertToolMediaMessage(tool_call_id, merged, toolCardDom) {
    if (!tool_call_id) return;

    const summary = merged?.summary;
    if (summary == null) {
      // 没 summary 就不展示（也可选择清理旧的）
      this._removeToolMediaMessage(tool_call_id);
      return;
    }

    // 从 summary.preview_urls 提取媒体
    const media = this._extractMediaItemsFromSummary(summary);
    if (!media || !media.length) {
      this._removeToolMediaMessage(tool_call_id);
      return;
    }

    // 已存在就复用（并确保位置在 tool-card 之后）
    let dom = this.toolMediaDomById.get(tool_call_id);

    const wasNearBottom = this.isNearBottom();

    if (!dom) {
      const wrap = document.createElement("div");
      wrap.className = "msg assistant tool-media-msg";

      const card = document.createElement("div");
      card.className = "media-card";

      const preview = document.createElement("div");
      // 复用现有 tool-preview 的样式与内部 block 结构
      preview.className = "tool-preview";

      card.appendChild(preview);
      wrap.appendChild(card);

      // 插入到 tool-card 之后（保证顺序：tool card -> media）
      if (toolCardDom && toolCardDom.wrap && toolCardDom.wrap.parentNode) {
        toolCardDom.wrap.after(wrap);
      } else {
        this.chatEl.appendChild(wrap);
      }

      dom = { wrap, card, preview };
      this.toolMediaDomById.set(tool_call_id, dom);

      this.maybeAutoScroll(wasNearBottom, { behavior: "auto" });
    } else {
      // 如果 DOM 顺序被打乱，强制挪回 tool-card 后面
      try {
        if (toolCardDom && toolCardDom.wrap && dom.wrap && toolCardDom.wrap.nextSibling !== dom.wrap) {
          toolCardDom.wrap.after(dom.wrap);
        }
      } catch {}
    }

    this._renderToolMediaPreview({ preview: dom.preview, details: null }, merged);
  }


  _renderToolMediaPreview(dom, merged) {
    if (!dom || !dom.preview) return;

    const st = this._normToolState(merged?.state);
    const summary = merged?.summary;

    // running 且无 summary：清空，避免复用上一轮残留
    if (st === "running" && summary == null) {
      dom.preview.innerHTML = "";
      dom.preview._lastMediaKey = "";
      return;
    }

    if (summary == null) {
      dom.preview.innerHTML = "";
      dom.preview._lastMediaKey = "";
      return;
    }


    let key = "";
    try {
      key = interfaceLanguage + ":" + (typeof summary === "string" ? summary : JSON.stringify(summary));
    } catch {
      key = interfaceLanguage + ":" + String(summary);
    }

    if (dom.preview._lastMediaKey === key) return;
    dom.preview._lastMediaKey = key;

    const media = this._extractMediaItemsFromSummary(summary);
    if (!media.length) {
      dom.preview.innerHTML = "";
      return;
    }

    const toolName = String(merged?.name || "").toLowerCase();
    const toolFull = String(this._toolFullName(merged?.server, merged?.name) || "").toLowerCase();

    const isSplitShots = toolName.includes("split_shots") || toolFull.includes("split_shots");
    const isRender = toolName.includes("render") || toolFull.includes("render");
    const isTtsOrMusic =
      toolName.includes("tts") || toolFull.includes("tts") ||
      toolName.includes("music") || toolFull.includes("music");

    const videos = media.filter((x) => x.kind === "video");
    const audios = media.filter((x) => x.kind === "audio");
    const images = media.filter((x) => x.kind === "image");

    dom.preview.innerHTML = "";

    // Render：成片直接内嵌展示（第一条 video）
    if (isRender && videos.length) {
      dom.preview.appendChild(this._makeInlineVideoBlock(videos[0], __t("tool.preview.render_title")));

      const restVideos = videos.slice(1);
      if (restVideos.length) {
        dom.preview.appendChild(this._makeMediaGridBlock(restVideos, {
          title: __t("tool.preview.other_videos"),
          kind: "video",
          labelKey: "tool.preview.label.video",
          maxItems: 8,
        }));
      }

      if (audios.length) {
        dom.preview.appendChild(this._makeAudioListBlock(audios, __t("tool.preview.audio")));
      }

      if (images.length) {
        dom.preview.appendChild(this._makeMediaGridBlock(images, {
          title: __t("tool.preview.images"),
          kind: "image",
          labelKey: "tool.preview.label.image",
          maxItems: 12,
        }));
      }

      // 关键节点：完成后默认展开，做到“直接展示成片”
      if (st !== "running" && dom.details) dom.details.open = true;
      return;
    }

    // 配音/音乐：优先展示试听
    if (isTtsOrMusic && audios.length) {
      dom.preview.appendChild(this._makeAudioListBlock(audios, __t("tool.preview.listen")));
      if (st !== "running" && dom.details) dom.details.open = true;
    }

    // 镜头切分：展示切分后视频（可点击弹窗预览）
    if (videos.length) {
      dom.preview.appendChild(this._makeMediaGridBlock(videos, {
        title: isSplitShots ? __t("tool.preview.split_shots") : __t("tool.preview.videos"),
        kind: "video",
        labelKey: isSplitShots ? "tool.preview.label.shot" : "tool.preview.label.video",
        maxItems: isSplitShots ? 12 : 8,
      }));
      if (isSplitShots && st !== "running" && dom.details) dom.details.open = true;
    }

    // 图片
    if (images.length) {
      dom.preview.appendChild(this._makeMediaGridBlock(images, {
        title: __t("tool.preview.images"),
        kind: "image",
        labelKey: "tool.preview.label.image",
        maxItems: 12,
      }));
    }

    // 其它工具也可能产生音频：给一个通用展示
    if (!isTtsOrMusic && audios.length) {
      dom.preview.appendChild(this._makeAudioListBlock(audios, __t("tool.preview.audio")));
    }
  }

  _isLikelyLocalPath(s) {
    s = String(s ?? "").trim();
    if (!s) return false;
    // 相对路径：.xxx 或 xxx/yyy；绝对路径：/xxx/yyy
    if (s.startsWith(".") || s.startsWith("/")) return true;
    // windows 盘符（可选兜底）
    if (/^[a-zA-Z]:[\\/]/.test(s)) return true;
    return false;
  }

  

  // 只认为“显式 scheme”的才是网络 URL，避免把 .server_cache/... 误判成 http(s) 相对 URL
  _isAbsoluteNetworkUrl(s) {
    s = String(s ?? "").trim().toLowerCase();
    return s.startsWith("http://") || s.startsWith("https://") || s.startsWith("blob:");
  }

  // 已经是你服务端可直接访问的相对路径（不要再走 preview 代理）
  _isServedRelativeUrlPath(s) {
    s = String(s ?? "").trim();
    return s.startsWith("/api/") || s.startsWith("/static/");
  }

  // 判断“服务器本地路径”
  // - .server_cache/..
  // - ./xxx/..
  // - /abs/path/.. （但排除 /api/, /static/）
  // - windows: C:\...
  // - 其它不带 scheme 且包含 / 或 \ 的相对路径（例如 outputs/xxx.mp4）
  _isLikelyServerLocalPath(s) {
    s = String(s ?? "").trim();
    if (!s) return false;

    if (this._isServedRelativeUrlPath(s)) return false; // 已可访问

    if (/^[a-zA-Z]:[\\/]/.test(s)) return true; // Windows drive
    if (s.startsWith(".") || s.startsWith("./") || s.startsWith(".\\")) return true;

    if (s.startsWith("/")) return true; // 绝对路径（同样排除 /api,/static 已在上面处理）

    // 没 scheme，但像路径（含斜杠）
    if (!this._isAbsoluteNetworkUrl(s) && (s.includes("/") || s.includes("\\"))) return true;

    return false;
  }

  _localPathToPreviewUrl(p) {
    const sid = this._sessionId;
    if (!sid) return null;
    return `/api/sessions/${encodeURIComponent(sid)}/preview?path=${encodeURIComponent(String(p ?? ""))}`;
  }

  // 将 preview_urls 里的 raw 字符串转为真正可在浏览器加载的 URL
  _normalizePreviewUrl(raw) {
    const s = String(raw ?? "").trim();
    if (!s) return null;

    // 1) 已可访问的相对 URL
    if (this._isServedRelativeUrlPath(s)) return s;

    // 2) 显式网络 URL
    if (this._isAbsoluteNetworkUrl(s)) return s;

    // 3) 本地路径 -> preview 代理
    if (this._isLikelyServerLocalPath(s)) return this._localPathToPreviewUrl(s);

    return null;
  }


  openPreview(media) {
    if (!this._modalBound) this.bindModalClose();

    this.modalContent.innerHTML = "";
    this.modalEl.classList.remove("hidden");

    const preferSrc = media.local_url || media.file_url;

    if (media.kind === "image") {
      const img = document.createElement("img");
      img.src = preferSrc;
      img.alt = media.name || "";
      this.modalContent.appendChild(img);
      return;
    }

    if (media.kind === "video") {
      const v = document.createElement("video");
      v.src = preferSrc;
      v.controls = true;
      v.autoplay = true;
      v.preload = "metadata";
      this.modalContent.appendChild(v);
      return;
    }

    if (media.kind === "audio") {
      const a = document.createElement("audio");
      a.src = preferSrc;
      a.controls = true;
      a.autoplay = true;
      a.preload = "metadata";
      this.modalContent.appendChild(a);
      return;
    }

    const box = document.createElement("div");
    box.className = "file-fallback";

    const pad = document.createElement("div");
    pad.style.padding = "16px";

    const tip = document.createElement("div");
    tip.style.color = "rgba(0,0,0,0.75)";
    tip.style.marginBottom = "8px";
    tip.textContent = __t("preview.unsupported");
    pad.appendChild(tip);

    const name = document.createElement("div");
    name.style.fontFamily = "ui-monospace,monospace";
    name.style.fontSize = "12px";
    name.style.marginBottom = "12px";
    name.textContent = media.name || media.id || "";
    pad.appendChild(name);

    const link = document.createElement("a");
    link.href = media.file_url || preferSrc || "#";
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = __t("preview.open_download");
    pad.appendChild(link);

    box.appendChild(pad);
    this.modalContent.appendChild(box);
  }

  closePreview() {
    this.modalEl.classList.add("hidden");
    this.modalContent.innerHTML = "";
  }

  bindModalClose() {
    // 防止重复绑定（openPreview 里也会兜底调用一次）
    if (this._modalBound) return;
    this._modalBound = true;

    const close = (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
        // 同一元素上其它监听也停掉，避免“关闭后又被底层点击重新打开”
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
      }
      this.closePreview();
    };

    // 1) 明确绑定 backdrop/close
    if (this.modalBackdrop) {
      this.modalBackdrop.addEventListener("click", close, true); // capture
      this.modalBackdrop.addEventListener("pointerdown", close, true); // 兼容移动端/某些浏览器
    }
    if (this.modalClose) {
      this.modalClose.addEventListener("click", close, true);
      this.modalClose.addEventListener("pointerdown", close, true);
    }

    // 2) 兜底：document capture 里判断“点到内容区外”就关闭
    document.addEventListener("click", (e) => {
      if (!this.modalEl || this.modalEl.classList.contains("hidden")) return;

      const t = e.target;

      // 点到 close（或其子元素） => 关闭
      if (this.modalClose && (t === this.modalClose || this.modalClose.contains(t))) {
        close(e);
        return;
      }

      // 点到内容区内部 => 不关闭（允许操作 video controls/滚动等）
      if (this.modalContent && (t === this.modalContent || this.modalContent.contains(t))) {
        return;
      }

      // 其他任何地方（含 click 穿透到页面底层）=> 关闭
      close(e);
    }, true);

    // 3) Esc 关闭
    document.addEventListener("keydown", (e) => {
      if (!this.modalEl || this.modalEl.classList.contains("hidden")) return;
      if (e.key === "Escape") {
        e.preventDefault();
        this.closePreview();
      }
    }, true);
  }


  escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
    }[c]));
  }
}

class App {
  constructor() {
    this.api = new ApiClient();
    this.ui = new ChatUI();
    this.ws = null;

    this.sessionId = null;
    this.sessionHistory = [];
    this.pendingMedia = [];
    this.projectAttachments = new Map();
    this.projectSelection = 0;
    this.projectResults = new Map();
    this.workspaceTabs = [...document.querySelectorAll("[data-workspace-tab]")];
    this.settingsMenuButton = $("#settingsMenuButton");
    this.settingsMenu = $("#settingsMenu");
    this.workspaceUpload = $("#workspaceUpload");
    this.workspaceUploadOptions = $("#workspaceUploadOptions");
    this.workspaceChatScroll = 0;

    this.customLlmModel = $("#customLlmModel");
    this.customLlmBaseUrl = $("#customLlmBaseUrl");
    this.customLlmApiKey = $("#customLlmApiKey");
    this.customVlmModel = $("#customVlmModel");
    this.customVlmBaseUrl = $("#customVlmBaseUrl");
    this.customVlmApiKey = $("#customVlmApiKey");

    this.limits = {
      max_media_per_session: DEFAULT_MEDIA_LIMIT,
      max_pending_media_per_session: DEFAULT_MEDIA_LIMIT,
      upload_chunk_bytes: 8 * 1024 * 1024,
    };

    this.localObjectUrlByMediaId = new Map();

    this.fileInput = $("#fileInput");
    this.folderInput = $("#folderInput");
    this.promptInput = $("#promptInput");
    this.sendBtn = $("#sendBtn");
    this.createDialogBtn = $("#createDialogBtn");
    this.devbarToggleBtn = $("#devbarToggle");
    this.devbarEl = $("#devbar");
    this.sessionHistoryListEl = $("#sessionHistoryList");

    this.canceling = false;

    // 保存“发送箭头”的原始 SVG
    this._sendIconSend = this.sendBtn ? this.sendBtn.innerHTML : "";

    // “打断”图标：白色实心正方形
    this._sendIconStop = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="5" width="14" height="14" rx="1.2" fill="currentColor" stroke="none"></rect>
      </svg>
    `;

    this.streaming = false;
    this.uploading = false;
    this._recoveryPollTimer = 0;
    this._recoveryPollInFlight = false;

    // 防止 “发送后到 assistant.start 前” 的短暂切换窗口
    this._switchLockUntilAssistantStart = false;
    this._switchLockTimer = 0;


  }

  _showBlockedProjectSwitchToast() {
    if (!this.ui || !this.ui.showToastI18n) return;
    this.ui.showToastI18n(this.uploading ? "workspace.uploading_switch" : "toast.switch_while_streaming", {});
    setTimeout(() => this.ui.hideToast(), 1800);
  }

  _isSwitchBlocked() {
    return this.uploading || this.streaming || this._switchLockUntilAssistantStart;
  }

  _setSwitchLock() {
    this._switchLockUntilAssistantStart = true;
    if (this._switchLockTimer) {
      try { clearTimeout(this._switchLockTimer); } catch {}
      this._switchLockTimer = 0;
    }

    // 极端情况下（网络抖动/WS 事件丢失）assistant.start 可能迟迟不到：
    // 给一个超时自动释放，避免“永久无法切换会话”。
    this._switchLockTimer = setTimeout(() => {
      this._switchLockTimer = 0;
      this._switchLockUntilAssistantStart = false;
    }, 25000);
  }

  _clearSwitchLock() {
    this._switchLockUntilAssistantStart = false;
    if (this._switchLockTimer) {
      try { clearTimeout(this._switchLockTimer); } catch {}
      this._switchLockTimer = 0;
    }
  }

  wsUrl(sessionId) {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    return `${proto}://${location.host}/ws/sessions/${encodeURIComponent(sessionId)}/chat`;
  }

  /**
   * Restore a saved project and discard empty placeholders left by older versions.
   * @returns {Promise<'restored'|'missing'|'unavailable'>}
   */
  async _bootstrapRestoreSavedSession(saved) {
    const maxAttempts = 3;
    let lastErr = null;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const snap = await this.api.getSession(saved);
        const project = this._getSessionHistoryItem(saved);
        const stats = snap.stats;
        if (!project?.explicitly_created && !project?.name && !project?.has_user && this._isNewChatTitle(project?.title)
            && stats?.media_count === 0 && !stats.inflight_uploads && !snap.turn_running
            && !snap.pending_media?.length && !this._snapshotHistory(snap).length) {
          return "missing";
        }
        await this.useSession(saved, snap);
        return "restored";
      } catch (err) {
        lastErr = err;
        if (isSessionNotFoundError(err)) return "missing";
        if (attempt < maxAttempts - 1 && isRetryableSessionLoadError(err)) {
          await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
          continue;
        }
        console.warn(
          "[session] failed to restore saved session (non-404), keep local record:",
          saved,
          err
        );
        return "unavailable";
      }
    }
    console.warn("[session] restore exhausted retries, keep local record:", saved, lastErr);
    return "unavailable";
  }

  async bootstrap() {
    this.ui.bindModalClose();
    this.bindUI();
    this.createDialogBtn.disabled = true;
    try {
      this.sessionHistory = this._loadSessionHistory();

      const saved = localStorage.getItem(SESSION_ID_KEY);
      if (!saved) return;
      const st = await this._bootstrapRestoreSavedSession(saved);
      if (st === "missing") {
        localStorage.removeItem(SESSION_ID_KEY);
        this._removeSessionFromHistory(saved);
      }
      if (st === "unavailable") {
        this.ui.showToastI18n("toast.session_restore_unavailable", {});
        setTimeout(() => this.ui.hideToast(), 4500);
        await this.useSession(saved, { history: [], pending_media: [] });
        this._scheduleRecoveryPoll(600);
      }
    } finally {
      this._renderSessionHistory(this.sessionId);
      this._updateComposerDisabledState();
      this.createDialogBtn.disabled = false;
    }
  }

  // ----- Session history (localStorage, per-browser) -----

  _loadSessionHistory() {
    try {
      const raw = localStorage.getItem(SESSION_LIST_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      const out = [];
      for (const item of parsed) {
        if (!item || typeof item !== "object") continue;
        const id = String(item.id || "").trim();
        if (!id) continue;
        const name = typeof item.name === "string" ? item.name.trim() : "";
        const title = String(item.title || "").trim();
        const created_at = Number(item.created_at || Date.now());
        const updated_at = Number(item.updated_at || created_at);
        const last_preview = String(item.last_preview || "").trim();
        const has_user = !!item.has_user;
        const explicitly_created = item.explicitly_created === true;
        out.push({ id, name, title, created_at, updated_at, last_preview, has_user, explicitly_created });
      }
      return out;
    } catch {
      return [];
    }
  }

  _saveSessionHistory(list) {
    if (!Array.isArray(list)) return;
    try {
      // 项目名称参与重名检查，保留全部项目记录。
      const sorted = list
        .slice()
        .sort((a, b) => (Number(b?.created_at) || 0) - (Number(a?.created_at) || 0));
      localStorage.setItem(SESSION_LIST_KEY, JSON.stringify(sorted));
    } catch {
      // 忽略存储错误（Safari 无痕等）
    }
  }

  _newChatTitle() {
    return "新对话";
  }

  _isNewChatTitle(title) {
    const t = String(title || "").trim();
    if (!t) return true;
    return t === "新对话" || t === "New chat";
  }

  _deriveSessionTitle(snapshot, fallbackId) {
    const history = (snapshot && Array.isArray(snapshot.history)) ? snapshot.history : [];
    const firstUser = history.find((h) => h && h.role === "user" && typeof h.content === "string");
    let title = firstUser ? String(firstUser.content || "") : "";
    title = title.replace(/\s+/g, " ").trim();
    if (title) {
      if (title.length > 32) title = title.slice(0, 32) + "…";
      return title;
    }
    // 还没输入任何内容：显示“新对话”
    return this._newChatTitle();
  }

  _deriveSessionPreview(snapshot) {
    const history = (snapshot && Array.isArray(snapshot.history)) ? snapshot.history : [];
    // 优先最后一条用户消息，其次助手
    let last = null;
    for (let i = history.length - 1; i >= 0; i--) {
      const it = history[i];
      if (!it || typeof it !== "object") continue;
      if (!last && (it.role === "assistant" || it.role === "user") && typeof it.content === "string") {
        last = it;
      }
      if (it.role === "user" && typeof it.content === "string") {
        last = it;
        break;
      }
    }
    if (!last || typeof last.content !== "string") return "";
    let text = String(last.content || "").replace(/\s+/g, " ").trim();
    if (!text) return "";
    if (text.length > 40) text = text.slice(0, 40) + "…";
    return text;
  }

  _snapshotHasUserMessage(snapshot) {
    const history = (snapshot && Array.isArray(snapshot.history)) ? snapshot.history : [];
    return history.some((h) => h && h.role === "user" && typeof h.content === "string" && String(h.content || "").trim());
  }

  _upsertSessionHistoryFromSnapshot(sessionId, snapshot) {
    const sid = String(sessionId || "").trim();
    if (!sid) return;
    this.sessionHistory = this._loadSessionHistory();

    const now = Date.now();
    const title = this._deriveSessionTitle(snapshot, sid);
    const preview = this._deriveSessionPreview(snapshot);
    const hasUser = this._snapshotHasUserMessage(snapshot);

    let found = false;
    const next = this.sessionHistory.map((item) => {
      if (item.id !== sid) return item;
      found = true;
      return {
        ...item,
        title: title || item.title || "",
        last_preview: preview || item.last_preview || "",
        // updated_at 仅作元信息保存，不参与排序；更新不会影响列表顺序
        updated_at: now,
        has_user: (item.has_user || false) || hasUser,
      };
    });

    if (!found) {
      next.push({
        id: sid,
        title,
        created_at: now,
        updated_at: now,
        last_preview: preview,
        has_user: hasUser,
      });
    }

    this.sessionHistory = next;
    this._saveSessionHistory(this.sessionHistory);
  }

  _snapshotHistory(snapshot) {
    return (snapshot && Array.isArray(snapshot.history)) ? snapshot.history : [];
  }

  _snapshotTurnRunning(snapshot) {
    if (snapshot && typeof snapshot.turn_running === "boolean") {
      return !!snapshot.turn_running;
    }

    return this._snapshotHistory(snapshot).some((item) => {
      if (!item || item.role !== "tool") return false;
      return String(item.state || "").toLowerCase() === "running";
    });
  }

  _applySnapshotMeta(sessionId, snapshot) {
    const sid = String(sessionId || snapshot?.session_id || "").trim();
    if (!sid) return;

    this.sessionId = sid;

    this.applySnapshotLimits(snapshot);
    localStorage.setItem(SESSION_ID_KEY, sid);

    this._upsertSessionHistoryFromSnapshot(sid, snapshot);
    this._renderSessionHistory(sid);

    this.setDeveloperMode(!!snapshot?.developer_mode);
    this.ui.setSessionId(sid);
  }

  _syncStreamingStateFromSnapshot(snapshot) {
    const turnRunning = this._snapshotTurnRunning(snapshot);
    this.streaming = turnRunning;
    if (!turnRunning) this.canceling = false;
    this._updateComposerDisabledState();
  }

  _replaySnapshotHistory(snapshot) {
    this.ui.clearAll();

    const history = this._snapshotHistory(snapshot);
    for (const item of history) {
      if (item.role === "user") {
        this.ui.appendUserMessage(item.content || "", item.attachments || []);
      } else if (item.role === "assistant") {
        this.ui.startAssistantMessage({placeholder: false});
        this.ui.finalizeAssistant(item.content || "");
      } else if (item.role === "tool") {
        const patch = {
          server: item.server,
          name: item.name,
          state: item.state,
          args: item.args,
          progress: item.progress,
          message: item.message,
          summary: item.summary,
        };
        if (String(item.state || "").toLowerCase() === "running") {
          patch.__progress_mode = "real";
        }
        this.ui.upsertToolCard(item.tool_call_id, patch);

        if (item.summary != null) {
          this.ui.appendDevSummary(item.tool_call_id, {
            server: item.server,
            name: item.name,
            summary: item.summary,
            is_error: item.state === "error",
          });
        }
      }
    }
  }

  _syncToolCardsFromSnapshot(snapshot) {
    const history = this._snapshotHistory(snapshot);
    for (const item of history) {
      if (!item || item.role !== "tool") continue;

      const patch = {
        server: item.server,
        name: item.name,
        state: item.state,
        args: item.args,
        progress: item.progress,
        message: item.message,
        summary: item.summary,
      };
      if (String(item.state || "").toLowerCase() === "running") {
        patch.__progress_mode = "real";
      }
      this.ui.upsertToolCard(item.tool_call_id, patch);

      if (item.summary != null) {
        this.ui.appendDevSummary(item.tool_call_id, {
          server: item.server,
          name: item.name,
          summary: item.summary,
          is_error: item.state === "error",
        });
      }
    }
  }

  _applySnapshotToCurrentSession(snapshot, { replayHistory = false } = {}) {
    if (!snapshot || typeof snapshot !== "object") return;
    this._applySnapshotMeta(snapshot.session_id || this.sessionId, snapshot);
    if (replayHistory) this._replaySnapshotHistory(snapshot);
    this.projectAttachments.clear();
    this.projectResults.clear();
    const projectMedia = snapshot.project_media;
    if (Array.isArray(projectMedia)) {
      const pendingIds = new Set((snapshot.pending_media || []).map(item => item.id));
      this.trackProjectAttachments(projectMedia.filter(item => !pendingIds.has(item.id)));
    }
    let draft = null;
    for (const item of this._snapshotHistory(snapshot)) {
      if (!Array.isArray(projectMedia) && item?.role === "user") this.trackProjectAttachments(item.attachments);
      if (item?.role === "tool" && ["success", "complete"].includes(item.state)) {
        this.trackProjectResult(item);
        if (item.summary?.subtitle_draft) draft = item.summary.subtitle_draft;
        if (draft && item.summary?.reviewed_subtitle_id === draft.id) draft = null;
      }
    }
    this.showSubtitleDraft(draft);
    this.setPending(snapshot.pending_media || []);
    this._syncStreamingStateFromSnapshot(snapshot);
  }

  _stopRecoveryPoll() {
    if (this._recoveryPollTimer) {
      clearTimeout(this._recoveryPollTimer);
      this._recoveryPollTimer = 0;
    }
    this._recoveryPollInFlight = false;
  }

  _scheduleRecoveryPoll(delayMs = 1000) {
    if (this._recoveryPollTimer) return;
    if (!this.sessionId) return;

    this._recoveryPollTimer = setTimeout(() => {
      this._recoveryPollTimer = 0;
      void this._pollRecoverySnapshot();
    }, delayMs);
  }

  async _pollRecoverySnapshot() {
    if (this._recoveryPollInFlight) return;

    const sid = String(this.sessionId || "").trim();
    if (!sid) {
      this._stopRecoveryPoll();
      return;
    }

    this._recoveryPollInFlight = true;
    try {
      const snapshot = await this.api.getSession(sid);
      if (String(this.sessionId || "").trim() !== sid) return;

      this._applySnapshotToCurrentSession(snapshot, { replayHistory: false });
      this._syncToolCardsFromSnapshot(snapshot);

      if (this._snapshotTurnRunning(snapshot)) {
        this._scheduleRecoveryPoll(1000);
      } else {
        this._applySnapshotToCurrentSession(snapshot, { replayHistory: true });
        this._stopRecoveryPoll();
      }
    } catch (e) {
      if (String(this.sessionId || "").trim() === sid) {
        this._scheduleRecoveryPoll(1500);
      }
    } finally {
      this._recoveryPollInFlight = false;
    }
  }

  _removeSessionFromHistory(sessionId) {
    const sid = String(sessionId || "").trim();
    if (!sid) return;
    this.sessionHistory = this._loadSessionHistory();
    const next = this.sessionHistory.filter((item) => item.id !== sid);
    if (next.length === this.sessionHistory.length) return;
    this.sessionHistory = next;
    this._saveSessionHistory(this.sessionHistory);
  }

  _renderSessionHistory(activeId) {
    const host = this.sessionHistoryListEl || $("#sessionHistoryList");
    if (!host) return;

    const activeProject = this._getSessionHistoryItem(activeId);
    const projectTitle = $("#workspaceProjectTitle");
    projectTitle.textContent = activeProject ? this.projectTitle(activeProject) : "";
    $("#workspaceProjectHeader").hidden = !activeProject;
    $("#editorProjectHint").textContent = __t(activeProject ? "workspace.start_help" : "workspace.start_no_project");
    $("#projectMediaHint").textContent = __t(activeProject ? "workspace.no_media_help" : "workspace.media_no_project");

    const list = this.sessionHistory.filter((item) => item?.id);
    if (!list.length) {
      const empty = document.createElement("div");
      empty.className = "session-history-empty";
      empty.textContent = __t("workspace.no_projects");
      host.replaceChildren(empty);
      return;
    }

    // 始终按创建时间倒序展示，点击切换会话不会改变顺序
    list.sort((a, b) => (b.created_at || 0) - (a.created_at || 0));

    host.querySelector(".session-history-empty")?.remove();
    const existing = new Map(Array.from(host.children, (row) => [row.dataset.projectRow, row]));
    for (const [index, item] of list.entries()) {
      const title = this.projectTitle(item);
      let row = existing.get(item.id);
      if (!row) {
        row = document.createElement("div");
        row.dataset.projectRow = item.id;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "session-history-item";
        btn.dataset.sessionId = item.id;
        btn.setAttribute("aria-keyshortcuts", "F2 Shift+F10");
        const titleEl = document.createElement("span");
        titleEl.className = "session-history-title";
        btn.appendChild(titleEl);
        row.appendChild(btn);
      }
      const btn = row.firstElementChild;
      const isActive = activeId === item.id;
      btn.classList.toggle("is-active", isActive);
      if (isActive) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
      const titleEl = btn.firstElementChild;
      if (titleEl.textContent !== title) titleEl.textContent = title;
      if (btn.title !== title) btn.title = title;
      if (host.children[index] !== row) host.insertBefore(row, host.children[index] ?? null);
      existing.delete(item.id);
    }
    for (const btn of existing.values()) btn.remove();
  }

  projectTitle(item) {
    if (item?.name) return item.name;
    return this._isNewChatTitle(item?.title) ? __t("workspace.untitled") : item.title;
  }

  _getSessionHistoryItem(sessionId) {
    const sid = String(sessionId || "").trim();
    if (!sid || !Array.isArray(this.sessionHistory)) return null;
    return this.sessionHistory.find((x) => x && x.id === sid) || null;
  }

  _handleMissingSessionOnClick(sessionId) {
    // 遇到错误时，直接从本地列表移除，并用 toast 提示
    const sid = String(sessionId || "").trim();
    if (!sid) return;

    this._removeSessionFromHistory(sid);
    this._renderSessionHistory(this.sessionId);

    const msg = __t("toast.session_removed");
    if (this.ui && typeof this.ui.showToast === "function") {
      this.ui.showToast(msg);
      setTimeout(() => this.ui.hideToast(), 2000);
    }
  }

  _markSessionHasUserNow(userText) {
    const sid = String(this.sessionId || "").trim();
    if (!sid) return;

    const text = String(userText || "").replace(/\s+/g, " ").trim();
    const preview = text ? (text.length > 40 ? text.slice(0, 40) + "…" : text) : "";
    const now = Date.now();

    this.sessionHistory = this._loadSessionHistory();

    let found = false;
    const next = this.sessionHistory.map((it) => {
      if (!it || it.id !== sid) return it;
      found = true;
      const nextTitle = (this._isNewChatTitle(it.title) || !String(it.title || "").trim())
        ? (text.length > 32 ? text.slice(0, 32) + "…" : (text || this._newChatTitle()))
        : it.title;

      return {
        ...it,
        title: nextTitle,
        last_preview: preview || it.last_preview || "",
        has_user: true,
        updated_at: now,
      };
    });

    if (!found) {
      next.push({
        id: sid,
        title: text ? (text.length > 32 ? text.slice(0, 32) + "…" : text) : this._newChatTitle(),
        created_at: now,
        updated_at: now,
        last_preview: preview,
        has_user: true,
      });
    }

    this.sessionHistory = next;
    this._saveSessionHistory(this.sessionHistory);
    this._renderSessionHistory(this.sessionId);
  }

  _flashSessionHistoryItem(sessionId) {
    const sid = String(sessionId || "").trim();
    if (!sid) return;
    const host = this.sessionHistoryListEl || $("#sessionHistoryList");
    if (!host) return;

    const el = host.querySelector(`[data-session-id="${sid}"]`);
    if (!el) return;

    el.classList.add("flash");
    setTimeout(() => {
      el.classList.remove("flash");
    }, 160);
  }

  // restoreDevbarState() {
  //   const v = localStorage.getItem(DEVBAR_COLLAPSED_KEY);

  //   if (v === null) {
  //     // 首次访问：默认收起
  //     document.body.classList.add("devbar-collapsed");
  //     localStorage.setItem(DEVBAR_COLLAPSED_KEY, "1");
  //     return;
  //   }

  //   document.body.classList.toggle("devbar-collapsed", v === "1");
  // }

  _updateSendButtonUI() {
    if (!this.sendBtn) return;

    const label = __t(this.streaming ? "composer.stop" : "composer.send");
    this.sendBtn.innerHTML = this.streaming ? this._sendIconStop : this._sendIconSend;
    this.sendBtn.setAttribute("aria-label", label);
    this.sendBtn.title = label;
  }

  async interruptTurn() {
    if (!this.sessionId) return;
    if (!this.streaming) return;
    if (this.canceling) return;

    this.canceling = true;
    this._updateComposerDisabledState();

    try {
      await this.api.cancelTurn(this.sessionId);
      // 不需要本地立刻 finalize，等后端 assistant.end 来收尾并把上下文写干净
    } catch (e) {
      this.canceling = false;
      this._updateComposerDisabledState();
      this.ui.showToastI18n("toast.interrupt_failed", { msg: (e && (e.message || e)) || "" });
      setTimeout(() => this.ui.hideToast(), 1600);
    }
  }


  toggleDevbar() {
    document.body.classList.toggle("devbar-collapsed");
    // const collapsed = document.body.classList.contains("devbar-collapsed");
    // localStorage.setItem(DEVBAR_COLLAPSED_KEY, collapsed ? "1" : "0");
  }

  setDeveloperMode(enabled) {
    const on = !!enabled;
    const devbar = this.devbarEl || $("#devbar");
    if (!devbar) return;

    if (on) {
      document.body.classList.add("dev-mode");
      devbar.classList.remove("hidden");
    } else {
      document.body.classList.remove("dev-mode");
      devbar.classList.add("hidden");
    }
  }

  setWorkspace(name, { focus = false } = {}) {
    const current = document.body.dataset.workspace;
    const panel = document.getElementById(WORKSPACE_PANELS[name]);
    if (!panel) return;
    // Models & Services has no nav tab; it opens from the Settings menu.
    const activeTab = this.workspaceTabs.find((tab) => tab.dataset.workspaceTab === name);

    if (current !== name) {
      if (current === "edit") this.workspaceChatScroll = window.scrollY;
      if (current === "media") this._setUploadOptionsOpen(false);
      if (current === "results") {
        for (const video of $("#workspaceResultsList").querySelectorAll("video")) video.pause();
      }
      document.body.dataset.workspace = name;

      this.workspaceTabs.forEach((tab, index) => {
        const selected = tab === activeTab;
        tab.setAttribute("aria-selected", String(selected));
        // Keep one tab reachable with Tab even when no tab is selected.
        tab.tabIndex = selected || (!activeTab && index === 0) ? 0 : -1;
      });
      for (const [key, id] of Object.entries(WORKSPACE_PANELS)) {
        document.getElementById(id).hidden = key !== name;
      }
      this.settingsMenuButton?.classList.toggle("is-current", name === "settings");

      this.renderProjectWorkspace();
      window.scrollTo(0, name === "edit" ? this.workspaceChatScroll : 0);
      if (name === "edit") this._autosizePrompt();
    }

    if (focus) (activeTab || $("#workspaceSettingsTitle")).focus();
  }

  trackProjectAttachments(items) {
    for (const media of Array.isArray(items) ? items : []) {
      if (media?.id && media.file_url) this.projectAttachments.set(media.id, media);
    }
  }

  trackProjectResult(tool) {
    if (!/(?:^|[._])render_video$/i.test(tool?.name || "")) return false;
    let added = false;
    for (const item of this.ui._extractMediaItemsFromSummary(tool.summary)) {
      if (item.kind !== "video" || this.projectResults.has(item.url)) continue;
      const subtitlePath = tool.summary?.subtitle_path;
      if (subtitlePath) item.subtitleUrl = this.ui._normalizePreviewUrl(subtitlePath);
      this.projectResults.set(item.url, item);
      added = true;
    }
    return added;
  }

  renderProjectWorkspace() {
    const workspace = document.body.dataset.workspace;
    if (workspace === "media") {
      const media = new Map(this.projectAttachments);
      for (const item of this.pendingMedia) media.set(item.id, item);
      const list = $("#workspaceMediaList");
      list.replaceChildren(...Array.from(media.values(), (item) => this.makeProjectMediaCard(item)));
      $("#workspaceMediaEmpty").hidden = media.size > 0;
    }
    if (workspace === "results") {
      const list = $("#workspaceResultsList");
      list.replaceChildren(...Array.from(this.projectResults.values()).reverse().map((item) => this.makeProjectResultCard(item)));
      $("#workspaceResultsEmpty").hidden = this.projectResults.size > 0;
    }
  }

  makeProjectMediaCard(media) {
    const preview = document.createElement("button");
    preview.type = "button";
    preview.className = "workspace-media-card";
    const thumb = document.createElement("span");
    thumb.className = "workspace-media-thumb";
    const thumbUrl = media.thumb_url || (media.kind === "image" ? media.file_url : "");
    if (thumbUrl) {
      const img = document.createElement("img");
      img.src = thumbUrl;
      img.alt = "";
      img.loading = "lazy";
      thumb.append(img);
    }
    if (media.kind === "video") {
      const play = document.createElement("span");
      play.className = "workspace-media-play";
      thumb.append(play);
    }
    const label = document.createElement("span");
    label.className = "workspace-media-name";
    label.textContent = media.name;
    preview.title = media.name;
    preview.append(thumb, label);
    preview.addEventListener("click", () => this.ui.openPreview(media));
    return preview;
  }

  makeProjectResultCard(item) {
    const card = document.createElement("article");
    card.className = "workspace-result-card";
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = item.url;
    const info = document.createElement("div");
    info.className = "workspace-result-info";
    const name = document.createElement("span");
    name.className = "workspace-media-name";
    name.textContent = item.name;
    const link = document.createElement("a");
    link.className = "workspace-button";
    link.href = item.url;
    link.download = item.name;
    link.textContent = __t("workspace.download");
    info.append(name, link);
    if (item.subtitleUrl) {
      const subtitles = document.createElement("a");
      subtitles.className = "workspace-button";
      subtitles.href = item.subtitleUrl;
      subtitles.download = "captions.srt";
      subtitles.textContent = __t("subtitles.download");
      info.append(subtitles);
    }
    card.append(video, info);
    return card;
  }

  applySnapshotLimits(snapshot) {
    const lim = (snapshot && snapshot.limits) ? snapshot.limits : {};
    const toInt = (v, d) => {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n : d;
    };

    this.limits = {
      max_media_per_session: toInt(lim.max_media_per_session, this.limits.max_media_per_session),
      max_pending_media_per_session: toInt(lim.max_pending_media_per_session, this.limits.max_pending_media_per_session),
      upload_chunk_bytes: toInt(lim.upload_chunk_bytes, this.limits.upload_chunk_bytes || (8 * 1024 * 1024)),
    };
  }

  _readCustomModelsFromUI() {
    const s = (x) => String(x ?? "").trim();
    return {
      llm: {
        model: s(this.customLlmModel?.value),
        base_url: s(this.customLlmBaseUrl?.value),
        api_key: s(this.customLlmApiKey?.value),
      },
      vlm: {
        model: s(this.customVlmModel?.value),
        base_url: s(this.customVlmBaseUrl?.value),
        api_key: s(this.customVlmApiKey?.value),
      },
    };
  }

  _readServiceModel(panel) {
    const fields = Object.fromEntries([...panel.querySelectorAll("[data-model-field]")]
      .map(input => [input.dataset.modelField, input.value.trim()]));
    if (!Object.values(fields).some(Boolean)) return {};

    const title = panel.querySelector(".sidebar-panel-title").textContent;
    if (!fields.model || !fields.base_url || !fields.api_key) {
      return { error: __t("settings.required", { model: title }) };
    }

    try {
      const url = new URL(fields.base_url);
      if (/^https?:\/\//i.test(fields.base_url) && url.hostname && !url.username && !url.password && !url.search && !url.hash) {
        return { config: fields };
      }
    } catch {
      // The same message covers malformed and unsupported addresses.
    }
    return { error: __t("settings.invalid_url", { model: title }) };
  }

  _makeChatSendPayload(text, attachment_ids) {
    const custom_models = this._readCustomModelsFromUI();
    for (const [kind, { model, base_url, api_key }] of Object.entries(custom_models)) {
      const label = kind.toUpperCase();
      if (!model || !base_url || !api_key) {
        return { error: __t("settings.required", { model: label }) };
      }
      if (!/^https?:\/\//.test(base_url)) {
        return { error: __t("settings.url_scheme", { model: label }) };
      }
    }

    const service_config = { custom_models, use_server_service_defaults: true };
    for (const panel of document.querySelectorAll("[data-model-service]")) {
      const { config, error } = this._readServiceModel(panel);
      if (error) return { error };
      if (config) service_config[panel.dataset.modelService] = config;
    }

    const pexelsKey = $("#pexelsApiKeyInput").value.trim();
    if (pexelsKey) {
      service_config.search_media = { pexels: { mode: "custom", api_key: pexelsKey } };
    }

    return {
      payload: {
        text,
        attachment_ids,
        lang: interfaceLanguage,
        subtitle_language: $("#subtitleLanguage").value,
        llm_model: CUSTOM_MODEL_KEY,
        vlm_model: CUSTOM_MODEL_KEY,
        service_config,
      },
    };
  }

  clearLocalObjectUrls() {
    for (const [, url] of this.localObjectUrlByMediaId) {
      try { URL.revokeObjectURL(url); } catch {}
    }
    this.localObjectUrlByMediaId.clear();
  }

  bindLocalUrlsToMedia(list) {
    const arr = Array.isArray(list) ? list : [];
    return arr.map((a) => {
      const url = a && a.id ? this.localObjectUrlByMediaId.get(a.id) : null;
      return url ? { ...a, local_url: url } : a;
    });
  }

  revokeLocalUrl(mediaId) {
    const url = this.localObjectUrlByMediaId.get(mediaId);
    if (url) {
      try { URL.revokeObjectURL(url); } catch {}
      this.localObjectUrlByMediaId.delete(mediaId);
    }
  }

  _updateComposerDisabledState() {
    // - streaming=true：sendBtn 是“打断键”，必须可点（除非正在 canceling）
    // - streaming=false：uploading=true 时不能发送 => 禁用
    const disableSend = !this.sessionId || this.canceling || (!this.streaming && this.uploading);
    if (this.sendBtn) this.sendBtn.disabled = disableSend;

    this.promptInput.disabled = !this.sessionId;
    $("#subtitleLanguage").disabled = !this.sessionId || this.streaming;
    $("#renderSubtitles").disabled = !this.sessionId || this.streaming || this.uploading;
    const disableUpload = !this.sessionId || this.uploading;
    if (this.workspaceUpload) this.workspaceUpload.disabled = disableUpload;
    if (disableUpload) this._setUploadOptionsOpen(false);

    this._updateSendButtonUI();
  }

  _autosizePrompt() {
    const el = this.promptInput;
    if (!el) return;

    // 读取 CSS 的 max-height（比如 180px），读不到就 fallback
    const cs = window.getComputedStyle(el);
    const mh = parseFloat(cs.maxHeight);
    const maxPx = Number.isFinite(mh) && mh > 0 ? mh : 180;

    // 先让它回到 auto，才能正确拿到 scrollHeight
    el.style.height = "auto";

    const next = Math.min(el.scrollHeight, maxPx);
    el.style.height = next + "px";

    // 没超过上限：隐藏滚动条；超过上限：出现滚动条
    el.style.overflowY = (el.scrollHeight > maxPx) ? "auto" : "hidden";
  }

  async selectProject(id) {
    const selection = ++this.projectSelection;
    if (id === this.sessionId || this.createDialogBtn.disabled) return;
    if (this._isSwitchBlocked()) {
      this._showBlockedProjectSwitchToast();
      return;
    }

    try {
      const snapshot = await this.api.getSession(id);
      if (selection !== this.projectSelection || !this._getSessionHistoryItem(id) || this.createDialogBtn.disabled
          || $("#projectNameForm").closest("[data-project-row]")?.dataset.projectRow === id) return;
      if (this._isSwitchBlocked()) {
        this._showBlockedProjectSwitchToast();
        return;
      }
      await this.useSession(id, snapshot);
    } catch (err) {
      if (selection !== this.projectSelection) return;
      console.warn("[session] failed to restore session", id, err);
      if (isSessionNotFoundError(err)) {
        this._handleMissingSessionOnClick(id);
        return;
      }
      this.ui.showToast(__t("toast.load_project_failed"));
      setTimeout(() => this.ui.hideToast(), 2000);
    }
  }

  async deleteProject(id) {
    await this.api.deleteSession(id);
    this._removeSessionFromHistory(id);
    if (id === this.sessionId) {
      this._stopRecoveryPoll();
      this._clearSwitchLock();
      this.ws?.close();
      this.ws = null;
      this.sessionId = null;
      this.streaming = false;
      this.canceling = false;
      this.uploading = false;
      this.workspaceChatScroll = 0;
      if (localStorage.getItem(SESSION_ID_KEY) === id) localStorage.removeItem(SESSION_ID_KEY);
      this.clearLocalObjectUrls();
      this.projectAttachments.clear();
      this.projectResults.clear();
      this.setPending([]);
      this.ui.clearAll();
      this.ui.closePreview();
      this.ui.setSessionId(null);
      this.promptInput.value = "";
      this._autosizePrompt();
      this.setDeveloperMode(false);
    }
    this._renderSessionHistory(this.sessionId);
    this._updateComposerDisabledState();
  }

  bindProjectActions() {
    const form = $("#projectNameForm");
    const nameInput = $("#projectNameInput");
    const cancel = $("#projectNameCancel");
    const confirm = $("#projectNameSubmit");
    const error = $("#projectNameError");
    const deletePrompt = $("#projectDeletePrompt");
    const menu = $("#projectContextMenu");
    const menuItems = [...menu.querySelectorAll("button")];
    let editingButton = null;
    let menuButton = null;
    let mode = "create";
    let pendingProjectId = null;
    let pendingSelection = 0;

    const clearSelection = () => {
      clearTimeout(pendingSelection);
      pendingProjectId = null;
    };

    const showError = (message = "", invalid = false) => {
      error.textContent = message;
      error.hidden = !message;
      if (invalid) nameInput.setAttribute("aria-invalid", "true");
      else nameInput.removeAttribute("aria-invalid");
    };

    const focusEditor = () => (mode === "delete" ? cancel : nameInput).focus();

    const closeMenu = (restoreFocus = false) => {
      if (menu.hidden) return;
      menu.hidden = true;
      if (restoreFocus) menuButton?.focus();
      menuButton = null;
    };

    const open = (action, button = null) => {
      if (!form.hidden) {
        focusEditor();
        return;
      }
      const project = this._getSessionHistoryItem(button?.dataset.sessionId);
      if (button && !project) return;
      clearSelection();
      closeMenu();
      mode = action;
      editingButton = button;
      const deleting = mode === "delete";
      form.setAttribute("aria-label", __t({
        create: "workspace.new_project",
        rename: "workspace.rename_project",
        delete: "workspace.delete_project",
      }[mode]));
      confirm.textContent = __t(`workspace.${mode}_confirm`);
      nameInput.value = project ? this.projectTitle(project) : "";
      nameInput.hidden = deleting;
      deletePrompt.hidden = !deleting;
      deletePrompt.textContent = deleting ? __t("workspace.delete_prompt", { name: nameInput.value }) : "";
      if (editingButton) {
        editingButton.hidden = true;
        editingButton.after(form);
      }
      showError();
      form.hidden = false;
      focusEditor();
      if (mode === "rename") nameInput.select();
    };

    const closeEditor = () => {
      const previousButton = editingButton;
      form.hidden = true;
      this.sessionHistoryListEl.before(form);
      if (previousButton) previousButton.hidden = false;
      editingButton = null;
      (previousButton?.isConnected ? previousButton : this.createDialogBtn).focus();
    };

    const openMenu = (button, x, y) => {
      if (!form.hidden || this.createDialogBtn.disabled) return;
      clearSelection();
      menuButton = button;
      menu.hidden = false;
      menu.style.left = `${Math.max(4, Math.min(x, window.innerWidth - menu.offsetWidth - 4))}px`;
      menu.style.top = `${Math.max(4, Math.min(y, window.innerHeight - menu.offsetHeight - 4))}px`;
      menuItems[0].focus({ preventScroll: true });
    };

    this.createDialogBtn.addEventListener("click", () => {
      if (this._isSwitchBlocked()) {
        this._showBlockedProjectSwitchToast();
        return;
      }
      open("create");
    });

    const projectButtonFrom = (event) => event.target.closest("[data-session-id]");
    this.sessionHistoryListEl.addEventListener("dblclick", (event) => {
      const button = projectButtonFrom(event);
      if (button) open("rename", button);
    });
    this.sessionHistoryListEl.addEventListener("contextmenu", (event) => {
      const button = projectButtonFrom(event);
      if (!button) return;
      event.preventDefault();
      openMenu(button, event.clientX, event.clientY);
    });
    this.sessionHistoryListEl.addEventListener("keydown", (event) => {
      const button = projectButtonFrom(event);
      if (!button) return;
      if (event.key === "F2") {
        event.preventDefault();
        open("rename", button);
      }
      if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
        event.preventDefault();
        const rect = button.getBoundingClientRect();
        openMenu(button, rect.left, rect.bottom);
      }
    });
    this.sessionHistoryListEl.addEventListener("click", (event) => {
      const button = projectButtonFrom(event);
      if (!button || this.createDialogBtn.disabled) return;
      const id = button.dataset.sessionId;
      if (event.detail > 1 || (event.pointerType === "touch" && pendingProjectId === id)) {
        open("rename", button);
        return;
      }
      clearSelection();
      if (event.detail === 0) {
        void this.selectProject(id);
        return;
      }
      // Wait briefly for a second click before switching projects.
      pendingProjectId = id;
      pendingSelection = setTimeout(() => {
        pendingProjectId = null;
        void this.selectProject(id);
      }, 420);
    });

    menu.addEventListener("click", (event) => {
      const action = event.target.closest("[data-project-action]")?.dataset.projectAction;
      if (action && menuButton) open(action, menuButton);
    });
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      }
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const next = document.activeElement === menuItems[0] ? menuItems[1] : menuItems[0];
        next.focus({ preventScroll: true });
      }
    });
    document.addEventListener("pointerdown", (event) => {
      if (!menu.contains(event.target)) closeMenu();
    });
    document.addEventListener("focusin", (event) => {
      if (!menu.contains(event.target)) closeMenu();
    });
    window.addEventListener("resize", () => closeMenu());
    window.addEventListener("scroll", () => closeMenu(), true);

    nameInput.addEventListener("input", () => showError());
    cancel.addEventListener("click", closeEditor);
    form.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || confirm.disabled) return;
      event.preventDefault();
      closeEditor();
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (confirm.disabled) return;
      const id = editingButton?.dataset.sessionId;
      const deleting = mode === "delete";
      const name = nameInput.value.trim();
      if (!deleting && !name) {
        showError(__t("workspace.name_required"), true);
        nameInput.focus();
        return;
      }
      showError();

      if ((mode === "create" || (deleting && id === this.sessionId)) && this._isSwitchBlocked()) {
        showError(__t(deleting ? "workspace.delete_busy" : "workspace.create_busy"));
        return;
      }

      confirm.disabled = true;
      cancel.disabled = true;
      nameInput.readOnly = true;
      this.createDialogBtn.disabled = true;
      try {
        if (deleting) await this.deleteProject(id);
        else {
          const result = await this.saveProjectName(name, id);
          if (result === "duplicate") {
            showError(__t("workspace.duplicate_name"), true);
            return;
          }
          if (result === "missing") {
            showError(__t("workspace.rename_missing"));
            return;
          }
          if (mode === "create") this.setWorkspace("media");
          else this._renderSessionHistory(this.sessionId);
        }
        closeEditor();
      } catch (err) {
        console.warn(`[session] project ${mode} failed`, err);
        showError(deleting && err.status === 409 ? err.message : __t(`workspace.${mode}_failed`));
      } finally {
        confirm.disabled = false;
        cancel.disabled = false;
        nameInput.readOnly = false;
        this.createDialogBtn.disabled = false;
        if (form.hidden) {
          if (document.activeElement === document.body) this.createDialogBtn.focus();
        } else focusEditor();
      }
    });
  }

  _setUploadOptionsOpen(open) {
    if (!this.workspaceUploadOptions || !this.workspaceUpload) return;
    this.workspaceUploadOptions.hidden = !open;
    this.workspaceUpload.setAttribute("aria-expanded", String(open));
  }

  bindUploadControls() {
    const trigger = this.workspaceUpload;
    const options = this.workspaceUploadOptions;
    if (!trigger || !options) return;

    const control = trigger.parentElement;
    trigger.addEventListener("click", () => this._setUploadOptionsOpen(options.hidden));
    document.addEventListener("pointerdown", (event) => {
      if (!options.hidden && !control.contains(event.target)) this._setUploadOptionsOpen(false);
    });
    control.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !control.contains(event.relatedTarget)) this._setUploadOptionsOpen(false);
    });
    control.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || options.hidden) return;
      event.preventDefault();
      trigger.focus();
      this._setUploadOptionsOpen(false);
    });

    const uploadPickers = [
      [$("#workspaceUploadFile"), this.fileInput],
      [$("#workspaceImportFolder"), this.folderInput],
    ];
    for (const [button, input] of uploadPickers) {
      if (!button || !input) continue;
      let openedForProject = null;
      button.addEventListener("click", () => {
        trigger.focus();
        this._setUploadOptionsOpen(false);
        if (input === this.folderInput && !input.webkitdirectory) {
          this.ui.showToastI18n("toast.folder_picker_unavailable", {});
          setTimeout(() => this.ui.hideToast(), 2500);
          return;
        }
        openedForProject = this.sessionId;
        input.click();
      });
      input.addEventListener("cancel", () => { openedForProject = null; });
      input.addEventListener("change", async () => {
        const files = Array.from(input.files || []);
        const projectId = openedForProject;
        openedForProject = null;
        input.value = "";
        if (!files.length) return;
        if (projectId && projectId !== this.sessionId) {
          this.ui.showToastI18n("toast.upload_project_changed", {});
          setTimeout(() => this.ui.hideToast(), 2500);
          return;
        }
        await this._handleFilesSelected(files);
      });
    }
  }

  setInterfaceLanguage(lang) {
    const next = lang === "en" ? "en" : "zh";
    this._syncLanguageMenu(next);
    if (next === interfaceLanguage) return;
    interfaceLanguage = next;
    localStorage.setItem(LANGUAGE_KEY, interfaceLanguage);
    document.documentElement.lang = interfaceLanguage === "en" ? "en" : "zh-CN";
    __applyI18n();
    this.renderProjectWorkspace();
    this._renderSessionHistory(this.sessionId);
    this._updateSendButtonUI();
    for (const [id, card] of this.ui.toolDomById) {
      card.nameEl.textContent = this.ui._toolDisplayName(card.data.server, card.data.name);
      const media = this.ui.toolMediaDomById.get(id);
      if (media) this.ui._renderToolMediaPreview(media, card.data);
    }
    $("#subtitleCues").querySelectorAll("label span").forEach((label, i) => {
      label.textContent = __t("subtitles.cue", { number: i + 1 });
    });
  }

  _syncLanguageMenu(lang = interfaceLanguage) {
    for (const item of this.settingsMenu.querySelectorAll("[data-interface-language]")) {
      item.setAttribute("aria-checked", String(item.dataset.interfaceLanguage === lang));
    }
  }

  _settingsMenuItems() {
    return [...this.settingsMenu.querySelectorAll('[role^="menuitem"]')];
  }

  _isSettingsMenuOpen() {
    return !this.settingsMenu.hidden;
  }

  openSettingsMenu(focusItem = "first") {
    const items = this._settingsMenuItems();
    this.settingsMenu.hidden = false;
    this.settingsMenuButton.setAttribute("aria-expanded", "true");
    (focusItem === "last" ? items[items.length - 1] : items[0])?.focus();
  }

  closeSettingsMenu({ restoreFocus = true } = {}) {
    if (!this._isSettingsMenuOpen()) return;
    this.settingsMenu.hidden = true;
    this.settingsMenuButton.setAttribute("aria-expanded", "false");
    if (restoreFocus) this.settingsMenuButton.focus();
  }

  bindSettingsMenu() {
    const button = this.settingsMenuButton;
    const menu = this.settingsMenu;
    this._syncLanguageMenu();

    button.addEventListener("click", () => {
      if (this._isSettingsMenuOpen()) this.closeSettingsMenu();
      else this.openSettingsMenu();
    });
    button.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this._isSettingsMenuOpen()) {
        event.preventDefault();
        this.closeSettingsMenu();
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      this.openSettingsMenu(event.key === "ArrowUp" ? "last" : "first");
    });

    menu.addEventListener("keydown", (event) => {
      const items = this._settingsMenuItems();
      const index = items.indexOf(document.activeElement);
      const last = items.length - 1;
      const next = {
        ArrowDown: index >= last ? 0 : index + 1,
        ArrowUp: index <= 0 ? last : index - 1,
        Home: 0,
        End: last,
      }[event.key];
      if (next !== undefined) {
        event.preventDefault();
        items[next].focus();
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        this.closeSettingsMenu();
      } else if (event.key === "Tab") {
        this.closeSettingsMenu({ restoreFocus: false });
      }
    });

    $("#settingsMenuModels").addEventListener("click", () => {
      this.closeSettingsMenu({ restoreFocus: false });
      this.setWorkspace("settings", { focus: true });
    });
    for (const item of menu.querySelectorAll("[data-interface-language]")) {
      item.addEventListener("click", () => {
        this.setInterfaceLanguage(item.dataset.interfaceLanguage);
        this.closeSettingsMenu();
      });
    }

    // Outside click closes the menu. Focus returns to the trigger unless the click focused another control.
    document.addEventListener("click", (event) => {
      if (!this._isSettingsMenuOpen()) return;
      if (menu.contains(event.target) || button.contains(event.target)) return;
      const active = document.activeElement;
      const focusMovedElsewhere = active && active !== document.body && !menu.contains(active);
      this.closeSettingsMenu({ restoreFocus: !focusMovedElsewhere });
    });
  }

  bindUI() {
    $("#subtitleReview").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!this.ws || this.streaming || this.uploading || this._switchLockUntilAssistantStart || !this.subtitleDraft) return;
      const fields = [...$("#subtitleCues").querySelectorAll("textarea")];
      const blank = fields.find(field => !field.value.trim());
      if (blank) {
        blank.value = "";
        blank.reportValidity();
        return;
      }
      this._setSwitchLock();
      $("#renderSubtitles").disabled = true;
      const text = __t("subtitles.render");
      this.ui.appendUserMessage(text, []);
      this.ws.send("chat.send", {
        text,
        lang: interfaceLanguage,
        subtitle_review: { id: this.subtitleDraft.id, texts: fields.map(field => field.value.trim()) },
      });
    });

    this.bindSettingsMenu();

    this.workspaceTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => this.setWorkspace(tab.dataset.workspaceTab));
      tab.addEventListener("keydown", (event) => {
        const last = this.workspaceTabs.length - 1;
        const next = {
          ArrowUp: index === 0 ? last : index - 1,
          ArrowDown: index === last ? 0 : index + 1,
          Home: 0,
          End: last,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        this.setWorkspace(this.workspaceTabs[next].dataset.workspaceTab, { focus: true });
      });
    });
    this.bindProjectActions();
    this.bindUploadControls();

    // devbar toggle（仅 developer_mode=true 时 devbar 会显示）
    if (this.devbarToggleBtn) {
      this.devbarToggleBtn.addEventListener("click", () => this.toggleDevbar());
    }

    // 拖拽上传：允许用户把文件拖到整个页面
    // 仅对“文件拖拽”拦截，避免影响文本拖动等其他行为
    const rootEl = document.body || document.documentElement;
    const composerEl = document.querySelector(".composer");
    if (rootEl) {
      let dragDepth = 0;

      const isFileDrag = (e) => {
        const dt = e && e.dataTransfer;
        if (!dt || !dt.types) return false;
        try {
          return Array.from(dt.types).includes("Files");
        } catch {
          return false;
        }
      };

      const addDragOverClass = () => {
        if (composerEl) composerEl.classList.add("composer-dragover");
        $("#workspaceMedia").classList.add("workspace-media-dragover");
      };
      const clearDragOverClass = () => {
        dragDepth = 0;
        if (composerEl) composerEl.classList.remove("composer-dragover");
        $("#workspaceMedia").classList.remove("workspace-media-dragover");
      };

      rootEl.addEventListener("dragenter", (e) => {
        if (!isFileDrag(e)) return;
        try { e.preventDefault(); } catch {}
        dragDepth += 1;
        addDragOverClass();
      });

      rootEl.addEventListener("dragover", (e) => {
        if (!isFileDrag(e)) return;
        try {
          e.preventDefault();
          if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
        } catch {}
        addDragOverClass();
      });

      rootEl.addEventListener("dragleave", (e) => {
        if (!isFileDrag(e)) return;
        try { e.preventDefault(); } catch {}
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) {
          clearDragOverClass();
        }
      });

      rootEl.addEventListener("drop", async (e) => {
        if (!isFileDrag(e)) return;
        try { e.preventDefault(); } catch {}
        clearDragOverClass();

        const dt = e.dataTransfer;
        if (!dt) return;
        const files = Array.from(dt.files || []);
        if (!files.length) return;

        await this._handleFilesSelected(files);
      });
    }


    // pending 删除：用事件委托
    $("#pendingRow").addEventListener("click", async (e) => {
      const el = e.target;
      if (!el.classList.contains("media-remove")) return;
      const mediaId = el.dataset.mediaId;
      if (!mediaId) return;

      try {
        const resp = await this.api.deletePendingMedia(this.sessionId, mediaId);
        this.revokeLocalUrl(mediaId);
        this.setPending(resp.pending_media || []);
      } catch (err) {
        this.ui.showToastI18n("toast.delete_failed", { msg: (err && (err.message || err)) || "" });
        setTimeout(() => this.ui.hideToast(), 1600);
      }
    });

    this.sendBtn.addEventListener("click", () => this.sendPrompt());

    // PATCH: prompt 自动长高
    if (this.promptInput && !this._promptAutoResizeBound) {
      this._promptAutoResizeBound = true;

      const resize = () => this._autosizePrompt();
      this.promptInput.addEventListener("input", resize);
      window.addEventListener("resize", resize, { passive: true });

      // 首次初始化/切换会话后确保高度正确
      requestAnimationFrame(resize);
    }


  }

  async _handleFilesSelected(rawFiles) {
    let files = Array.isArray(rawFiles) ? rawFiles.slice() : Array.from(rawFiles || []);
    if (!files.length) return;
    if (!this.sessionId) {
      this.ui.showToastI18n("workspace.media_no_project", {});
      setTimeout(() => this.ui.hideToast(), 1800);
      return;
    }

    const isAudioFile = (f) => {
      if (!f) return false;
      const type = String(f.type || "").toLowerCase();
      if (type.startsWith("audio/")) return true;
      const name = String(f.name || "").toLowerCase();
      return /\.(mp3|wav|m4a|aac|flac|ogg|opus)$/.test(name);
    };

    // 仅允许视频/图片（音频暂不支持：后端没有处理逻辑）
    const isSupportedMediaFile = (f) => {
      if (!f) return false;
      const type = String(f.type || "").toLowerCase();
      if (type.startsWith("video/") || type.startsWith("image/")) {
        return true;
      }
      // 对部分没有正确 MIME 的文件，fallback 到后缀判断
      const name = String(f.name || "").toLowerCase();
      return /\.(mp4|mov|m4v|avi|mkv|webm|flv|wmv|jpg|jpeg|png|gif|webp|bmp|tiff)$/.test(name);
    };

    const beforeCount = files.length;
    const audioCount = files.filter(isAudioFile).length;
    files = files.filter((f) => isSupportedMediaFile(f) && !isAudioFile(f));
    const filteredCount = beforeCount - files.length;

    if (!files.length) {
      // 全部被过滤，直接提示并返回
      try {
        if (audioCount > 0) {
          this.ui.showToastI18n("toast.audio_not_supported", {});
        } else {
          this.ui.showToastI18n("toast.media_all_filtered", {});
        }
        setTimeout(() => this.ui.hideToast(), 1800);
      } catch {}
      return;
    }
    // 注意：过滤提示不要单独 toast（会被上传进度覆盖），拼到上传进度里
    const extra = filteredCount > 0 ? `（${__t("toast.media_partial_filtered", { n: filteredCount })}）` : "";

    // 已在上传中时，避免并发上传导致状态错乱
    if (this.uploading) {
      try {
        this.ui.showToastI18n("toast.uploading_cannot_send", {});
        setTimeout(() => this.ui.hideToast(), 1600);
      } catch {}
      return;
    }

    // 会话内 pending 上限
    const maxPending = this.limits.max_pending_media_per_session;
    const maxMedia = this.limits.max_media_per_session;
    const uploaded = new Set([...this.projectAttachments.keys(), ...this.pendingMedia.map(item => item.id)]);
    const remainingPending = maxPending > 0 ? maxPending - this.pendingMedia.length : Infinity;
    const remainingTotal = maxMedia > 0 ? maxMedia - uploaded.size : Infinity;
    const remain = Math.max(0, Math.min(remainingTotal, remainingPending));
    const limitedByTotal = remainingTotal <= remainingPending;
    const limit = limitedByTotal ? maxMedia : maxPending;
    if (remain <= 0) {
      this.ui.showToastI18n(limitedByTotal ? "toast.media_limit" : "toast.pending_limit", { max: limit });
      setTimeout(() => this.ui.hideToast(), 1600);
      return;
    }
    if (files.length > remain) {
      this.ui.showToastI18n("toast.pending_limit_partial", { remain, max: limit });
      setTimeout(() => this.ui.hideToast(), 1400);
      files = files.slice(0, remain);
    }

    const totalBytes = Math.max(1, files.reduce((s, f) => s + (f.size || 0), 0));
    let confirmedBytesAll = 0;

    this.uploading = true;
    this._updateComposerDisabledState();

    try {
      this.ui.showToastI18n("toast.uploading", { pct: 0, extra });

      // 分片
      for (let i = 0; i < files.length; i++) {
        const f = files[i];

        // 预先创建 ObjectURL（用于 (3) 预览走本地缓存）
        const localUrl = URL.createObjectURL(f);

        try {
          const resp = await this.api.uploadMediaChunked(this.sessionId, f, {
            chunkSize: this.limits.upload_chunk_bytes,
            onProgress: (loadedInFile, fileTotal) => {
              const overallLoaded = Math.min(totalBytes, confirmedBytesAll + (loadedInFile || 0));
              const pct = Math.round((overallLoaded / totalBytes) * 100);
              this.ui.showToastI18n("toast.uploading_file", { i: i + 1, n: files.length, name: f.name, pct, extra });
            },
          });

          // 上传完成：把 media_id -> localUrl 绑定起来
          if (resp && resp.media && resp.media.id) {
            this.localObjectUrlByMediaId.set(resp.media.id, localUrl);
          } else {
            // 理论不应发生；发生就释放
            try { URL.revokeObjectURL(localUrl); } catch {}
          }

          confirmedBytesAll += (f.size || 0);

          // pending 更新（绑定 local_url 后再渲染）
          this.setPending((resp && resp.pending_media) ? resp.pending_media : []);
        } catch (e) {
          // 本文件失败：释放 URL，避免泄漏
          try { URL.revokeObjectURL(localUrl); } catch {}
          throw e;
        }
      }

      this.ui.hideToast();
    } catch (e) {
      this.ui.hideToast();
      this.ui.showToastI18n("toast.upload_failed", { msg: (e && (e.message || e)) || "" });
      setTimeout(() => this.ui.hideToast(), 1800);
    } finally {
      this.uploading = false;
      this._updateComposerDisabledState();
    }
  }

  setPending(list) {
    const arr = this.bindLocalUrlsToMedia(Array.isArray(list) ? list : []);
    this.pendingMedia = arr;
    this.ui.renderPendingMedia(this.pendingMedia);
    this.renderProjectWorkspace();
  }

  async saveProjectName(name, id) {
    const nameKey = (text) => text.trim().normalize("NFC").toLowerCase();
    const wanted = nameKey(name);
    const hasDuplicate = (projects) => projects.some((project) => (
      project.id !== id && nameKey(this.projectTitle(project)) === wanted
    ));
    const save = async () => {
      let projects = this._loadSessionHistory();
      if (hasDuplicate(projects)) return "duplicate";
      if (id) {
        const project = projects.find((item) => item.id === id);
        if (!project) return "missing";
        project.name = name;
        this.sessionHistory = projects;
        this._saveSessionHistory(projects);
      } else {
        const snapshot = await this.api.createSession();
        projects = this._loadSessionHistory();
        if (hasDuplicate(projects)) {
          await this.api.deleteSession(snapshot.session_id);
          return "duplicate";
        }
        projects.push({
          id: snapshot.session_id,
          name,
          created_at: Date.now(),
          explicitly_created: true,
        });
        this.sessionHistory = projects;
        this._saveSessionHistory(projects);
        await this.useSession(snapshot.session_id, snapshot);
      }
      return "saved";
    };

    return navigator.locks ? navigator.locks.request(SESSION_LIST_KEY, save) : save();
  }

  async useSession(sessionId, snapshot) {
    this.projectSelection++;
    this._stopRecoveryPoll();
    this.streaming = false;
    this.uploading = false;
    this.canceling = false;
    this.workspaceChatScroll = 0;
    this._updateComposerDisabledState();

    this.sessionId = sessionId;

    // 切会话：清掉上一会话的本地缓存 URL，避免泄漏
    this.clearLocalObjectUrls();

    this._applySnapshotToCurrentSession(snapshot, { replayHistory: true });
    this.connectWs();

    // 切换到会话时，让对应历史项轻微闪烁，增强反馈
    this._flashSessionHistoryItem(sessionId);
  }

  connectWs() {
    if (this.ws) this.ws.close();

    const client = new WsClient(this.wsUrl(this.sessionId), (evt) => {
      if (this.ws === client) this.onWsEvent(evt);
    });
    this.ws = client;
    client.connect();
  }

  onWsEvent(evt) {
    const { type, data } = evt || {};
    if (type === "session.snapshot") {
      this._applySnapshotToCurrentSession(data || {}, { replayHistory: true });
      if (this._snapshotTurnRunning(data)) {
        this._scheduleRecoveryPoll(1000);
      } else {
        this._stopRecoveryPoll();
      }
      return;
    }

    if (type === "chat.user") {
      // 以服务端为准更新 pending（避免客户端/服务端状态漂移）
      this.trackProjectAttachments(data?.attachments);
      this.setPending((data || {}).pending_media || []);
      return;
    }

    if (type === "assistant.start") {
      // 请求已开始流式：解除“发送后短暂锁”
      this._clearSwitchLock();
      this.streaming = true;
      this._updateComposerDisabledState();
      // 如果之前有 placeholder（rawText 为空），先清掉避免残留
      try { this.ui.flushAssistantSegment(); } catch {}
      this.ui.startAssistantMessage({placeholder: true});
      return;
    }

    if (type === "assistant.flush") {
      this.ui.flushAssistantSegment();
      return;
    }

    if (type === "assistant.delta") {
      this.ui.appendAssistantDelta((data || {}).delta || "");
      return;
    }

    if (type === "assistant.end") {
      this.streaming = false;
      this.canceling = false;
      this._updateComposerDisabledState();
      this.ui.endAssistantTurn((data || {}).text || "");
      return;
    }

    if (type === "tool.start") {
      this.ui.upsertToolCard(data.tool_call_id, {
        server: data.server,
        name: data.name,
        state: "running",
        args: data.args || {},
        progress: 0,
      });
      return;
    }

    if (type === "tool.progress") {
      this.ui.upsertToolCard(data.tool_call_id, {
        server: data.server,
        name: data.name,
        state: "running",
        progress: typeof data.progress === "number" ? data.progress : 0,
        message: data.message || "",
        __progress_mode: "real",
      });
      return;
    }

    if (type === "tool.end") {
      this.ui.upsertToolCard(data.tool_call_id, {
        server: data.server,
        name: data.name,
        state: data.is_error ? "error" : "success",
        summary: (data && Object.prototype.hasOwnProperty.call(data, "summary")) ? data.summary : null,
      });
      this.ui.appendDevSummary(data.tool_call_id, {
        server: data.server,
        name: data.name,
        summary: data.summary,
        is_error: !!data.is_error,
      });
      if (!data.is_error && data.summary?.subtitle_draft) this.showSubtitleDraft(data.summary.subtitle_draft);
      if (!data.is_error && this.subtitleDraft && data.summary?.reviewed_subtitle_id === this.subtitleDraft.id) {
        this.showSubtitleDraft(null);
      }
      if (!data.is_error && this.trackProjectResult(data) && document.body.dataset.workspace === "results") {
        this.renderProjectWorkspace();
      }
      return;
    }

    if (type === "chat.cleared") {
      this._stopRecoveryPoll();
      this._clearSwitchLock();
      this.streaming = false;
      this.canceling = false;
      this._updateComposerDisabledState();
      this.ui.clearAll();
      this.projectResults.clear();
      this.showSubtitleDraft(null);
      this.renderProjectWorkspace();
      return;
    }

    if (type === "error") {
      this._clearSwitchLock();
      this.streaming = false;
      this.canceling = false;
      this._updateComposerDisabledState();

      const msg = String((data || {}).message || "unknown error");
      const partial = String((data || {}).partial_text || "").trim();

      // 用 endAssistantTurn 结束当前流式气泡：
      // - 有 partial：保留已输出内容，并追加错误说明
      // - 无 partial：直接显示错误
      const error = __t("assistant.error", { message: msg });
      const text = partial ? `${partial}\n\n${error}` : error;

      this.ui.endAssistantTurn(text);
      return;
    }
  }

  showSubtitleDraft(draft) {
    if (draft?.id === this.subtitleDraft?.id) return;
    this.subtitleDraft = draft;
    const form = $("#subtitleReview");
    form.hidden = !draft;
    const cues = $("#subtitleCues");
    cues.replaceChildren();
    draft?.captions.forEach(([start, end, text], index) => {
      const cue = document.createElement("div");
      cue.className = "subtitle-cue";
      const original = document.createElement("div");
      original.lang = "zh-CN";
      original.textContent = `${(start / 1000).toFixed(2)}–${(end / 1000).toFixed(2)} s · ${draft.original[index][2]}`;
      const label = document.createElement("label");
      const name = document.createElement("span");
      name.textContent = __t("subtitles.cue", { number: index + 1 });
      const field = document.createElement("textarea");
      field.className = "sidebar-input";
      field.required = true;
      field.maxLength = 500;
      field.lang = draft.language === "en" ? "en" : "zh-CN";
      field.value = text;
      label.append(name, field);
      cue.append(original, label);
      cues.append(cue);
    });
  }

  sendPrompt() {
    if (!this.ws) return;

    const text = (this.promptInput.value || "").trim();

    if (this.streaming) {
      this.interruptTurn();
      return;
    }

    if (this.uploading) {
      this.ui.showToastI18n("toast.uploading_cannot_send", {});
      setTimeout(() => this.ui.hideToast(), 1400);
      return;
    }

    if (!text) return;

    const attachments = this.pendingMedia.slice();
    const attachment_ids = attachments.map(a => a.id);

    const built = this._makeChatSendPayload(text, attachment_ids);
    if (built.error) {
      this.ui.showToast(built.error);
      setTimeout(() => this.ui.hideToast(), 3500);
      return;
    }

    this.ui.appendUserMessage(text, attachments);
    this.setPending([]);

    // 本地先把会话标记为“已输入”，避免历史里一直显示“新对话”
    this._markSessionHasUserNow(text);

    this.promptInput.value = "";
    this._autosizePrompt();

    // 发送后到 assistant.start 之间加锁，禁止切会话（不插入任何硬编码占位气泡）
    this._setSwitchLock();
    this.ws.send("chat.send", built.payload);
  }

}

new App().bootstrap();
/* =========================================================
   PATCH (mobile viewport / keyboard safe area)
   - updates CSS vars: --kb, --composer-h, --vvh
   ========================================================= */
(function () {
  const root = document.documentElement;
  const composer = document.querySelector(".composer");
  if (!root || !composer) return;

  let raf = 0;

  const compute = () => {
    raf = 0;

    const vv = window.visualViewport;
    const layoutH = window.innerHeight || document.documentElement.clientHeight || 0;

    const vvH = vv ? vv.height : layoutH;
    const vvTop = vv ? vv.offsetTop : 0;

    // Keyboard overlay height (0 on most desktops)
    const kb = vv ? Math.max(0, layoutH - (vvH + vvTop)) : 0;

    root.style.setProperty("--vvh", `${Math.round(vvH)}px`);
    root.style.setProperty("--kb", `${Math.round(kb)}px`);

    const ch = composer.getBoundingClientRect().height || 0;
    if (ch > 0) root.style.setProperty("--composer-h", `${Math.round(ch)}px`);
  };

  const schedule = () => {
    if (raf) return;
    raf = requestAnimationFrame(compute);
  };

  compute();

  // Window resize / orientation
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("orientationchange", schedule, { passive: true });

  // iOS: focusing inputs changes visual viewport
  document.addEventListener("focusin", schedule, true);
  document.addEventListener("focusout", schedule, true);

  // visualViewport gives the best signal on mobile browsers
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule, { passive: true });
    window.visualViewport.addEventListener("scroll", schedule, { passive: true });
  }

  // composer height changes (pending bar / textarea autosize)
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(schedule);
    ro.observe(composer);
  }
})();

/* =========================================================
   Persist sidebar config across refresh (keys, base_url, etc.)
   ========================================================= */

const __OS_PERSIST_STORAGE = window.sessionStorage; // <- 改成 localStorage 即可“关浏览器也还在”
const __OS_PERSIST_KEY = "openstoryline_user_config_v1";

function __osSafeParseJson(s, fallback) {
  try {
    const v = JSON.parse(s);
    return (v && typeof v === "object") ? v : fallback;
  } catch {
    return fallback;
  }
}

function __osLoadConfig() {
  return __osSafeParseJson(__OS_PERSIST_STORAGE.getItem(__OS_PERSIST_KEY), {});
}

function __osSaveConfig(cfg) {
  try {
    __OS_PERSIST_STORAGE.setItem(__OS_PERSIST_KEY, JSON.stringify(cfg || {}));
  } catch (e) {
    console.warn("[persist] save failed:", e);
  }
}

function __osGetByPath(obj, path) {
  if (!obj || !path) return undefined;
  const parts = String(path).split(".").filter(Boolean);
  let cur = obj;
  for (const p of parts) {
    if (!cur || typeof cur !== "object") return undefined;
    cur = cur[p];
  }
  return cur;
}

function __osSetByPath(obj, path, value) {
  const parts = String(path).split(".").filter(Boolean);
  if (!parts.length) return;
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
}

function __osHydratePersistedFields(root = document) {
  const cfg = __osLoadConfig();
  const nodes = root.querySelectorAll("[data-os-persist]");

  nodes.forEach((el) => {
    const key = el.getAttribute("data-os-persist");
    if (!key) return;

    const v = __osGetByPath(cfg, key);
    if (v == null) return;

    el.value = String(v);
  });

  return cfg;
}

function __osBindPersistedFields(root = document) {
  let cfg = __osLoadConfig();

  const nodes = root.querySelectorAll("[data-os-persist]");
  nodes.forEach((el) => {
    const key = el.getAttribute("data-os-persist");
    if (!key) return;

    if (el.__osPersistBound) return;
    el.__osPersistBound = true;

    const handler = () => {
      __osSetByPath(cfg, key, el.value);
      __osSaveConfig(cfg);
    };

    el.addEventListener("input", handler);
    el.addEventListener("change", handler);
  });

  return {
    getConfig: () => (cfg = __osLoadConfig()),
    clear: () => {
      __OS_PERSIST_STORAGE.removeItem(__OS_PERSIST_KEY);
      cfg = {};
    },
    saveNow: () => __osSaveConfig(cfg),
  };
}

function __osInitPersistSidebarConfig() {
  const cfg = __osLoadConfig();
  let migrated = false;
  const defaultUrls = {
    tts: { minimax: "https://api.minimax.chat", "302": "https://api.302.ai" },
    ai_transition: { dashscope: "https://dashscope.aliyuncs.com/api/v1", minimax: "https://api.minimaxi.com/v1" },
  };
  for (const [kind, urls] of Object.entries(defaultUrls)) {
    const service = cfg.sidebar?.[kind];
    const provider = service?.provider;
    if (!Object.hasOwn(urls, provider) || ["model", "base_url", "api_key"].some(key => Object.hasOwn(service, key))) {
      continue;
    }
    const previous = service[provider];
    if (!previous?.api_key) continue;

    service.model = previous.model_name || (kind === "tts" ? "speech-02-hd" : "");
    service.api_key = previous.api_key;
    let baseUrl = (previous.base_url || urls[provider]).trim().replace(/\/+$/, "");
    if (kind === "tts" && provider === "302" && !baseUrl.endsWith("/302/audio/speech")) {
      baseUrl += "/302/audio/speech";
    } else if (kind === "tts" && provider === "minimax" && !baseUrl.endsWith("/v1/t2a_v2")) {
      baseUrl = baseUrl.replace(/\/v1$/, "") + "/v1/t2a_v2";
    }
    service.base_url = baseUrl;
    migrated = true;
  }
  if (migrated) __osSaveConfig(cfg);
  __osHydratePersistedFields(document);
  window.OPENSTORYLINE_PERSIST = __osBindPersistedFields(document); // 可选：调试用
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", __osInitPersistSidebarConfig);
} else {
  __osInitPersistSidebarConfig();
}
