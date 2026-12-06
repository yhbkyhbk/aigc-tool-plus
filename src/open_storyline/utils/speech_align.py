"""Time subtitle units to a narration recording using its pauses.

Subtitle units are split at punctuation, and TTS voices pause at punctuation, so the pauses in the
audio mark where one unit ends and the next begins. Text length gives the expected position of each
boundary; each boundary snaps to the closest pause, keeping the order. A boundary with no pause
nearby keeps its text-length position, so the result is never worse than plain length weighting.
"""

from __future__ import annotations

import re
from pathlib import Path

import numpy as np

_CJK_RE = re.compile(r"[㐀-鿿豈-﫿]")
_WORD_RE = re.compile(r"[A-Za-z0-9]+(?:['’.%-][A-Za-z0-9]+)*%?")


def unit_weight(text: str) -> float:
    """Rough speaking length of a unit: one per CJK character, ~3 per Latin word, at least 1."""
    cjk = len(_CJK_RE.findall(text or ""))
    words = len(_WORD_RE.findall(_CJK_RE.sub(" ", text or "")))
    return max(1.0, cjk + 3.0 * words)


def find_pauses(
    audio: np.ndarray,
    sample_rate: int,
    *,
    frame: float = 0.02,
    threshold_db: float = -35.0,
    min_pause: float = 0.12,
) -> tuple[tuple[float, float], list[tuple[float, float]]]:
    """Return (speech_span, pauses) in seconds; pauses are silent runs inside the speech span."""
    audio = np.asarray(audio, dtype=np.float32)
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    hop = max(1, int(sample_rate * frame))
    n_frames = audio.size // hop
    total = audio.size / sample_rate if sample_rate else 0.0
    if n_frames == 0:
        return (0.0, total), []
    rms = np.sqrt(np.mean(audio[: n_frames * hop].reshape(n_frames, hop) ** 2, axis=1))
    peak = float(rms.max())
    if peak <= 0:
        return (0.0, total), []
    voiced = rms > peak * (10 ** (threshold_db / 20))
    idx = np.flatnonzero(voiced)
    if idx.size == 0:
        return (0.0, total), []
    first, last = int(idx[0]), int(idx[-1])
    span = (first * frame, (last + 1) * frame)

    pauses: list[tuple[float, float]] = []
    i = first
    while i <= last:
        if voiced[i]:
            i += 1
            continue
        j = i
        while j <= last and not voiced[j]:
            j += 1
        if (j - i) * frame >= min_pause:
            pauses.append((i * frame, j * frame))
        i = j
    return span, pauses


def snap_boundaries(expected: list[float], candidates: list[float], tolerance: float) -> list[float]:
    """Match each expected boundary to at most one candidate, in order, minimising total distance.

    A boundary left unmatched costs `tolerance` and keeps its expected position.
    """
    n, m = len(expected), len(candidates)
    if n == 0:
        return []
    inf = float("inf")
    # cost[i][j]: best cost placing the first i boundaries using only the first j candidates.
    cost = [[inf] * (m + 1) for _ in range(n + 1)]
    choice = [[None] * (m + 1) for _ in range(n + 1)]
    for j in range(m + 1):
        cost[0][j] = 0.0
    for i in range(1, n + 1):
        for j in range(m + 1):
            # boundary i-1 unmatched
            best, pick = cost[i - 1][j] + tolerance, ("skip", j)
            if j > 0:
                # candidate j-1 unused
                if cost[i][j - 1] < best:
                    best, pick = cost[i][j - 1], ("unused", j - 1)
                distance = abs(candidates[j - 1] - expected[i - 1])
                if distance < tolerance and cost[i - 1][j - 1] + distance < best:
                    best, pick = cost[i - 1][j - 1] + distance, ("match", j - 1)
            cost[i][j], choice[i][j] = best, pick

    result = list(expected)
    i, j = n, m
    while i > 0:
        kind, prev_j = choice[i][j]
        if kind == "match":
            result[i - 1] = candidates[prev_j]
            i, j = i - 1, prev_j
        elif kind == "skip":
            i -= 1
        else:
            j = prev_j
    return result


def align_units(audio: np.ndarray, sample_rate: int, texts: list[str]) -> list[list[int]] | None:
    """Return [[start_ms, end_ms], ...] per text, relative to the start of the audio."""
    if not texts or sample_rate <= 0:
        return None
    (start, end), pauses = find_pauses(audio, sample_rate)
    if end <= start:
        return None
    weights = [unit_weight(t) for t in texts]
    total = sum(weights)
    expected, acc = [], 0.0
    for w in weights[:-1]:
        acc += w
        expected.append(start + (end - start) * acc / total)

    candidates = [(a + b) / 2 for a, b in pauses]
    average_unit = (end - start) / len(texts)
    boundaries = snap_boundaries(expected, candidates, tolerance=max(0.4, 0.6 * average_unit))

    edges = [start] + boundaries + [end]
    timings = []
    for a, b in zip(edges, edges[1:]):
        b = max(b, a + 0.05)
        timings.append([int(round(a * 1000)), int(round(b * 1000))])
    return timings


def align_units_to_wav(wav_path: str | Path, texts: list[str]) -> list[list[int]] | None:
    import soundfile as sf

    audio, sample_rate = sf.read(str(wav_path), dtype="float32", always_2d=False)
    return align_units(audio, sample_rate, texts)
