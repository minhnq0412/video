"""Dub a finished book video into another channel's language: the same script, staging and drawings, new words and voice.

    python -m bookvid read dub nha-gia-kim --to us              # → reads/nha-gia-kim/dub_us_prompt.txt (clipboard) → any AI
    python -m bookvid read dub-import nha-gia-kim [answer] --to us [--make]

The dubbed item (markets/us/stories/<slug>/, kind "book") keeps every beat, place, cast and camera of the original and
points to it with `dub_of`, so its backgrounds are copied, never redrawn (art.ensure_backgrounds). Only the voice,
alignment and the render run again — a line's length changes with the language, so the picture timing must follow the
new voice; laying a new audio track over the old video would drift out of sync."""

from __future__ import annotations

import argparse
import copy
import json
import logging

from ..clips import cli as ccli
from ..stories import StoryError
from ..stories import cli as scli
from ..stories.prompt import extract_json
from ..tracks import TRACKS

log = logging.getLogger("bookvid.read")

LANGS = {"us": "natural spoken American English"}

PROMPT = """You translate the script of a finished animated book video from Vietnamese into {language}, for a YouTube channel
for young Americans. The pictures are already made: every beat id keeps its picture, so translate beat by beat.

RULES
- ONE beat in, ONE beat out, same id. Never merge, split, drop or add beats. Keep each line about as long as the original.
- Write it as a native would SAY it on a reflective book channel: warm, unhurried, "I" and "you", short sentences that land.
  Not a word-for-word translation: adapt idioms; a reference only Vietnamese viewers get becomes its everyday American equivalent.
- Names: the Vietnamese script spells foreign names phonetically (e.g. "Xan Ti A Gô"). Give every name its ORIGINAL spelling
  in "names" (Santiago, Fatima, Paulo Coelho, Tangier…) and use exactly that spelling in every line. Vietnamese common-noun names
  ("Ông vua già" = "The Old King") get a short English name.
- "hit": a short phrase copied EXACTLY from your English line that matches the original hit (empty if the original is empty).
- Quotes: a famous line of a book still under copyright — use the widely known English wording only if it is one short
  sentence; otherwise paraphrase ("in other words…"). Never invent quotes, dates or facts.
- Numbers in words, no abbreviations, no emoji, few exclamation marks.
- Also translate the title (keep the "The Entire <Book> in <N> Minutes | <Author>" pattern when the original uses it; N = the
  original's minutes), description, hashtags, chapter titles, thumbnail words ("big" = 2–4 punchy words), and the Short.

Reply with ONE ```json``` block with exactly the structure below, every field filled in English:

```json
{payload}
```
"""


def _src(slug: str) -> tuple:
    with scli.use_env("read"):
        d = scli.story_dir(slug)
        raw = json.loads((d / scli.ITEM_JSON).read_text(encoding="utf-8"))
        cfg = scli.load_cfg(d)
    return d, raw, cfg


def payload(raw: dict) -> dict:
    th = raw.get("thumb") or {}
    return {
        "title": raw.get("title", ""), "description": raw.get("description", ""), "hashtags": raw.get("hashtags", []),
        "motif": (raw.get("craft") or {}).get("motif", ""),
        "thumb": {"top": th.get("top", ""), "big": th.get("big", ""), "quote": th.get("quote", ""),
                  "hero_label": (th.get("hero") or {}).get("label", ""), "villain_label": (th.get("villain") or {}).get("label", "")},
        "names": {c["name"]: "" for c in raw.get("characters", [])},
        "chapters": [c["title"] for c in raw["chapters"]],
        "beats": {b["id"]: {"line": b["line"], "hit": b.get("hit", "")} for c in raw["chapters"] for b in c["beats"]},
        "short": ({"title": raw["short"].get("title", ""), "description": raw["short"].get("description", ""),
                   "hashtags": raw["short"].get("hashtags", []),
                   "beats": {b["id"]: {"line": b["line"], "hit": b.get("hit", "")} for b in raw["short"]["beats"]}}
                  if raw.get("short") else None),
    }


