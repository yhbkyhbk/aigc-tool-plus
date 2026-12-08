import os
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import AsyncMock, patch
import uuid

from fastapi.testclient import TestClient
from mcp.types import CreateMessageRequestParams, ErrorData

import agent_fastapi
from open_storyline.config import load_settings
from open_storyline.mcp.sampling_handler import make_sampling_callback
from open_storyline.nodes.core_nodes.generate_voiceover import GenerateVoiceoverNode
from open_storyline.nodes.core_nodes.plan_timeline_pro import TimeLine
from open_storyline.nodes.core_nodes.speech_rough_cut import SpeechRoughCutNode
from open_storyline.storage.session_manager import SESSION_STATE_FILENAME, SessionLifecycleManager
from open_storyline.utils.ffmpeg_utils import VideoSegment
from open_storyline.utils.parse_json import parse_json_list


class ProjectApiTest(unittest.TestCase):
    def setUp(self):
        temp = self.enterContext(TemporaryDirectory())
        self.root = Path(temp)
        cfg = load_settings(Path(agent_fastapi.ROOT_DIR) / "config.toml")
        cfg.project.outputs_dir = self.root / "outputs"
        cfg.project.media_dir = cfg.project.outputs_dir / "media"
        cfg.local_mcp_server.server_cache_dir = str(self.root / "cache")
        self.cfg = cfg
        self.enterContext(patch.object(agent_fastapi, "load_settings", return_value=cfg))
        self.enterContext(patch.object(agent_fastapi, "UPLOAD_RESUMABLE_CHUNK_BYTES", 4))
        self.client = self.enterContext(TestClient(agent_fastapi.app))
        self.session = self.client.post("/api/sessions").json()["session_id"]

    def test_resumable_upload_can_finish_after_a_premature_completion(self):
        url = f"/api/sessions/{self.session}/media"
        bad_size = self.client.post(f"{url}/init", json={"filename": "tone.wav", "size": "bad"})
        self.assertEqual(bad_size.status_code, 400)
        init = self.client.post(f"{url}/init", json={"filename": "tone.wav", "size": 6})
        self.assertEqual(init.status_code, 200, init.text)
        upload = f"{url}/{init.json()['upload_id']}"
        self.assertEqual(self.client.post(f"{upload}/complete").status_code, 400)

        def add_chunk(index, data):
            result = self.client.post(
                f"{upload}/chunk", data={"index": index}, files={"chunk": ("part", data)},
            )
            self.assertEqual(result.status_code, 200, result.text)

        add_chunk(0, b"RIFF")
        add_chunk(0, b"bad")
        add_chunk(1, b"ok")
        result = self.client.post(f"{upload}/complete")
        self.assertEqual(result.status_code, 200, result.text)
        media = result.json()["media"]
        self.assertEqual(self.client.get(media["file_url"]).content, b"RIFFok")
        snapshot = self.client.get(f"/api/sessions/{self.session}").json()
        self.assertEqual(snapshot["project_media"], [media])

    def test_project_export_is_accessible_and_deletion_removes_it(self):
        project = f"/api/sessions/{self.session}"
        export = self.cfg.project.outputs_dir / self.session / "clip.mp4"
        export.write_bytes(b"test export")
        self.assertEqual(self.client.get(f"{project}/preview", params={"path": str(export)}).status_code, 200)
        self.assertEqual(self.client.delete(project).status_code, 204)
        self.assertFalse(export.exists())
        self.assertEqual(self.client.get(project).status_code, 404)


class LifecycleTest(unittest.TestCase):
    def test_cleanup_preserves_saved_project_and_its_cache(self):
        with TemporaryDirectory() as temp:
            root = Path(temp)
            manager = SessionLifecycleManager(root / "outputs", root / "cache", enable_cleanup=True)
            project, scratch = uuid.uuid4().hex, uuid.uuid4().hex
            for base in (manager.artifacts_root, manager.cache_root):
                for session in (project, scratch):
                    (base / session).mkdir()
            state = manager.artifacts_root / project / SESSION_STATE_FILENAME
            state.write_text("{}", encoding="utf-8")
            for base in (manager.artifacts_root, manager.cache_root):
                for session in (project, scratch):
                    os.utime(base / session, (1, 1))

            manager.cleanup_expired_sessions()

            self.assertTrue(state.is_file())
            self.assertTrue((manager.cache_root / project).is_dir())
            self.assertFalse((manager.artifacts_root / scratch).exists())
            self.assertFalse((manager.cache_root / scratch).exists())


