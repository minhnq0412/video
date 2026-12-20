"""Wardrobe + cover looks shared by the clip, story (all market tracks) and fact pipelines.

Each video gets its own outfit for the recurring character (the clips hero, the story narrator: face and hair stay, the
clothes and glasses change), its own thumbnail layout and accent colour. Picks avoid what the most recent videos of the
same collection used and are remembered in <collection>/_looks.json, so re-running a video keeps its look.
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

# (name, main, under, trim): colour schemes that read well at Shorts size on a busy background
PALETTES = [
    ("tomato", "#E8553D", "#F5F1E8", "#2B3550"), ("cobalt", "#3567C9", "#F2F4F8", "#F2C94C"), ("forest", "#3E8A5C", "#F4F1E6", "#E8C36A"),
    ("mustard", "#E2B23C", "#2E2A26", "#7A4E2D"), ("plum", "#7B4B94", "#F3ECF6", "#F2C94C"), ("teal", "#1F9A9A", "#EAF7F5", "#F07A5C"),
    ("coral", "#F07A6A", "#FFF5EE", "#3A4A6B"), ("navy", "#24345E", "#F0F2F6", "#E8553D"), ("olive", "#7E8B3A", "#F3F0E0", "#4A3A28"),
    ("sky", "#6EB6E8", "#FFFFFF", "#24345E"), ("rose", "#E57AA0", "#FFF0F5", "#5A3A5E"), ("charcoal", "#3A3D44", "#E9E9EC", "#F2C94C"),
    ("orange", "#F28C28", "#FFF6EA", "#2E3A52"), ("mint", "#7FD1AE", "#F5FFFA", "#2F5D50"), ("burgundy", "#8E2B3A", "#F6EDEE", "#E7C46A"),
    ("sand", "#D9B98C", "#FBF6EC", "#6B4A2A"), ("lilac", "#B39DDB", "#F7F3FD", "#4A3A78"), ("lime", "#A6CE39", "#FAFDF0", "#2E3A26"),
    ("brick", "#B5533C", "#F7EFE9", "#2E2A26"), ("denim", "#4F6D8F", "#EEF2F6", "#D9B98C"), ("cream", "#F2E8D5", "#7A4E2D", "#B5533C"),
    ("black", "#26262B", "#F2F2F2", "#E0231C"), ("white", "#F7F7F5", "#3567C9", "#3567C9"), ("grape", "#5B3F8C", "#EDE7F6", "#7FD1AE"),
    ("salmon", "#F4A582", "#FFF7F2", "#5A4032"), ("pine", "#2F5D50", "#EAF2EE", "#F28C28"), ("sunflower", "#F6CF3F", "#3A3D44", "#3A3D44"),
    ("steel", "#7C8FA6", "#F2F5F8", "#24345E"), ("berry", "#B23A6E", "#FCEFF5", "#F6CF3F"), ("khaki", "#B8A06A", "#F6F1E2", "#3E4A2E"),
    ("aqua", "#3FC1C9", "#F0FBFC", "#364F6B"), ("cocoa", "#6B4A3A", "#F4ECE6", "#E8C36A"),
]
# modern tops only: the hero is "you", today
TOPS = ["tee_jacket", "tshirt", "polo", "shirt", "tank", "hoodie", "suit", "overalls", "sweater", "ao_so_mi_hoa",
        "ao_the_thao", "ao_the_duc", "ao_gile", "short_shirt"]
BOTTOM_COLOURS = ["#2B3550", "#3A3D44", "#4F6D8F", "#6B4A3A", "#26262B", "#7E8B3A", "#B8A06A", "#E9E4DA", "#5A6B8C"]

# clip covers: 7 own looks + 5 shared with the story thumbnails (studio/src/story/ThumbMore.tsx), each a different visual language
# clip covers: 19 looks; the last 8 are never reused (CoverMore.tsx holds the 7 clip-only ones, user 2026-12-10)
COVER_LAYOUTS = ["hero", "split", "bigface", "versus", "warning", "number", "poster", "comic", "callout", "cinema", "peek", "newspaper",
                 "xray", "quiz", "neon", "label", "notebook", "chat", "retro"]
ACCENTS = ["#FFE14D", "#3FE0C8", "#FF6B5A", "#7CF07A", "#FF9F1C", "#5AB8FF", "#FF5CA8", "#C9F24D", "#FFD23F", "#B28DFF"]


def _lum(hex_: str) -> float:
    r, g, b = (int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def _h(*parts: object) -> int:
    return int(hashlib.sha1("|".join(map(str, parts)).encode()).hexdigest(), 16)


# the narrator (Host.tsx) draws these tops distinctly
HOST_TOPS = ["tee_jacket", "suit", "polo", "shirt", "ao_so_mi_hoa", "hoodie", "tshirt", "sweater"]


def looks(tops: list[str] | None = None) -> list[dict]:
    """Every outfit: each top in each palette, with a matching bottom and shoes (≈450 modern looks)."""
    out = []
    for top in tops or TOPS:
        for name, main, under, trim in PALETTES:
            h = _h(top, name)
            sporty = top in ("ao_the_thao", "ao_the_duc", "tank")
            summer = top in ("ao_so_mi_hoa", "short_shirt", "tshirt", "tank")
            if top == "overalls":
                bottom = {"kind": "pants", "color": main}
            elif sporty:
                bottom = {"kind": ["shorts", "shorts_striped"][h % 2], "color": trim if _lum(trim) < 0.6 else "#2B3550"}
            elif summer and h % 3 == 0:
                bottom = {"kind": ["shorts", "quan_xa_lon", "rolled"][(h // 3) % 3], "color": BOTTOM_COLOURS[h % len(BOTTOM_COLOURS)]}
            else:
                # a light top over dark trousers, a dark top over lighter ones
                pool = [c for c in BOTTOM_COLOURS if abs(_lum(c) - _lum(main)) > 0.25] or BOTTOM_COLOURS
                bottom = {"kind": "pants", "color": pool[h % len(pool)]}
            feet = "sandals" if bottom["kind"] in ("shorts", "quan_xa_lon") and not sporty else "boots" if top == "overalls" else "shoes"
            look: dict = {"top": {"kind": top, "main": main, "under": under, "trim": trim}, "bottom": bottom, "feet": feet}
            if top in ("shirt", "suit", "sweater", "ao_gile") and h % 4 == 0:
                look["glasses"] = ["round", "square"][h % 2]
            if sporty and h % 3 == 0:
                look["head"], look["headColor"] = "headband", trim
            out.append({"id": f"{top}-{name}", **look})
    return out


def _load(path: Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _recent(book: dict, key: str, n: int) -> list:
    if n <= 0:
        return []
    rows = sorted((r for r in book.values() if r.get(key)), key=lambda r: r.get("n", 0))
    return [r.get(key) for r in rows[-n:]]


def assign(book_dir: Path, key: str, hook: str = "", layouts: list[str] | None = None, tops: list[str] | None = None) -> dict:
    """This video's look ({outfit, layout, accent}): picked once, avoiding the recent videos, then remembered."""
    layouts = layouts or COVER_LAYOUTS
    path = book_dir / "_looks.json"
    book = _load(path)
    if key in book and "outfit" in book[key]:
        return book[key]
    all_looks = looks(tops)
    used_out = set(_recent(book, "outfit", 60))
    last_tops = {o.rsplit("-", 1)[0] for o in _recent(book, "outfit", 4) if o}
    last_pal = {o.rsplit("-", 1)[-1] for o in _recent(book, "outfit", 6) if o}
    pool = [l for l in all_looks if l["id"] not in used_out and l["id"].rsplit("-", 1)[0] not in last_tops
            and l["id"].rsplit("-", 1)[-1] not in last_pal] or all_looks
    outfit = pool[_h(key, "outfit") % len(pool)]["id"]
    last_layouts = set(_recent(book, "layout", min(8, len(layouts) - 1)))
    cand = [l for l in layouts if l not in last_layouts and (l != "number" or re.search(r"\d", hook))] or layouts
    layout = cand[_h(key, "layout") % len(cand)]
    accents = [a for a in ACCENTS if a not in set(_recent(book, "accent", 3))]
    accent = accents[_h(key, "accent") % len(accents)]
    glasses = [None, "round", "square"][_h(key, "glasses") % 3]
    book[key] = {"outfit": outfit, "layout": layout, "accent": accent, "glasses": glasses,
                 "n": max([r.get("n", 0) for r in book.values()] + [0]) + 1}
    path.write_text(json.dumps(book, ensure_ascii=False, indent=1), encoding="utf-8")
    return book[key]