def apply(raw: dict, ans: dict) -> dict:
    """The original script with the translated words; names renamed everywhere they are referenced."""
    out = copy.deepcopy(raw)
    names = {k: (v or "").strip() or k for k, v in (ans.get("names") or {}).items()}
    ren = lambda n: names.get(n, n)  # noqa: E731
    missing = []

    def beats(bs: list[dict], tr: dict) -> None:
        for b in bs:
            t = tr.get(b["id"])
            if not t or not str(t.get("line", "")).strip():
                missing.append(b["id"])
                continue
            b["line"] = str(t["line"]).strip()
            hit = str(t.get("hit") or "").strip()
            b["hit"] = hit if hit and hit in b["line"] else ""
            b["speaker"] = ren(b.get("speaker", "narrator"))
            b["focus"] = ren(b.get("focus", ""))
            for m in b.get("cast", []):
                m["who"] = ren(m.get("who", ""))
                if m.get("with"):
                    m["with"] = ren(m["with"])
                if m.get("on") in names:
                    m["on"] = ren(m["on"])

    for c in out["characters"]:
        c["name"] = ren(c["name"])
    for c, title in zip(out["chapters"], ans.get("chapters") or []):
        c["title"] = title
    for c in out["chapters"]:
        beats(c["beats"], ans.get("beats") or {})
    if out.get("short") and ans.get("short"):
        s = ans["short"]
        out["short"].update({k: s[k] for k in ("title", "description", "hashtags") if s.get(k)})
        beats(out["short"]["beats"], s.get("beats") or {})
    if missing:
        raise StoryError(f"bản dịch thiếu {len(missing)} câu: {', '.join(missing[:12])}")
    for k in ("title", "description", "hashtags"):
        if ans.get(k):
            out[k] = ans[k]
    if ans.get("motif"):
        out.setdefault("craft", {})["motif"] = ans["motif"]
    th, tt = out.get("thumb") or {}, ans.get("thumb") or {}
    for k in ("top", "big", "quote"):
        if tt.get(k) is not None:
            th[k] = tt[k]
    for side in ("hero", "villain"):
        if th.get(side):
            th[side]["who"] = ren(th[side].get("who", ""))
            if tt.get(f"{side}_label"):
                th[side]["label"] = tt[f"{side}_label"]
    return out


def cmd_dub(a: argparse.Namespace) -> None:
    if a.to not in LANGS:
        raise StoryError(f"--to phải là một trong {list(LANGS)}")
    d, raw, _ = _src(a.slug)
    text = PROMPT.format(language=LANGS[a.to], payload=json.dumps(payload(raw), ensure_ascii=False, indent=1))
    p = d / f"dub_{a.to}_prompt.txt"
    p.write_text(text, encoding="utf-8")
    log.info("✔ %s%s", p.relative_to(scli.ROOT), " — đã copy vào clipboard" if ccli.clipboard(text) else "")


def cmd_dub_import(a: argparse.Namespace) -> None:
    if a.to not in TRACKS or a.to not in LANGS:
        raise StoryError(f"--to phải là một trong {list(LANGS)}")
    d, raw, cfg = _src(a.slug)
    src = scli.Path(a.file) if a.file else d / f"dub_{a.to}_answer.txt"
    if not src.exists():
        raise StoryError(f"{src} không tồn tại")
    text = src.read_text(encoding="utf-8")
    ans = extract_json(text) if "```" in text else json.loads(text)
    if ans is None:
        import re

        m = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, flags=re.S)
        ans = json.loads(m.group(1)) if m else None
    if not ans:
        raise StoryError("không đọc được JSON bản dịch")
    out = apply(raw, ans)
    with scli.use_env(a.to):
        t = scli.story_dir(a.slug, must_exist=False)
        (t / "public").mkdir(parents=True, exist_ok=True)
        q = lambda s: json.dumps(s, ensure_ascii=False)  # noqa: E731
        (t / scli.ITEM_TOML).write_text(
            f"title = {q(out['title'])}\nauthor = {q(str(cfg.get('author') or ''))}\nkind = \"book\"\npov = \"\"\n"
            f"# dubbed from the Vietnamese book video: same script and drawings, English words and voice\n"
            f"dub_of = {q(str(d.relative_to(scli.ROOT)))}\n", encoding="utf-8")
        (t / "answer.txt").write_text("```json\n" + json.dumps(out, ensure_ascii=False, indent=1) + "\n```\n", encoding="utf-8")
        scli.cmd_import(argparse.Namespace(slug=a.slug, file="", make=a.make, only=[]))
