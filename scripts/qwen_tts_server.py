"""Serve a local Qwen3-TTS CustomVoice model at an OpenAI-style /v1/audio/speech endpoint.

Run it with the Python environment that has the `qwen_tts` package installed, e.g.:

    python scripts/qwen_tts_server.py --model <path to Qwen3-TTS-12Hz-0.6B-CustomVoice snapshot>

Then in the editor, open Settings > Models & Services > TTS and enter:
    Model name: qwen3-tts
    API URL:    http://127.0.0.1:7867/v1
    API key:    any non-empty text, e.g. local (unless --api-key is set)

Each request picks Chinese or English from the text: any CJK character means Chinese.
The OpenAI `voice` field is used only when it names a Qwen3-TTS speaker (e.g. "ryan");
otherwise the speaker configured for the detected language is used.
Pauses longer than --max-pause seconds (default 0.35) are shortened, and leading/trailing
silence is trimmed, so the narration length follows the text; use --max-pause 0 to keep them.
"""

from __future__ import annotations

import argparse
import io
import re
import threading

import numpy as np

import soundfile as sf
import torch
import uvicorn
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field
from qwen_tts import Qwen3TTSModel

_CJK = re.compile(r"[㐀-鿿豈-﫿]")
_DTYPES = {"bfloat16": torch.bfloat16, "float16": torch.float16, "float32": torch.float32}


class SpeechRequest(BaseModel):
    input: str = Field(min_length=1, max_length=4000)
    model: str = "qwen3-tts"
    voice: str = ""
    response_format: str = "wav"
    language: str | None = None
    instructions: str | None = None


def detect_language(text: str) -> str:
    return "Chinese" if _CJK.search(text) else "English"


def compress_silence(
    audio: np.ndarray, sample_rate: int, *, max_pause: float, edge: float = 0.05,
    frame: float = 0.02, threshold_db: float = -40.0,
) -> np.ndarray:
    """Shorten silent runs longer than max_pause seconds and trim leading/trailing silence to edge."""
    audio = np.asarray(audio, dtype=np.float32)
    if max_pause <= 0 or audio.ndim != 1 or audio.size == 0:
        return audio
    hop = max(1, int(sample_rate * frame))
    n_frames = audio.size // hop
    if n_frames == 0:
        return audio
    rms = np.sqrt(np.mean(audio[: n_frames * hop].reshape(n_frames, hop) ** 2, axis=1))
    peak = float(rms.max())
    if peak <= 0:
        return audio
    voiced = rms > peak * (10 ** (threshold_db / 20))
    if not voiced.any():
        return audio
    keep_pause, keep_edge = int(max_pause * sample_rate), int(edge * sample_rate)
    pieces: list[np.ndarray] = []
    i = 0
    while i < n_frames:
        j = i
        while j < n_frames and voiced[j] == voiced[i]:
            j += 1
        start, end = i * hop, (j * hop if j < n_frames else audio.size)
        chunk = audio[start:end]
        if not voiced[i]:
            limit = keep_edge if i == 0 or j == n_frames else keep_pause
            if chunk.size > limit:
                half = limit // 2
                # Keep the edges of the gap next to speech, so word onsets and tails stay intact.
                if i == 0:
                    chunk = chunk[chunk.size - limit:]
                elif j == n_frames:
                    chunk = chunk[:limit]
                else:
                    chunk = np.concatenate([chunk[:half], chunk[chunk.size - (limit - half):]])
        pieces.append(chunk)
        i = j
    return np.concatenate(pieces)


def create_app(
    tts: Qwen3TTSModel, *, speakers: dict[str, str], api_key: str | None, max_pause: float = 0.35,
) -> FastAPI:
    app = FastAPI(title="Qwen3-TTS speech API")
    supported = {s.lower() for s in (tts.model.get_supported_speakers() or [])}
    lock = threading.Lock()  # one generation at a time on the GPU

    @app.get("/health")
    def health():
        return {"status": "ok"}

    @app.get("/v1/models")
    def models():
        return {"object": "list", "data": [{"id": "qwen3-tts", "object": "model"}]}

    # A sync handler runs in FastAPI's thread pool, so generation doesn't block the event loop.
    @app.post("/v1/audio/speech")
    def speech(request: SpeechRequest, authorization: str | None = Header(default=None)):
        if api_key and authorization != f"Bearer {api_key}":
            raise HTTPException(status_code=401, detail="Invalid API key.")
        if request.response_format != "wav":
            raise HTTPException(status_code=400, detail="Only response_format=wav is supported.")
        text = request.input.strip()
        if not text:
            raise HTTPException(status_code=400, detail="Input text is empty.")

        language = request.language or detect_language(text)
        voice = request.voice.strip().lower()
        speaker = voice if voice in supported else speakers.get(language, speakers["English"])
        try:
            with lock:
                wavs, sample_rate = tts.generate_custom_voice(
                    text=text, language=language, speaker=speaker, instruct=request.instructions or None,
                )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        audio = compress_silence(wavs[0], sample_rate, max_pause=max_pause)
        buffer = io.BytesIO()
        sf.write(buffer, audio, sample_rate, format="WAV", subtype="PCM_16")
        return Response(content=buffer.getvalue(), media_type="audio/wav")

    return app


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--model", required=True, help="Path to the Qwen3-TTS CustomVoice checkpoint.")
    parser.add_argument("--device", default="cuda:0")
    parser.add_argument("--dtype", default="bfloat16", choices=sorted(_DTYPES))
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=7867)
    parser.add_argument("--chinese-speaker", default="vivian")
    parser.add_argument("--english-speaker", default="ryan")
    parser.add_argument("--max-pause", type=float, default=0.35,
                        help="Longest pause kept inside the narration, in seconds. 0 keeps pauses as generated.")
    parser.add_argument("--api-key", default=None, help="Require this bearer token. Default: accept any.")
    args = parser.parse_args()

    tts = Qwen3TTSModel.from_pretrained(args.model, device_map=args.device, dtype=_DTYPES[args.dtype])
    speakers = {"Chinese": args.chinese_speaker.lower(), "English": args.english_speaker.lower()}
    supported = {s.lower() for s in (tts.model.get_supported_speakers() or [])}
    unknown = [s for s in speakers.values() if supported and s not in supported]
    if unknown:
        parser.error(f"Unknown speaker(s) {unknown}. Supported: {sorted(supported)}")

    app = create_app(tts, speakers=speakers, api_key=args.api_key, max_pause=args.max_pause)
    print(f"Qwen3-TTS speech API: http://{args.host}:{args.port}/v1/audio/speech", flush=True)
    uvicorn.run(app, host=args.host, port=args.port, log_level="info")


if __name__ == "__main__":
    main()