def settle_layout(book_dir: Path, key: str, wanted: str | None, layouts: list[str]) -> str:
    """The script's own layout choice, unless the last videos already used it: then the least-used one. Remembered."""
    path = book_dir / "_looks.json"
    book = _load(path)
    row = book.get(key) or {}
    if row.get("settled") in layouts:
        return row["settled"]
    others = {k: v for k, v in book.items() if k != key}
    recent = _recent(others, "settled", min(6, len(layouts) - 1))  # 14 story looks: none of the last 6 again
    if wanted not in layouts or wanted in recent:
        hist = _recent(others, "settled", len(layouts) * 2)
        wanted = min(layouts, key=lambda l: (hist.count(l), _h(key, l) % 97))
    row["settled"] = wanted
    row.setdefault("n", max([r.get("n", 0) for r in book.values()] + [0]) + 1)
    book[key] = row
    path.write_text(json.dumps(book, ensure_ascii=False, indent=1), encoding="utf-8")
    return wanted


def dress(base: dict, outfit_id: str, glasses: str | None = "keep") -> dict:
    """A recurring character (face, hair, build kept) in the given outfit; `glasses` overrides the look's own."""
    look = next((l for l in looks(TOPS + [t for t in HOST_TOPS if t not in TOPS]) if l["id"] == outfit_id), None)
    if not look:
        return base
    keep = {k: v for k, v in base.items() if k in ("build", "hair", "skin", "beard", "brows", "eyeColor", "host", "logo", "blush")}
    out = {**keep, **{k: v for k, v in look.items() if k != "id"}}
    if glasses != "keep":
        out.pop("glasses", None)
        if glasses:
            out["glasses"] = glasses
    if base.get("host"):  # the host puppet: no headband, long trousers
        out.pop("head", None)
        out.pop("headColor", None)
        out["bottom"] = {"kind": "pants", "color": out["bottom"]["color"]}
        out["feet"] = "shoes"
    return out


# the story channel's narrator (studio/src/puppet/Character.tsx NARRATOR)
NARRATOR = {"build": "adult", "host": True, "skin": "#FCE7DC", "hair": {"style": "narrator", "color": "#2D2624"}}


def narrator_for(book_dir: Path, key: str, base: dict | None = None) -> dict:
    """This video's narrator outfit + glasses (or none). `base` = a collection's own narrator ([puppet] narrator in its
    toml, e.g. the fact mascot); default the story channel's host. Face, hair, build and logo stay."""
    base = base or NARRATOR
    look = assign(book_dir, key, layouts=["-"], tops=HOST_TOPS if base.get("host") else TOPS)
    return dress(base, look["outfit"], look.get("glasses"))