class DashScopeVoiceoverTest(unittest.TestCase):
    model = "qwen-audio-3.1-tts-flash"
    shared_url = "https://dashscope.aliyuncs.com/compatible-mode/v1"

    def setUp(self):
        cfg = load_settings(Path(agent_fastapi.ROOT_DIR) / "config.toml")
        cfg.llm.base_url = self.shared_url
        cfg.llm.api_key_env = "DASHSCOPE_API_KEY"
        self.node = GenerateVoiceoverNode(cfg)

    def test_each_qwen_voice_model_uses_its_own_endpoint(self):
        _, audio_url = self.node._resolve_speech_url(self.shared_url, self.model)
        _, qwen3_url = self.node._resolve_speech_url(self.shared_url, "qwen3-tts-flash")
        self.assertTrue(audio_url.endswith("/services/audio/tts/SpeechSynthesizer"))
        self.assertTrue(qwen3_url.endswith("/multimodal-generation/generation"))

    def test_rejected_key_retries_on_same_official_host(self):
        _, endpoint = self.node._resolve_speech_url(self.shared_url, self.model)
        secrets = {"base_url": endpoint, "api_key": "original-test-key"}
        response = SimpleNamespace(status_code=200, json=lambda: {
            "output": {"audio": {"url": "http://test.oss-cn-beijing.aliyuncs.com/test.wav"}},
        })
        wav = b"RIFF\x00\x00\x00\x00WAVE"
        with TemporaryDirectory() as temp, patch.dict(os.environ, {"DASHSCOPE_API_KEY": "local-test-key"}), patch(
            "open_storyline.nodes.core_nodes.generate_voiceover.requests.post",
            side_effect=[SimpleNamespace(status_code=401), response],
        ) as post, patch(
            "open_storyline.nodes.core_nodes.generate_voiceover.requests.get",
            return_value=SimpleNamespace(status_code=200, content=wav),
        ) as get:
            path = Path(temp) / "voice.wav"
            used_local = self.node._tts_dashscope_sync(
                text="Hello", wav_path=path, secrets=secrets, tts_params={"model": self.model}, provider_cfg={},
            )
            self.assertTrue(used_local)
            self.assertEqual(path.read_bytes(), wav)
            self.assertEqual(post.call_args.kwargs["json"]["input"]["voice"], "longanhuan_v3.1")
            self.assertEqual(post.call_args.kwargs["headers"], {"Authorization": "Bearer local-test-key"})
            self.assertEqual(get.call_args.args[0], "https://test.oss-cn-beijing.aliyuncs.com/test.wav")
            self.assertNotIn("headers", get.call_args.kwargs)

    def test_local_key_stays_in_its_configured_region(self):
        _, endpoint = self.node._resolve_speech_url("https://dashscope-intl.aliyuncs.com", self.model)
        with patch.dict(os.environ, {"DASHSCOPE_API_KEY": "local-test-key"}), patch(
            "open_storyline.nodes.core_nodes.generate_voiceover.requests.post", return_value=SimpleNamespace(status_code=401),
        ) as post:
            with self.assertRaisesRegex(RuntimeError, "HTTP 401"):
                self.node._tts_dashscope_sync(
                    text="Hello", wav_path=Path("unused.wav"), secrets={"base_url": endpoint, "api_key": "other-key"},
                    tts_params={"model": self.model}, provider_cfg={},
                )
        post.assert_called_once()


class EditingTest(unittest.IsolatedAsyncioTestCase):
    def test_clip_list_handles_wrapped_output_and_trailing_commas(self):
        self.assertEqual(parse_json_list('Selection: ["clip_0001",] done.'), ["clip_0001"])

    async def test_sampling_setup_failure_returns_error(self):
        callback = make_sampling_callback(llm=None, vlm=None)
        result = await callback(None, CreateMessageRequestParams(messages=[], maxTokens=20))
        self.assertIsInstance(result, ErrorData)

    def test_tts_captions_in_clip_mode_end_at_group_boundary(self):
        cfg = SimpleNamespace(
            text_duration_mode="with_clip", text_tts_offset_mode="min", min_text_tts_offset=0,
            max_text_tts_offset=0,
        )
        _, durations, starts, _ = TimeLine().edit_text_timeline(
            cfg, None, [1000, 1500], texts=[["first"], ["second"]],
            tts_res=[{"start_timestamp": 100, "duration": 500}, {"start_timestamp": 1100, "duration": 1000}],
            tts_indices_map={0: 1, 1: 1},
        )
        self.assertEqual(starts, [[100], [1100]])
        self.assertEqual(durations, [[900], [1400]])

    async def test_short_intentional_cut_and_multiple_sources_keep_distinct_timing(self):
        cfg = load_settings(Path(agent_fastapi.ROOT_DIR) / "config.toml")
        excerpts = '{"res":[{"text":"first","start":100,"end":400},{"text":"second","start":500,"end":900}]}'
        llm = SimpleNamespace(complete=AsyncMock(side_effect=[excerpts, RuntimeError("unavailable")]))
        summary = SimpleNamespace(info_for_user=lambda *args, **kwargs: None, add_warning=lambda *args: None)
        state = SimpleNamespace(llm=llm, lang="en", session_id="project", artifact_id="rough", node_summary=summary)
        inputs = {"asr": {"asr_infos": [
            {"clip_id": "a", "path": "a.mp4", "asr_sentence_info": [{"text": "first and second", "start": 100, "end": 900}]},
            {"clip_id": "b", "path": "b.mp4", "asr_sentence_info": [{"text": "third", "start": 100, "end": 500}]},
        ]}}

        def fake_cut(video_path, start, end, output_path, ffmpeg_executable):
            return VideoSegment(path=output_path, start_seconds=start, end_seconds=end)

        with TemporaryDirectory() as temp, patch(
            "open_storyline.nodes.core_nodes.speech_rough_cut.cut_video_segment_with_ffmpeg", side_effect=fake_cut,
        ):
            node = SpeechRoughCutNode(cfg)
            node.server_cache_dir = Path(temp)
            result = await node.process(state, inputs)

        clips = result["clips"]
        self.assertEqual(len({clip["clip_id"] for clip in clips}), 3)
        self.assertEqual(len({clip["path"] for clip in clips}), 3)
        self.assertEqual(result["rough_cut_jsons"][1], [{"text": "third", "start": 700, "end": 1100}])
