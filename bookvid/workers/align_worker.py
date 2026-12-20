"""Forced alignment worker — runs in .venv-align (stable-ts + OpenAI Whisper, MIT-licensed).

    .venv-align/bin/python -m bookvid.workers.align_worker jobs.json out.json

jobs.json: [{"id": "...", "wav": "/abs/clip.wav", "text": "known narration"}]
out.json:  {"<id>": {"words": [{"text","start","end"}], "method": "aligned"|"proportional", "score": float}}

We already KNOW the text (it is our script), so instead of transcribing we only align it
to the audio (stable-ts `model.align`). Words that can't be timed are interpolated; if a whole
clip aligns poorly we fall back to letter-weighted proportional timing so the pipeline never
blocks on one beat.
"""

from __future__ import annotations

import json
import os
import re
import sys
import wave

WHISPER_MODEL = os.environ.get("BOOKVID_ALIGN_MODEL", "small")
MIN_MEAN_PROB = 0.2


_JA_CHUNK = re.compile(r"[一-龯々〆ヵヶ]+[ぁ-ゖ]*|[ァ-ヺー]+[ぁ-ゖ]*|[ぁ-ゖー]+|[A-Za-z0-9]+|\S")


def tokenize(text: str, language: str) -> list[str]:
    """Script tokens to time: words for spaced languages; for Japanese (no spaces) short chunks — a kanji/katakana run with
    its trailing kana — with punctuation glued to the chunk before it."""
    if language != "ja":
        return text.split()
    out: list[str] = []
    for c in _JA_CHUNK.findall(text):
        if out and not c.isalnum() and len(c) == 1:
            out[-1] += c
        else:
            out.append(c)
    return out


def proportional(tokens: list[str], dur: float) -> list[dict]:
    weights = [max(1, len(t.strip(".,!?;:…\"'()"))) + 1 for t in tokens]
    total = sum(weights)
    out, t = [], 0.0
    for tok, k in zip(tokens, weights):
        d = dur * k / total
        out.append({"text": tok, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
    return out


def map_to_tokens(aligned: list[tuple[str, float, float]], tokens: list[str], dur: float) -> list[dict] | None:
    """stable-ts may split/merge tokens differently; rebuild per-script-token spans by character offsets."""
    norm = lambda s: "".join(ch for ch in s.lower() if ch.isalnum())  # noqa: E731
    # Character timeline from aligned words.
    chars: list[tuple[float, float]] = []
    for text, s, e in aligned:
        n = len(norm(text))
        for i in range(n):
            chars.append((s + (e - s) * i / max(n, 1), s + (e - s) * (i + 1) / max(n, 1)))
    need = sum(len(norm(t)) for t in tokens)
    if need == 0 or abs(len(chars) - need) > max(3, need * 0.1):
        return None  # text diverged (e.g. digits expanded) — caller falls back
    scale = len(chars) / need
    out, pos, prev = [], 0.0, 0.0
    for tok in tokens:
        n = len(norm(tok)) * scale
        a = min(int(pos), len(chars) - 1)
        b = min(max(a, int(pos + n) - 1), len(chars) - 1)
        s = max(prev, chars[a][0]) if n > 0 else prev
        e = max(s + 0.04, chars[b][1]) if n > 0 else s + 0.04
        out.append({"text": tok, "start": round(s, 3), "end": round(min(e, dur), 3)})
        prev = e
        pos += n
    return out


def main(jobs_path: str, out_path: str) -> int:
    import stable_whisper

    jobs = json.loads(open(jobs_path, encoding="utf-8").read())
    model = stable_whisper.load_model(WHISPER_MODEL, device="cpu")
    results: dict[str, dict] = {}
    for job in jobs:
        with wave.open(job["wav"], "rb") as w:
            dur = w.getnframes() / w.getframerate()
        tokens = tokenize(job["text"], job.get("language", "vi"))
        try:
            r = model.align(job["wav"], job["text"], language=job.get("language", "vi"), verbose=None)
            words = r.all_words()
            probs = [w.probability for w in words if w.probability is not None]
            mean = sum(probs) / len(probs) if probs else 0.0
            if mean < MIN_MEAN_PROB:
                raise ValueError(f"low confidence {mean:.2f}")
            mapped = map_to_tokens([(w.word, w.start, w.end) for w in words], tokens, dur)
            if mapped is None:
                raise ValueError("aligned text diverged from script")
            results[job["id"]] = {"words": mapped, "method": "aligned", "score": round(mean, 3)}
        except Exception as e:  # never block the pipeline on one clip
            print(f"[align] {job['id']}: {e} → proportional fallback", file=sys.stderr)
            results[job["id"]] = {"words": proportional(tokens, dur), "method": "proportional", "score": 0.0}
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=1)
    ok = sum(1 for r in results.values() if r["method"] == "aligned")
    print(f"[align] {ok}/{len(results)} clips force-aligned", file=sys.stderr)
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1], sys.argv[2]))
