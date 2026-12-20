"""Assemble Remotion props from script.json + timeline.json + alignment (stdlib only)."""

from __future__ import annotations

import re
import unicodedata

from .schema import Script

PUNCT_END = re.compile(r"[.!?…]$")
PUNCT_SOFT = re.compile(r"[,;:]$")


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFC", s.lower())
    return re.sub(r"[^\w\s]", "", s).strip()


def find_anchor_time(words: list[dict], anchor: str, fallback: float) -> float:
    """Start time of the first occurrence of `anchor` (multi-word, punctuation-insensitive)."""
    target = _norm(anchor).split()
    toks = [_norm(w["text"]) for w in words]
    for i in range(len(toks) - len(target) + 1):
        if toks[i : i + len(target)] == target:
            return words[i]["start"]
    return fallback


def paginate(words: list[dict], max_words: int = 4, max_chars: int = 22) -> list[dict]:
    """TikTok-style caption pages: few words, break early on punctuation."""
    pages: list[dict] = []
    cur: list[dict] = []

    def flush() -> None:
        if cur:
            pages.append({"start": cur[0]["start"], "end": cur[-1]["end"], "words": list(cur)})
            cur.clear()

    for w in words:
        chars = sum(len(x["text"]) + 1 for x in cur) + len(w["text"])
        if cur and (len(cur) >= max_words or chars > max_chars):
            flush()
        cur.append(w)
        if PUNCT_END.search(w["text"]) or (PUNCT_SOFT.search(w["text"]) and len(cur) >= 2):
            flush()
    flush()
    # Hold each page until the next one starts (max +0.6 s) to avoid caption flicker.
    for a, b in zip(pages, pages[1:]):
        a["end"] = round(min(b["start"], a["end"] + 0.6), 3)
    return pages


def build_props(
    script: Script, timeline: dict, alignment: dict, *, images: dict[str, str], music: str | None, channel: str | None
) -> dict:
    by_id = {b["id"]: b for b in timeline["beats"]}
    sec_by_id = {s["id"]: s for s in timeline["sections"]}
    beats, captions = [], []
    for section, beat in script.beats():
        t = by_id[beat.id]
        offset = t["start"]
        words = [
            {"text": w["text"], "start": round(offset + w["start"], 3), "end": round(offset + w["end"], 3)}
            for w in alignment[beat.id]["words"]
        ]
        labels = [
            {
                "text": lab.text,
                "slot": lab.slot,
                # Pop slightly before the word so the eye arrives as the ear does.
                "at": round(max(offset, find_anchor_time(words, lab.anchor, offset + 0.4) - 0.15), 3),
            }
            for lab in beat.labels
        ]
        beats.append({
            "id": beat.id,
            "image": images.get(beat.id, f"images/{beat.id}.png"),
            "start": round(offset if beats else 0.0, 3),  # first image is visible from frame 0
            "end": round(t["visual_end"], 3),
            "camera": beat.camera,
            "labels": labels,
        })  # fmt: skip
        captions += paginate(words)

    sections = [
        {
            "id": s.id,
            "title": s.title,
            "subtitle": s.subtitle,
            "start": round(sec_by_id[s.id]["visual_start"], 3),
            "end": round(sec_by_id[s.id]["visual_end"], 3),
        }
        for s in script.sections
    ]
    return {
        "meta": {
            "title": script.video_title,
            "book": script.book_title,
            "author": script.book_author,
            "fps": 30,
            "duration": timeline["duration"],
            **({"channel": channel} if channel else {}),
        },
        "audio": "audio/voice.wav",
        "music": music,
        "sections": sections,
        "beats": beats,
        "captions": captions,
    }
