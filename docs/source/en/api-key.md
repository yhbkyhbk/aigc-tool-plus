# Models and services

Open **模型与服务** (Models and services) in the web app. Use your provider's model name, endpoint, and API key. Check the provider console for the exact model ID, account permissions, region, and pricing.

| Setting | What it does | Configuration |
| --- | --- | --- |
| LLM | Interprets editing requests, calls editing tools, and writes copy | Use an OpenAI-compatible Chat Completions model with tool-calling support. Enter the provider's API base URL. |
| VLM | Analyzes images and sampled video frames | Use an OpenAI-compatible Chat Completions model that accepts image input. If one model satisfies both sets of requirements, you can enter the same configuration for both. |
| TTS voiceover | Synthesizes narration when requested | Enter an available speech model name, speech endpoint, and key. The application supports MiniMax, 302.AI, and compatible speech endpoints. |
| AI transitions | Generates a transition video between clips on request | Enter a supported model name, endpoint, and API key. The application supports Alibaba Cloud Wan and MiniMax Hailuo request formats. |
| Pexels search | Searches for online images and videos | Enter a [Pexels API](https://www.pexels.com/api/) key. You can leave it blank when editing only local media. |

## Server defaults

You can set defaults in `[llm]` and `[vlm]` in `config.toml`. Each section has `model`, `base_url`, `api_key`, and optional `api_key_env` fields. To keep the actual key out of the file, put the environment variable name in `api_key_env` and supply its value to the web service process. The environment key is a fallback when the model and endpoint match the configured defaults.

Optional service defaults are under `[search_media]`, `[generate_voiceover]`, and `[generate_ai_transition]`. Restart the relevant service after editing the configuration. Keep real API keys out of commits.

## HTTP 401

Check whether the error came from the LLM or VLM. Verify the key, base URL, region, and model permissions for that entry. If your provider has multiple workspaces, check which workspace issued the key. Verify both entries individually even when they use the same provider.
