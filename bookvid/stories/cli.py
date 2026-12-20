"""`python -m bookvid story …` — folk tales / literature as animated storytelling. Data: stories/<slug>/.

    python -m bookvid story new tam-cam --title "Tấm Cám" --kind folk      # → stories/tam-cam/notes.md
    python -m bookvid story prompt tam-cam                                 # → prompt.txt (clipboard) → any AI
    python -m bookvid story import tam-cam [answer.txt] [--make]
    python -m bookvid story make tam-cam                                   # voice → align → art → props → render
    python -m bookvid story images tam-cam --only b012 s03                 # redraw pictures of these beats
    python -m bookvid story preview tam-cam                                # Remotion Studio
"""

from __future__ import annotations

import argparse
from contextlib import contextmanager
import importlib
import json
import logging
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import tomllib
from pathlib import Path

from ..clips import cli as ccli  # shared plumbing (job lock, workers) — used read-only
from . import StoryError
from . import art
from .schema import MOODS, NARRATOR, VOCAB, Beat, StoryScript

ROOT = ccli.ROOT
STORIES = ROOT / "stories"
STUDIO = ROOT / "studio"
LIB = STORIES / "_sprites"
BASE_TOML = "stories.toml"
ITEM_TOML = "story.toml"
ITEM_JSON = "story.json"
PROMPT_MOD = "bookvid.stories.prompt"
KINDS = {"folk": "Truyện dân gian", "literature": "Tác phẩm văn học", "history": "Chuyện có thật / tiểu sử", "ghost": "Truyện ma / Kinh dị", "tuoitho": "Tuổi thơ / Hài bựa"}
LANG = "vi"  # spoken language of the current environment (alignment, sentence split, length count)
TRACK = ""  # "" = Vietnamese stories/facts; "us" | "jp" | "kr" = a foreign-market track (bookvid/tracks)
_ENV_LOCK = threading.RLock()


@contextmanager
def use_env(mode: str = "story"):
    global STORIES, LIB, BASE_TOML, ITEM_TOML, ITEM_JSON, PROMPT_MOD, KINDS, LANG, TRACK
    from ..tracks import TRACKS
    from . import schema

    with _ENV_LOCK:
        prev = (STORIES, LIB, BASE_TOML, ITEM_TOML, ITEM_JSON, PROMPT_MOD, KINDS, LANG, TRACK, schema.COUNT, schema.LANG)
        LANG, TRACK, schema.COUNT, schema.LANG = "vi", "", "words", "vi"
        if mode in TRACKS:
            t = TRACKS[mode]
            STORIES = ROOT / "markets" / mode / "stories"
            LIB = STORIES / "_sprites"
            BASE_TOML = f"markets/{mode}/stories.toml"
            ITEM_TOML = "story.toml"
            ITEM_JSON = "story.json"
            PROMPT_MOD = f"bookvid.tracks.{mode}"
            KINDS = t["kinds"]
            LANG, TRACK, schema.COUNT, schema.LANG = t["lang"], mode, t["count"], t["lang"]
        elif mode == "read":
            STORIES = ROOT / "reads"
            LIB = STORIES / "_sprites"
            BASE_TOML = "reads.toml"
            ITEM_TOML = "read.toml"
            ITEM_JSON = "read.json"
            PROMPT_MOD = "bookvid.reads.prompt"
            KINDS = {"novel": "Tiểu thuyết / truyện", "ideas": "Sách tư tưởng / sống đẹp"}
        elif mode == "fact":
            STORIES = ROOT / "facts"
            LIB = STORIES / "_sprites"
            BASE_TOML = "facts.toml"
            ITEM_TOML = "fact.toml"
            ITEM_JSON = "fact.json"
            PROMPT_MOD = "bookvid.facts.prompt"
            KINDS = {"fact": "Fact / Kiến thức hài", "nostalgia": "Tuổi thơ / Hoài niệm", "review": "Bình luận kiểu Văn Vở"}
        else:
            STORIES = ROOT / "stories"
            LIB = STORIES / "_sprites"
            BASE_TOML = "stories.toml"
            ITEM_TOML = "story.toml"
            ITEM_JSON = "story.json"
            PROMPT_MOD = "bookvid.stories.prompt"
            KINDS = {"folk": "Truyện dân gian", "literature": "Tác phẩm văn học", "history": "Chuyện có thật / tiểu sử", "ghost": "Truyện ma / Kinh dị", "tuoitho": "Tuổi thơ / Hài bựa"}
        try:
            yield
        finally:
            STORIES, LIB, BASE_TOML, ITEM_TOML, ITEM_JSON, PROMPT_MOD, KINDS, LANG, TRACK, schema.COUNT, schema.LANG = prev

log = logging.getLogger("bookvid.story")

# Caption colour per speaker (narrator stays white). Assigned in character order.
SPEAKER_COLORS = ["#FFD84D", "#7FE0FF", "#FF9AC1", "#A8F08A", "#FFB070", "#C9A8FF", "#7CF2D0", "#FF8A80"]


# ── config ──────────────────────────────────────────────────────────────────
def load_cfg(d: Path | None) -> dict:
    """stories.toml (+ stories/<slug>/story.toml). Narrator voice + model path fall back to bookvid.toml."""
    book = tomllib.loads((ROOT / "bookvid.toml").read_text(encoding="utf-8"))
    if (ROOT / "settings.json").exists():
        book = ccli._merge(book, json.loads((ROOT / "settings.json").read_text(encoding="utf-8")))
    base = tomllib.loads((ROOT / BASE_TOML).read_text(encoding="utf-8"))
    item = tomllib.loads((d / ITEM_TOML).read_text(encoding="utf-8")) if d and (d / ITEM_TOML).exists() else {}
    # [kinds.<kind>] in the base toml: settings for one kind only (US track: books 7–10 min with music, myths not)
    cfg = ccli._merge(base, base.get("kinds", {}).get(item.get("kind", ""), {}))
    cfg = ccli._merge(cfg, item)
    for k in ("bg_style", "sprite_style", "face_style", "object_style", "narrator", "narrator_room"):  # locked house style
        cfg["image"][k] = base["image"][k]
    cfg["voice"] = ccli._merge(book["voice"], cfg.get("voice", {}))
    ref = cfg["voice"].get("ref_audio", "")
    if ref and not Path(ref).is_absolute():
        cfg["voice"]["ref_audio"] = str(ROOT / ref)
    mp = Path(cfg["image"].get("model_path") or book["image"]["model_path"])
    cfg["image"]["model_path"] = str(mp if mp.is_absolute() else ROOT / mp)
    cfg.setdefault("render", {}).setdefault("concurrency", book.get("render", {}).get("concurrency", 4))
    return cfg


def story_dir(slug: str, must_exist: bool = True) -> Path:
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", slug):
        raise StoryError("slug chỉ dùng a-z, 0-9 và dấu -")
    d = STORIES / slug
    if must_exist and not d.exists():
        raise StoryError(f"truyện '{slug}' chưa có — tạo bằng: python -m bookvid story new {slug} --title …")
    return d


def load_script(d: Path) -> StoryScript:
    p = d / ITEM_JSON
    if not p.exists():
        raise StoryError(f"chưa có kịch bản — chạy `prompt {d.name}` rồi `import {d.name}`")
    return StoryScript.load(p)


# ── script ──────────────────────────────────────────────────────────────────
NOTES = """# Truyện: {title}

<!-- Không bắt buộc. Viết càng cụ thể, kịch bản càng đúng ý:
     - Tóm tắt cốt truyện / bản kể bạn muốn theo (truyện có nhiều dị bản)
     - Chi tiết, câu thoại kinh điển nhất định phải có
     - Góc nhìn riêng của bạn, điều buồn cười / vô lý bạn để ý thấy
     - Cái kết / bài học bạn muốn nói ở cuối video -->
"""


def cmd_new(a: argparse.Namespace) -> None:
    d = story_dir(a.slug, must_exist=False)
    if d.exists():
        raise StoryError(f"{d.relative_to(ROOT)} đã tồn tại")
    a.kind = a.kind or next(iter(KINDS))
    if a.kind not in KINDS:
        raise StoryError(f"kind phải là một trong {list(KINDS)}")
    (d / "public").mkdir(parents=True)
    (d / "notes.md").write_text(NOTES.format(title=a.title), encoding="utf-8")
    t, au = json.dumps(a.title, ensure_ascii=False), json.dumps(a.author or "", ensure_ascii=False)
    pov = json.dumps((getattr(a, "pov", "") or "").strip(), ensure_ascii=False)
    (d / ITEM_TOML).write_text(f'title = {t}\nauthor = {au}\nkind = "{a.kind}"\npov = {pov}\n\n# Ghi đè {BASE_TOML} cho riêng mục này, vd:\n# [length]\n# max_minutes = 12\n',
                                  encoding="utf-8")  # fmt: skip
    log.info("đã tạo %s", d.relative_to(ROOT))


def build_prompt_for(d: Path) -> str:
    build_prompt = importlib.import_module(PROMPT_MOD).build_prompt

    cfg = load_cfg(d)
    L = cfg["length"]
    return build_prompt(title=str(cfg.get("title") or d.name), author=str(cfg.get("author") or ""), kind=cfg.get("kind", "folk"),
                        notes=(d / "notes.md").read_text(encoding="utf-8") if (d / "notes.md").exists() else "",
                        min_m=float(L["min_minutes"]), max_m=float(L["max_minutes"]), wpm=int(cfg["pacing"]["words_per_minute"]),
                        short_min=float(L["short_min_seconds"]), short_max=float(L["short_max_seconds"]),
                        pov=str(cfg.get("pov") or ""), recent_layouts=recent_layouts(d), recent_crafts=recent_crafts(d),
                        target_m=float(L.get("target_minutes", L["min_minutes"])))  # fmt: skip


def cmd_prompt(a: argparse.Namespace) -> None:
    d = story_dir(a.slug)
    text = build_prompt_for(d)
    (d / "prompt.txt").write_text(text, encoding="utf-8")
    log.info("✔ %s%s", (d / "prompt.txt").relative_to(ROOT), " — đã copy vào clipboard" if ccli.clipboard(text) else "")


def store(d: Path, script: StoryScript) -> None:
    if (d / ITEM_JSON).exists():
        bak = d / "work" / f"story.{time.strftime('%Y%m%d-%H%M%S')}.json"
        bak.parent.mkdir(exist_ok=True)
        (d / ITEM_JSON).replace(bak)
    script.save(d / ITEM_JSON)


def parse_and_check(d: Path, text: str) -> StoryScript:
    pmod = importlib.import_module(PROMPT_MOD)
    script = pmod.parse_answer(text)
    cfg = load_cfg(d)
    if cfg.get("voice", {}).get("single_voice", True):
        one_teller(script, str(cfg.get("pov") or ""))
    if too := pmod.check_length(script, cfg):
        raise StoryError(too)
    if cfg.get("quality", {}).get("strict", True):
        from .quality import check as quality_check

        if errs := quality_check(script):
            raise StoryError("kịch bản khó theo dõi, cần sửa:\n" + "\n".join(f"- {e}" for e in errs))
    return script


def name_tags(script: StoryScript, out_beats: list[dict]) -> None:
    """A name plate over each person the first time they are on screen in this video ("Niu Tơn · 23 tuổi"); the same
    person at another age (same_as) gets a plate again, with the new age."""
    seen: set[str] = set()
    for o in out_beats:
        if o.get("page"):
            continue
        for j, m in enumerate(o["cast"]):
            who = m.get("who")
            if who in seen or who == NARRATOR or m.get("crowd"):
                continue
            seen.add(who)
            c = script.character(who)
            if not c or (isinstance(c.kit, dict) and c.kit.get("animal") and not c.tag):
                continue
            base = script.character(c.same_as) if c.same_as else None
            name = base.name if base else c.name
            o["cast"][j] = {**m, "nameTag": f"{name} · {c.tag}" if c.tag else name}  # a copy: cast dicts may be shared between beats


def one_teller(script: StoryScript, pov: str = "") -> None:
    """One voice tells the whole story: a character's line is read by the teller (the channel narrator, or the POV
    character when the story has one), and that character becomes the beat's focus so it still acts on screen."""
    teller = (script.character(pov).name if pov and script.character(pov) else NARRATOR)
    moved = 0
    for b in script.all_beats():
        if b.speaker != teller:
            if b.speaker != NARRATOR:
                b.focus = b.focus or b.speaker
            b.speaker = teller
            moved += 1
    if moved:
        script.fixes.append(f"{moved} câu thoại nhân vật chuyển sang giọng người kể (chỉ một giọng kể)")


def cmd_import(a: argparse.Namespace) -> None:
    FIX_PROMPT = importlib.import_module(PROMPT_MOD).FIX_PROMPT

    d = story_dir(a.slug)
    src = Path(a.file) if a.file else d / "answer.txt"
    if not src.exists():
        raise StoryError(f"{src} không tồn tại")
    try:
        script = parse_and_check(d, src.read_text(encoding="utf-8"))
    except StoryError as e:
        fix = FIX_PROMPT(str(e)) if callable(FIX_PROMPT) else FIX_PROMPT.format(error=e)
        (d / "fix_prompt.txt").write_text(fix, encoding="utf-8")
        ccli.clipboard(fix)
        raise StoryError(f"kịch bản lỗi: {e}\n   → prompt sửa lỗi ở {d.relative_to(ROOT)}/fix_prompt.txt (và clipboard)") from e
    for f in script.fixes:
        log.info("  tự sửa %s", f)
    for w in import_warnings(d, script):
        log.warning("⚠ %s", w)
    store(d, script)
    cfg = load_cfg(d)
    log.info("%s: %d chương, %d câu, %d từ (~%.1f phút) + short %d câu", ITEM_JSON, len(script.chapters), len(script.long_beats()),
             script.word_count(), script.word_count() / int(cfg["pacing"]["words_per_minute"]), len(script.short.beats) if script.short else 0)  # fmt: skip
    bud = art.drawing_budget(cfg, script, LIB)
    log.info("hình cần vẽ: %d nhân vật/đồ vật mới (%d có sẵn) + %d nền ≈ %d phút", bud["newSprites"], bud["sprites"] - bud["newSprites"], bud["backgrounds"], bud["minutes"])
    if a.make:
        a.only = []
        cmd_make(a)


# ── production ──────────────────────────────────────────────────────────────
# `make --which short`: build only these videos (a quick try-out of a script); None = all
ONLY_WHICH: tuple[str, ...] | None = None


def which_list(script: StoryScript) -> list[str]:
    ws = ["long"] + (["short"] if script.short else [])
    return [w for w in ws if ONLY_WHICH is None or w in ONLY_WHICH] or ws


def beats_of(script: StoryScript, which: str) -> list[Beat]:
    return script.long_beats() if which == "long" else (script.short.beats if script.short else [])


def step_align(d: Path, script: StoryScript, timelines: dict[str, dict]) -> dict:
    clips = {b["id"]: b["clip"] for tl in timelines.values() for b in tl["beats"]}
    beats = [b for w in timelines for b in beats_of(script, w)]
    out = d / "work" / "alignment.json"
    cached = json.loads(out.read_text(encoding="utf-8")) if out.exists() else {}
    jobs = [{"id": b.id, "wav": clips[b.id], "text": b.line, "language": LANG} for b in beats if cached.get(b.id, {}).get("clip") != clips[b.id]]
    if jobs:
        if not ccli.VENV_ALIGN.exists():
            raise StoryError(".venv-align chưa có — xem README")
        jp, part = d / "work" / "align_jobs.json", d / "work" / "alignment.part.json"
        jp.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
        log.info("căn thời gian %d câu…", len(jobs))
        ccli.run([str(ccli.VENV_ALIGN), "-m", "bookvid.workers.align_worker", str(jp), str(part)], cwd=ROOT)
        new = json.loads(part.read_text(encoding="utf-8"))
        for j in jobs:
            new[j["id"]]["clip"] = j["wav"]
        cached.update(new)
        part.unlink()
    cached = {k: v for k, v in cached.items() if k in {b.id for b in beats}}
    out.write_text(json.dumps(cached, ensure_ascii=False, indent=1), encoding="utf-8")
    return cached


def redraw_targets(script: StoryScript, only: list[str]) -> tuple[set[str], set[tuple]]:
    """Beat ids → (place ids, sprite job keys) to draw again."""
    beats = {b.id: b for b in script.all_beats()}
    if bad := set(only) - set(beats):
        raise StoryError(f"không có câu {sorted(bad)}")
    places, sprites = set(), set()
    for bid in only:
        b = beats[bid]
        if art.uses_place(b):
            places.add(b.place)
        if b.shot == "insert":
            sprites.add(("object", b.object, ""))
        for m in b.cast[:1] if b.shot == "closeup" else b.cast:
            for pose in filter(None, (m.pose, m.pose_after)):
                sprites.add((art.sprite_kind(b), m.who, pose))
    return places, sprites


def bg_beats(cfg: dict, script: StoryScript, beats: list[Beat]) -> list[Beat]:
    """Beats whose place needs an AI background picture. bg_mode "vector" draws the scenes from the prop library, so only the
    narrator room and the thumbnail's place (the script's thumb place, else the most shown one) still get a picture."""
    if cfg.get("image", {}).get("bg_mode", "ai") != "vector":
        return beats
    from collections import Counter

    thumb = str((getattr(script, "thumb", None) or {}).get("place") or "") if isinstance(getattr(script, "thumb", None), dict) else ""
    shown = Counter(b.place for b in beats if b.place and b.place != art.NARRATOR_ROOM)
    keep = {thumb or (shown.most_common(1)[0][0] if shown else "")}  # the narrator room is drawn too (vector study / bookshelf page)
    return [b for b in beats if b.place in keep]


def step_art(d: Path, cfg: dict, script: StoryScript, only: list[str]) -> tuple[dict, dict]:
    redraw_places, redraw_sprites = redraw_targets(script, only)
    ri = lambda items, w, h, job: ccli.run_images(d, cfg, items, w, h, job)  # noqa: E731
    bgs = {w: art.ensure_backgrounds(d, cfg, script, w, bg_beats(cfg, script, beats_of(script, w)), ri, redraw_places, LIB) for w in which_list(script)}
    sprites = art.ensure_sprites(d, cfg, script, script.all_beats(), LIB, ri, lambda items, job: ccli.run_cutouts(d, cfg, items, job), redraw_sprites)
    return bgs, sprites


def step_music(d: Path, cfg: dict, timelines: dict[str, dict], script: StoryScript | None = None,
               sfx_by_which: dict | None = None) -> dict[str, str | None]:
    from .. import audio, music

    out: dict[str, str | None] = {"long": None, "short": None}
    mcfg = cfg.get("music", {})
    long_music = bool(mcfg.get("enabled", True))
    short_music = bool(mcfg.get("short_enabled", long_music))

    if long_music and "long" in timelines:
        tl = timelines["long"]
        bed, _ = music.build_bed(d, float(tl["duration"]), [c["card"] for c in tl["chapters"] if c["card"] > 0])
        out["long"] = f"audio/{bed.name}" if bed else None
    if short_music and "short" in timelines:
        lib_dir = str(mcfg.get("short_library") or "")
        voice = d / "public" / "audio" / "voice-short.wav"
        if lib_dir and script is not None and voice.exists():
            # several moods, ducked under the voice, dropping out on the punch sounds (stories/shortmusic.py)
            from . import shortmusic

            dst = d / "public" / "audio" / "music-short.mp3"
            used = shortmusic.build(d, ROOT / lib_dir, timelines["short"], beats_of(script, "short"),
                                    ((sfx_by_which or {}).get("short") or {}).get("beatSfx") or {}, voice, dst)
            (d / "work").mkdir(parents=True, exist_ok=True)
            (d / "work" / "music-short.json").write_text(json.dumps(
                {"tracks": [{"id": u["id"], "name": u.get("name"), "credit": u.get("credit", "")} for u in used],
                 "credit": "\n\n".join(dict.fromkeys(u.get("credit", "") for u in used if u.get("credit")))}, ensure_ascii=False), encoding="utf-8")
            log.info("nhạc nền: %s", ", ".join(u["id"] for u in used))
            out["short"] = f"audio/{dst.name}"
            tracks = []
        else:
            tracks = _story_tracks(d, ROOT / lib_dir) if lib_dir else music.sequence_for(d)
        if tracks:
            dst = d / "public" / "audio" / "music-short.mp3"
            audio.build_music_bed(tracks[-1]["path"], float(timelines["short"]["duration"]), dst, crossfade=1.5)
            out["short"] = f"audio/{dst.name}"
    return out


def _story_tracks(d: Path, lib: Path) -> list[dict]:
    """The Short's music from the stories' own free library (user 2026-12-16: "dùng free thôi"; music/stories/index.json
    holds each track's CC-BY credit): one track per story, stable for the story, different from story to story. The
    credit is kept in work/music-short.json for short.txt."""
    import hashlib
    idx = json.loads((lib / "index.json").read_text(encoding="utf-8")) if (lib / "index.json").exists() else {}
    ids = sorted(p.stem for p in lib.glob("*.mp3"))
    if not ids:
        return []
    pick = ids[int(hashlib.sha1(d.name.encode()).hexdigest(), 16) % len(ids)]
    meta = idx.get(pick, {})
    (d / "work").mkdir(parents=True, exist_ok=True)
    (d / "work" / "music-short.json").write_text(json.dumps({"id": pick, **meta}, ensure_ascii=False), encoding="utf-8")
    return [{"id": pick, "name": meta.get("name", pick), "duration": meta.get("duration"), "path": lib / f"{pick}.mp3"}]


def _music_credit(d: Path) -> str:
    p = d / "work" / "music-short.json"
    try:
        c = json.loads(p.read_text(encoding="utf-8")).get("credit", "") if p.exists() else ""
    except json.JSONDecodeError:
        c = ""
    return f"\n🎵 {c}\n" if c else ""


def resolve_transition(beats: list[Beat], i: int) -> str:
    b = beats[i]
    if b.transition != "auto":
        return b.transition
    if i == 0:
        return "cut"
    p = beats[i - 1]
    # Hard cuts, like a cartoon edit; a soft fade only when we arrive at a new place in a wide shot.
    return "fade" if b.shot == "wide" and b.place and b.place != p.place else "cut"


# A vector puppet is drawn in a fixed 520×760 box (studio/src/story/KitFigure.tsx): layout treats it like a sprite.
KIT_BOX = {"src": "", "w": 520, "h": 760, "canvasW": 520, "canvasH": 760}


# 14 looks with different type, colour and material (studio/src/story/Thumb.tsx + ThumbMore.tsx); settle_layout keeps
# the last videos of a collection from repeating one.
THUMB_LAYOUTS = ("split", "spotlight", "poster", "reaction", "wanted", "bigface", "breaking", "circle",
                 "comic", "callout", "chalkboard", "cinema", "peek", "newspaper")


def recent_layouts(skip: Path | None = None, n: int = 4) -> list[str]:
    """Thumbnail layouts of the most recently edited other stories (newest first)."""
    out = []
    for f in sorted(STORIES.glob(f"*/{ITEM_JSON}"), key=lambda f: f.stat().st_mtime, reverse=True):
        if skip and f.parent == skip:
            continue
        try:
            lay = (json.loads(f.read_text(encoding="utf-8")).get("thumb") or {}).get("layout")
        except (OSError, json.JSONDecodeError):
            continue
        if lay in THUMB_LAYOUTS:
            out.append(lay)
    return out[:n]


def recent_crafts(skip: Path | None = None, n: int = 6) -> list[dict]:
    """Storytelling recipes of the most recently edited other stories (newest first), with their opening line."""
    out = []
    for f in sorted(STORIES.glob(f"*/{ITEM_JSON}"), key=lambda f: f.stat().st_mtime, reverse=True):
        if skip and f.parent == skip:
            continue
        try:
            raw = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        c = raw.get("craft")
        if isinstance(c, dict) and c.get("hook"):
            first = next((b.get("line", "") for ch in raw.get("chapters") or [] for b in ch.get("beats") or []), "")
            art = raw.get("art") if isinstance(raw.get("art"), dict) else {}
            out.append({**c, "title": raw.get("title", f.parent.name), "opening": first[:90], "colors": str(art.get("colors", ""))[:90]})
    return out[:n]


def craft_warnings(d: Path, script: StoryScript) -> list[str]:
    """Same recipe / same opening as a recent story → tell the user (the channel must never repeat itself)."""
    c = script.craft or {}
    if not c.get("hook"):
        return ["kịch bản chưa có \"craft\" (công thức kể) — không kiểm tra được trùng lặp với các truyện trước"]
    warn = []
    recent = recent_crafts(d)
    if recent and (c.get("hook"), c.get("spine")) == (recent[0].get("hook"), recent[0].get("spine")):
        warn.append(f"craft trùng hook+spine với truyện gần nhất ({recent[0]['title']}) — nên đổi")
    for r in recent:
        if all(c.get(k) == r.get(k) for k in ("hook", "spine", "tone", "ending")):
            warn.append(f"craft trùng y hệt tổ hợp của \"{r['title']}\"")
    first = next((b.line for b in script.long_beats()), "")
    for r in recent:
        if first and r.get("opening") and first[:40].lower() == r["opening"][:40].lower():
            warn.append(f"câu mở đầu giống \"{r['title']}\"")
    return warn


def import_warnings(d: Path, script: StoryScript) -> list[str]:
    """Craft repeats + a script well under the target length (then deepen_prompt.txt is written). CLI and web UI."""
    from .prompt import thin_chapters

    from .staging_check import check as staging_check

    warn = craft_warnings(d, script)
    issues = staging_check(script.all_beats())
    sp = d / "staging_prompt.txt"
    if issues:
        lines = "\n".join(f"- {bid}: lời kể có hành động \"{act}\" nhưng hình chưa thể hiện → cần {hint}" for bid, act, hint in issues)
        sp.write_text("These beats tell an action that the picture does not show. Fix their staging (cast to / act + with / holding / "
                      "pose + on / props) following the STAGING rules, keep every line unchanged, and send the WHOLE JSON again.\n"
                      f"(beat ids = b001… in reading order)\n{lines}\n\n```json\n{script.to_json()}```\n", encoding="utf-8")
        warn.append(f"{len(issues)} câu kể hành động mà hình chưa thể hiện (vd {issues[0][0]}: {issues[0][1]}) — prompt sửa ở {sp.relative_to(ROOT)}")
    else:
        sp.unlink(missing_ok=True)
    cfg = load_cfg(d)
    L, wpm = cfg["length"], int(cfg["pacing"]["words_per_minute"])
    tgt = float(L.get("target_minutes", L["min_minutes"]))
    est = script.word_count() / wpm
    if est < tgt * 0.85:
        deepen = (f"Kịch bản dưới đây mới ~{est:.1f} phút, mục tiêu ~{tgt:.0f} phút. Đừng thêm chương độn, đừng lặp ý. "
                  f"Hãy đào sâu các chương mỏng bằng CẢNH mới (chi tiết cụ thể, nội tâm, cảnh nhỏ giữa các sự kiện, đoạn nói với người xem), "
                  f"giữ đúng cốt truyện và craft. Chương cần đào sâu: {thin_chapters(script, cfg)}. Trả lại TOÀN BỘ JSON.")
        (d / "deepen_prompt.txt").write_text(deepen + "\n\n```json\n" + script.to_json() + "```\n", encoding="utf-8")
        warn.append(f"kịch bản mới ~{est:.1f} phút (mục tiêu ~{tgt:.0f}) — nên đào sâu các chương mỏng: prompt ở stories/{d.name}/deepen_prompt.txt")
    else:
        (d / "deepen_prompt.txt").unlink(missing_ok=True)
    return warn


def narrator_kit(cfg: dict, d: Path | None) -> dict | None:
    """This video's narrator outfit (clothes + glasses change per video, face and hair stay); None = the default look.
    A collection with its own narrator ([puppet] narrator in its toml: the fact mascot) dresses that one instead."""
    own = cfg.get("puppet", {}).get("narrator") or None
    if not d or not cfg.get("wardrobe", {}).get("narrator", True):
        return own
    from ..wardrobe import narrator_for

    return narrator_for(d.parent, d.name, own)


def pick_layout(d: Path) -> str:
    """The layout used least (and longest ago) by the other stories — so channel thumbnails never repeat in a row."""
    recent = recent_layouts(d, n=len(THUMB_LAYOUTS))
    return min(THUMB_LAYOUTS, key=lambda lay: (recent.count(lay), -recent.index(lay) if lay in recent else -99))


# Poses too calm for a thumbnail (unreadable at 168×94 px): replaced by "shocked" (hero) / "scheming" (villain).
THUMB_BLAND = {"", "standing", "neutral", "happy", "smiling", "smile", "calm", "talking", "idle", "proud", "thinking", "sitting", "walking"}


def thumb_meta(cfg: dict, script: StoryScript, bgs: dict, objects: dict | None = None, d: Path | None = None) -> dict:
    """Resolved thumbnail data for studio/src/story/Thumb.tsx. script.thumb fields win; anything missing is guessed:
    the villain = the POV character (else the busiest speaker with a kit), the hero = who shares the most scenes with them."""
    from collections import Counter

    t = script.thumb or {}
    beats = script.long_beats()
    kit = lambda who: (script.character(who).kit if script.character(who) else None)  # noqa: E731
    style = cfg.get("puppet", {}).get("style", "classic")
    pov = str(cfg.get("pov") or "")
    speakers = [w for w, _ in Counter(b.speaker for b in beats if b.speaker != NARRATOR).most_common() if kit(w)]
    v = t.get("villain") or {}
    vwho = v.get("who") or (pov if kit(pov) else (speakers[0] if speakers else NARRATOR))
    with_v = Counter(m.who for b in beats if any(m.who == vwho for m in b.cast) for m in b.cast if m.who != vwho and kit(m.who))
    h = t.get("hero") or {}
    if h.get("who") == vwho:  # the script named the same person on both sides: two copies of one face read as a mistake
        h = {}
    hwho = h.get("who") or (with_v.most_common(1)[0][0] if with_v else None)
    places = Counter(b.place for b in beats if b.place and b.place in bgs.get("long", {}) and b.place != art.NARRATOR_ROOM)
    place = t.get("place") or (places.most_common(1)[0][0] if places else "")
    if cfg.get("kind") in {"fact", "nostalgia", "review"}:
        story = str(cfg.get("title") or script.title)
    else:
        story = str(script.source or cfg.get("title") or script.title).split(" — ")[0].split(" - ")[0].strip()
        # an original story's "source" is a genre label ("Truyện sáng tác"): never a headline (it was, 2026-12-14)
        if re.search(r"sáng tác|tự viết|original|dân gian$|truyện ngắn$", story, re.I) or len(story) < 4:
            story = str(script.title)
    m = re.search(r'["“](.+?)["”]', script.title)

    def side(who, d, pose, label):
        if not who:
            return None
        # a thumbnail sells a feeling: a calm face reads as nothing at phone size, so bland picks become the side's strong default
        want = str(d.get("pose") or pose).strip().lower()
        if want in THUMB_BLAND:
            want = pose
        return {"kit": "narrator" if who == NARRATOR else kit(who), "pose": want, "label": (d.get("label") or label or who).upper(),
                "kitStyle": style}

    objects = objects or {}
    want = str(t.get("object") or "").lower()
    obj = next((v for k, v in objects.items() if want and (want in k.lower() or k.lower() in want)), None)
    if obj is None and objects and not want:
        obj = next(iter(objects.values()))
    if d:  # the script's choice, unless the channel's last videos already used it (bookvid/wardrobe.py)
        from ..wardrobe import assign, settle_layout

        layout = settle_layout(d.parent, d.name, t.get("layout") or pick_layout(d), list(THUMB_LAYOUTS))
        accent = t.get("accent") or assign(d.parent, d.name, layouts=["-"])["accent"]
    else:
        layout, accent = (t.get("layout") if t.get("layout") in THUMB_LAYOUTS else "split"), t.get("accent") or None
    # blocky kit: the thumbnail is a real 3D frame of the story's most dramatic scene (studio/src/story/Thumb3D.tsx)
    scene3d = None
    if style == "blocky" and TRACK == "":
        # few words or none (user 2026-12-15: "bìa ko nên để quá nhiều chữ… ko cần chữ cũng đc"): only the script's own
        # thumb text, at most 4 words; no title fallback — a picture-only cover is the default
        words = str(t.get("text") or "").strip().rstrip(".").split()
        lead, punch = "", " ".join(words[:4])
        # which scene: the script's "Ảnh bìa:" words → the line that has them; else Thumb3D picks the most ACTED scene.
        # Poses: only what the script asked for the cover; everyone else keeps what they do in that scene (every cover
        # was the same two people standing open-mouthed, only the place changed — user 2026-12-18)
        beat_id = str(t.get("beat") or "")
        if not beat_id and (pick := str(t.get("pick") or "").strip()):
            from .plainscript import fold as _fold
            want_f = _fold(pick)
            pool = (list(script.short.beats) if script.short else []) + beats
            beat_id = next((b.id for b in pool if want_f and want_f in _fold(b.line)), "")
            if not beat_id:
                log.info("  ⚠ Ảnh bìa: không thấy câu nào có '%s' — tự chọn cảnh", pick)
        import hashlib
        seed = int(hashlib.sha1((d.name if d else script.title).encode("utf-8")).hexdigest()[:8], 16)
        # the set piece that line names (thùng gạo → rice-chest), if the scene has it: the cover keeps it in the picture
        thing = ""
        if beat_id:
            from .plainscript import _PROP_TONED, fold as _fold2
            bb = next((b for b in (list(script.short.beats) if script.short else []) + beats if b.id == beat_id), None)
            if bb:
                kinds = {pr["kind"] for pr in bb.props}
                hits = [(len(w), k) for w, k in _PROP_TONED().items() if k in kinds and len(w) > 3 and _fold2(w) in _fold2(bb.line)]
                thing = max(hits)[1] if hits else ""
        scene3d = {"beat": beat_id, "who": [w for w in (hwho, vwho) if w and w != NARRATOR], "thing": thing,
                   "poses": {w: p for w, p in ((hwho, h.get("pose")), (vwho, v.get("pose"))) if w and p},
                   "lead": lead, "punch": punch, "seed": seed}
    # Keep the script fields (top=name, big=hook), but render the work name as the primary headline.
    return {
        "scene3d": scene3d,
        "layout": layout,
        "accent": accent,
        "flash": {"": "TIN NÓNG", "us": "BREAKING", "jp": "速報", "kr": "속보"}.get(TRACK, "BREAKING"),
        "object": obj,
        "top": (t.get("big") or "").upper(),
        "big": story.upper(),
        "quote": t.get("quote") if "quote" in t else (m.group(1) if m else ""),
        "bg": bgs.get("long", {}).get(place),
        "bgTall": bgs.get("short", {}).get(place),
        "hero": side(hwho, h, "shocked", hwho),
        "villain": side(vwho, v, "scheming", vwho),
    }


SLOT_ORDER = ("far-left", "left", "center", "right", "far-right")
BACK_ORDER = ("back-left", "back-center", "back-right")  # the mid-ground row (depth); "distance" / "door" may be shared
GONE = ("door", "away")  # walking there (in at a door, off along the path) takes someone out of the scene
# Poses that are a passing gesture: someone kept on stage while others talk goes back to standing instead of freezing mid-gesture.
HELD_POSES = {"sad", "crying", "sobbing", "sitting", "kneeling", "lying", "scared", "shivering", "tired", "slumped", "sleepy",
              "worried", "nervous", "smug", "arms-crossed", "hands-on-hips", "praying", "crouching", "riding", "in-love", "angry",
              "sleeping", "dead", "unconscious", "hanging", "tied-up", "trapped", "riding", "sitting-ground", "squatting", "prostrating",
            "lying-face-down", "hiding", "leaning", "standing-on", "swimming", "four-legs"}
MAX_ON_STAGE = 4


_BEDS = set(VOCAB["prop_roles"]["pillow_left"])  # a bed, a chõng: something to lie on
_CHAIRS = set(VOCAB["prop_roles"]["chair"])


def _auto_on(own: list[dict], props: dict[str, dict], stage: dict[str, dict]) -> None:
    """Lying / sitting in a scene that has a bed / chõng / chair: on it (2026-12-14: "+ Mẹ (nằm)" in a room with
    a mosquito-net bed left her on the floor, and prune_props then took the unused bed away). A bed holds two."""
    users: dict[str, int] = {}
    for c in [*stage.values(), *own]:
        if c.get("on"):
            users[c["on"]] = users.get(c["on"], 0) + 1
    for c in own:
        body = c.get("sitAs") or c["pose"]  # "(ngồi, chỉ tay)": the body sits even while the hands point
        post = posture_of(body)
        if c.get("on") or c["crowd"] or post not in ("lie", "sit") or body == "sitting-ground":
            continue
        prev = stage.get(c["who"])
        if prev and prev.get("on") and posture_of(prev.get("sitAs") or prev["pose"]) == post:
            continue  # keep_stage carries the old one over
        kinds = _BEDS if post == "lie" else _CHAIRS | _BEDS
        cap = (lambda k: 2) if post == "lie" else (lambda k: 2 if k in _BEDS else 1)
        pr = next((x for x in props.values() if x["kind"] in kinds and not x.get("burning")
                   and users.get(x["id"], 0) < cap(x["kind"])), None)
        if pr:
            c["on"] = pr["id"]
            users[pr["id"]] = users.get(pr["id"], 0) + 1


# poses that mean the body is up and moving: never drawn sitting
UPRIGHT = {"standing", "walking", "running", "jumping", "falling", "stomping", "tiptoeing", "climbing", "flying", "swimming",
           "fighting", "dancing", "hiding", "chasing", "fleeing", "carrying", "sweeping", "digging", "chopping", "planting",
           "carrying-pole", "washing", "hands-on-hips", "shouting"}


# what someone already sitting / lying does without getting up: the hands' work and calm feelings. Fright, shouting,
# shock get them up (2026-12-15: Tí kept sitting through the whole fire because "pointing" carried the seat on)
STAY_SEATED = {"lighting", "eating", "drinking", "showing", "throwing", "dropping", "pouring", "fanning", "pointing-self", "waving",
               "covering-mouth", "excited", "laughing", "grinning", "smug", "talking", "reading", "writing", "sewing", "cooking",
               "praying", "yawning", "thinking", "crying", "sleepy", "shrugging", "arms-crossed", "counting-money", "phoning",
               "sad", "confused", "scheming", "sleeping", "idle"}


def keep_stage(beats: list[Beat], out: list[dict]) -> None:
    """Scene continuity: whoever is in the scene stays in it until the place changes or they walk out (exit-*).
    Each beat's own cast acts in front; the others stay where they stood, idle. A close-up of one person while others
    share the scene becomes a medium shot of the whole group (the camera still pushes in on whoever acts).
    The scene also remembers where people walked to (`to`), what they hold (items change hands with give / take /
    snatch), what they lie / sit on, and its set pieces (props), so the next line starts where the last one ended."""
    stage: dict[str, dict] = {}
    props: dict[str, dict] = {}
    scene = None
    for b, o in zip(beats, out):
        if o["page"] or b.shot in ("insert", "quote") or not b.place or b.place == art.NARRATOR_ROOM or b.empty:
            continue  # cutaway: the scene is still there when we come back
        if b.place != scene or b.new_scene:
            scene, stage, props = b.place, {}, {}
        for pr in b.props:
            props[pr["id"]] = pr
        o["props"] = list(props.values())
        own = [c for c in o["cast"] if c["who"] != NARRATOR]
        _auto_on(own, props, stage)
        for c in own:  # whoever lies / sits on a set piece is where that piece is
            pr = next((x for x in props.values() if c.get("on") and (x["id"] == c["on"] or x["kind"] == c["on"])), None)
            if pr and posture_of(c.get("sitAs") or c["pose"]) != "stand":
                c["at"] = pr["at"]
        if not own and not stage:
            continue
        held = {c["at"] for c in stage.values() if not c["crowd"]}
        for c in own:
            prev = stage.get(c["who"])
            if prev:
                if not c["crowd"]:
                    held.discard(prev["at"])
                c["at"] = prev["at"]
                if c["action"].startswith("enter"):
                    c["action"] = "idle"
                if not c.get("holding") and prev.get("holding"):
                    c["holding"] = prev["holding"]
                # someone sitting who now does something with the hands (strikes a match, bites the sweet potato, claps)
                # does it sitting: the body keeps the seat, only the arms act (2026-12-15: they stood up for every line)
                sit_as = c.get("sitAs") or prev.get("sitAs") or (prev["pose"] if posture_of(prev["pose"]) in ("sit", "sitground", "squat", "lie", "prone") else "")
                if sit_as and posture_of(c["pose"]) == "stand" and c["pose"] not in UPRIGHT and not c.get("to") \
                        and (c.get("sitAs") or c["pose"] in STAY_SEATED) \
                        and not c["action"].startswith(("exit", "enter")):
                    c["sitAs"] = sit_as
                    if prev.get("on") and not c.get("on"):
                        c["on"] = prev["on"]
                if not c.get("on") and prev.get("on") and posture_of(c["pose"]) == posture_of(prev["pose"]) != "stand":
                    c["on"] = prev["on"]
                pr = next((x for x in props.values() if c.get("on") and (x["id"] == c["on"] or x["kind"] == c["on"])), None)
                if pr and posture_of(c.get("sitAs") or c["pose"]) != "stand":
                    c["at"] = pr["at"]
            elif not c["crowd"]:
                if c["at"] == "center" and not held:  # a lone figure takes a third, the same one for the whole scene
                    c["at"] = ("left", "right")[sum(map(ord, c["who"])) % 2]
                row = BACK_ORDER if c["at"] in BACK_ORDER else SLOT_ORDER if c["at"] in SLOT_ORDER else ()
                if c["at"] in held and row:
                    c["at"] = min((s for s in row if s not in held),
                                  key=lambda s: abs(row.index(s) - row.index(c["at"])), default=c["at"])
                if stage and c["action"] == "idle" and c["at"] != "door" and c["at"] != "distance":  # joins a scene under way: walks in
                    c["action"] = "enter-left" if (row.index(c["at"]) if row else 2) < len(row or SLOT_ORDER) // 2 else "enter-right"
            if not c["crowd"]:
                held.add(c["at"])
        names = {c["who"] for c in own}
        rest = [{**c, "talking": False, "focused": False, "action": "idle", "poseAfter": "", "after": None, "to": "", "act": "", "with": "",
                 "pose": c.get("sitAs") or (c["pose"] if c["pose"] in HELD_POSES else "standing"), "sitAs": ""}
                for w, c in stage.items() if w not in names]
        solo = sum(1 for c in own if not c["crowd"])
        keep = []
        for c in reversed(rest):  # most recently seen first
            if c["crowd"] and sum(1 for k in keep if k["crowd"]) < 1 or not c["crowd"] and solo < MAX_ON_STAGE:
                keep.append(c)
                solo += 0 if c["crowd"] else 1
        o["cast"] = [c for c in o["cast"] if c["who"] == NARRATOR] + keep[::-1] + own
        if o["shot"] == "closeup" and not b.focus and len([c for c in o["cast"] if c["who"] != NARRATOR]) > 1:
            o["shot"] = "medium"
        spread_slots(o["cast"], o["props"])
        resolve_acts(o["cast"])
        for c in o["cast"]:
            if c["who"] == NARRATOR:
                continue
            stage.pop(c["who"], None)
            if c["action"].startswith("exit") or c.get("to") in GONE:
                continue  # walked out, went inside, or left along the path
            after = c.get("holdingAfter") if c.get("holdingAfter") is not None or c.get("act") or any(
                x.get("with") == c["who"] and x.get("act") in ("give", "take", "snatch") for x in o["cast"]) else c.get("holding")
            stage[c["who"]] = {k: v for k, v in c.items() if k != "holdingAfter"} | {
                "pose": c["poseAfter"] or c["pose"], "at": c.get("to") or c["at"], "holding": after or None, "to": "", "act": "", "with": ""}


# Set pieces big enough that someone not using them must not stand on their slot (they ended up inside the cart).
BLOCKING = set(VOCAB["prop_roles"]["blocking"])


def spread_slots(cast: list[dict], props: list[dict] = ()) -> None:
    """Two people never stand (or walk to) the same slot: whoever sits / lies on a set piece keeps the piece's slot,
    the others move to the nearest free one, avoiding big set pieces they don't use.
    (Carried-over slots and `to` walks used to stack people on each other.)"""
    solo = [c for c in cast if c["who"] != NARRATOR and not c["crowd"]]
    prop_slots = {p["at"] for p in props}
    # sitting / lying on a set piece, or lying right by one (pinned under the cart): keeps that slot
    pinned = [c for c in solo if posture_of(c["pose"]) != "stand" and (c.get("on") or c["at"] in prop_slots)]
    taken = {c["at"] for c in pinned}
    blocked = {p["at"] for p in props if p["kind"] in BLOCKING}

    def free(want: str, used: set[str]) -> str:
        row = BACK_ORDER if want in BACK_ORDER else SLOT_ORDER if want in SLOT_ORDER else ()
        if not row:
            return want  # far away / at a door: several people may share it
        return min((s for s in row if s not in used), default=want, key=lambda s: abs(row.index(s) - row.index(want)))

    loose = [c for c in solo if c not in pinned]
    roomy = len(SLOT_ORDER) - len(taken | blocked) >= len(loose)  # enough slots to keep clear of the set pieces
    for c in loose:
        mine = {p["at"] for p in props if c.get("on") in (p["id"], p["kind"])}  # standing on / climbing / hiding behind it
        avoid = taken | (blocked - mine if roomy else set())
        if c["at"] in avoid:
            c["at"] = free(c["at"], avoid)
        taken.add(c["at"])
    for c in solo:  # walking somewhere: not onto someone else's spot (meeting a person is done with act + with)
        if c.get("to") and c["to"] not in GONE and c["to"] not in ("distance", "door"):
            ends = {(x.get("to") or x["at"]) for x in solo if x is not c}
            if c["to"] in ends:
                c["to"] = free(c["to"], ends | {c["at"]}) if len(ends) < len(SLOT_ORDER) - 1 else ""


# Furniture an AI background already paints: a vector copy on top only when someone actually sits / lies / climbs on it.
BG_FURNITURE = set(VOCAB["prop_roles"]["bg_furniture"])
TABLES = set(VOCAB["prop_roles"]["table_set"])
SEATS = set(VOCAB["prop_roles"]["chair"])  # a table stays when people sit at it


def prune_props(beats: list[Beat], out: list[dict]) -> None:
    """Drop set pieces nobody uses in their scene (they doubled the furniture already drawn in the background)."""
    scenes: list[list[dict]] = []
    place = None
    for b, o in zip(beats, out):
        if o["page"] or b.shot in ("insert", "quote") or not b.place or b.place == art.NARRATOR_ROOM:
            continue  # cutaway: same rule as keep_stage, the scene goes on behind it
        if b.place != place or not scenes:
            scenes.append([])
            place = b.place
        if o.get("props"):
            scenes[-1].append(o)
    for sc in scenes:
        used = {c.get("on") for o in sc for c in o["cast"] if c.get("on")}
        props = {p["id"]: p for o in sc for p in o["props"]}
        seat = any(p["id"] in used or p["kind"] in used for p in props.values() if p["kind"] in SEATS)
        keep = {pid for pid, p in props.items() if p["kind"] not in BG_FURNITURE or pid in used or p["kind"] in used
                or (p["kind"] in TABLES and seat)}
        for o in sc:
            o["props"] = [p for p in o["props"] if p["id"] in keep]


def posture_of(pose: str) -> str:
    """Body state that lasts between beats (keeps "on", the slot of the set piece…): mirrors studio/src/story/Stage.ts posture()."""
    p = (pose or "").lower()
    return {"lying": "lie", "sleeping": "lie", "dead": "lie", "unconscious": "lie", "lying-face-down": "lie", "sitting": "sit",
            "hanging": "hang", "kneeling": "kneel", "praying": "kneel", "riding": "ride", "standing-on": "standon", "hiding": "hide",
            "leaning": "lean", "trapped": "trapped", "tied-up": "tied", "sitting-ground": "sit"}.get(p, "stand")


def resolve_acts(cast: list[dict]) -> None:
    """Items change hands at the hit: holding (before) → holdingAfter (after) for both sides of give / take / snatch.
    Whoever is carried or dragged ends where the carrier goes; whoever is helped up stands up."""
    by = {c["who"]: c for c in cast}
    for c in cast:
        act, other = c.get("act"), by.get(c.get("with") or "")
        if not act or not other:
            continue
        if act in ("give", "pay"):
            item = c.get("holding") or ("money" if act == "pay" else "")
            c["holding"], c["holdingAfter"] = item, None
            other["holdingAfter"] = item or other.get("holding")
        elif act == "trade":
            mine, theirs = c.get("holding"), other.get("holding")
            c["holdingAfter"], other["holdingAfter"] = theirs, mine
        elif act == "throw-at":
            c["holdingAfter"] = None
        elif act in ("tie-up", "untie", "rescue"):
            if not other.get("poseAfter"):
                other["poseAfter"] = "tied-up" if act == "tie-up" else "standing"
        elif act == "lead" and c.get("to"):
            other["to"] = other.get("to") or c["to"]
        elif act == "ride":
            c["pose"], c["on"] = "riding", other["who"]
        elif act in ("take", "snatch", "steal-from"):
            item = c.get("holding") or other.get("holding") or ""
            other["holding"] = other.get("holding") or item
            other["holdingAfter"] = None
            c["holding"], c["holdingAfter"] = None, item
        elif act in ("carry", "drag"):
            other["to"] = c.get("to") or ""
            if act == "carry" and c.get("to"):
                other["at"] = c["at"]
        elif act == "help-up" and posture_of(other["pose"]) == "lie" and not other.get("poseAfter"):
            other["poseAfter"] = "standing"


def _split_cuts(beats: list, by_id: dict, alignment: dict) -> tuple[list, dict, set]:
    """Lines with cuts inside (`> cận thùng gạo @vơi đi`) become one picture beat per piece, each from its first word
    to the next cut: same voice, its own framing, its own caption pages (user 2026-12-19: fast cuts that match what is
    said). by_id and alignment get entries for the pieces; returns the beats, the alignment and the ids of every piece."""
    from dataclasses import replace

    from ..props import find_anchor_time

    if not any(b.cuts for b in beats):
        return beats, alignment, set()
    alignment, out, ids = dict(alignment), [], set()
    for b in beats:
        if not b.cuts:
            out.append(b)
            continue
        t = by_id[b.id]
        off = t["start"]
        ws = [{**w, "start": off + w["start"], "end": off + w["end"]} for w in alignment[b.id]["words"]]
        hit_t = find_anchor_time(ws, b.hit, -1.0) if b.hit else -1.0
        marks = []
        for c in b.cuts:
            after = marks[-1][0] if marks else off
            # the words may come twice in the line ("tôi nói con ghét mẹ"…): the first time after the last cut
            at = find_anchor_time([w for w in ws if w["start"] > after + 1e-3], c.cut_at, -1.0)
            if at > after + 0.3:  # a piece shorter than 0.3 s is dropped
                marks.append((at, c))
        if not marks:
            out.append(replace(b, cuts=[]))
            continue
        pieces = [(off, replace(b, cuts=[]))] + marks
        for k, (st, pb) in enumerate(pieces):
            en = pieces[k + 1][0] if k + 1 < len(pieces) else t["visual_end"]
            last = k + 1 == len(pieces)
            mine = [w for w in ws if st - 1e-3 <= w["start"] < en - 1e-3]
            hit = b.hit if b.hit and st - 1e-3 <= hit_t < en - 1e-3 else ""
            nb = replace(pb, hit=hit) if k else replace(pb, hit=hit)
            by_id[nb.id] = {**t, "id": nb.id, "start": st, "end": t["end"] if last else min(t["end"], en), "visual_end": en}
            alignment[nb.id] = {**alignment[b.id], "words": [{**w, "start": w["start"] - st, "end": w["end"] - st} for w in mine]}
            ids.add(nb.id)
            out.append(nb)
    return out, alignment, ids


def step_props(d: Path, cfg: dict, script: StoryScript, which: str, tl: dict, alignment: dict, bgs: dict, sprites: dict,
               music_src: str | None, sfx_data: dict | None = None) -> Path:  # fmt: skip
    from ..props import find_anchor_time, paginate

    by_id = {b["id"]: b for b in tl["beats"]}
    beats, alignment, cut_ids = _split_cuts(beats_of(script, which), by_id, alignment)
    colors = {NARRATOR: "#FFFFFF"} | {c.name: SPEAKER_COLORS[i % len(SPEAKER_COLORS)] for i, c in enumerate(script.characters)}
    capcfg = cfg.get("captions", {})
    out_beats, captions = [], []
    # A close-up / insert with no place of its own stays in the scene we were just in (or, before the first scene,
    # the first one coming up) — there is always a real place behind the characters.
    upcoming = [bgs.get(which, {}).get(x.place) for x in beats if art.uses_place(x) and x.place != art.NARRATOR_ROOM]
    first_bg = next((x for x in upcoming if x), None)
    last_scene = None  # {"shot", "cast"} of that scene: re-drawn inside the pinned photo
    last_bg = None  # the scene we were just in: kept behind close-ups, pinned as a photo on narrator pages
    for i, b in enumerate(beats):
        t = by_id[b.id]
        off = t["start"]
        words = [{"text": w["text"], "start": round(off + w["start"], 3), "end": round(off + w["end"], 3)} for w in alignment[b.id]["words"]]
        hit = find_anchor_time(words, b.hit, off) if b.hit else off

        def spr(kind: str, who: str, pose: str) -> dict | None:
            s = sprites.get((kind, who, pose))
            return {"src": s["src"], "w": s["w"], "h": s["h"], "canvasH": s["canvas"][1], "canvasW": s["canvas"][0]} if s else None

        kind = art.sprite_kind(b)
        page = art.is_page(b)
        bg = bgs.get(which, {}).get(b.place) if art.uses_place(b) else None
        if bg and b.place != art.NARRATOR_ROOM:
            last_bg = bg
            last_scene = None  # filled below once the cast is resolved
        # a close-up on someone named (`> cận Mít`) keeps the whole scene: the camera frames that one
        members = b.cast[:1] if b.shot == "closeup" and not b.focus else b.cast
        def is_crowd(who: str) -> bool:
            c = script.character(who)
            return bool(c and c.crowd)

        def kit_of(who: str):
            if who == NARRATOR:
                return "narrator"
            return art.resolve_kit(script, who)

        cast = [{"who": m.who, "at": m.at, "action": m.action, "talking": m.who == b.speaker, "focused": m.who == b.focus, "crowd": is_crowd(m.who),
                 "kit": kit_of(m.who), "kitStyle": cfg.get("puppet", {}).get("style", "classic"), "kitLook": cfg.get("puppet", {}).get("look", "toy"), "pose": m.pose, "poseAfter": m.pose_after,
                 "sprite": KIT_BOX if kit_of(m.who) else spr(kind, m.who, m.pose),
                 "after": None if kit_of(m.who) or not m.pose_after else spr(kind, m.who, m.pose_after),
                 "to": m.to, "act": m.act, "with": m.with_, "holding": m.holding or None, "on": m.on, "sitAs": m.sit_as}
                for m in members]  # fmt: skip
        pl_look = art.place_look(cfg, script, b.place) if b.place else ""
        weather = ("storm" if re.search(r"\b(storm|stormy|lightning|thunder)\b|bão|sấm|chớp", f"{b.place} {pl_look} {b.line}", re.I)
                   else "rain" if re.search(r"\b(rain|rainy)\b|mưa", f"{b.place} {pl_look}", re.I)
                   else "sky" if re.search(r"\b(sky|clouds|aerial)\b", f"{b.place} {pl_look}", re.I)
                   else None)
        raw_cast = [c for c in cast if c["sprite"] or c["kit"]]
        if not raw_cast and b.shot in ("quote", "insert") and last_scene and last_scene.get("cast") and not b.empty:
            raw_cast = [{**c, "talking": False} for c in last_scene["cast"]]
        eff_shot = ("medium" if raw_cast else "wide") if b.shot in ("quote", "insert") else b.shot
        out_beats.append({
            "id": b.id, "start": round(off if i else 0.0, 3), "end": round(t["visual_end"], 3), "hit": round(hit, 3),
            "speech": [round(off, 3), round(t["end"], 3)], "speaker": b.speaker, "color": colors.get(b.speaker, "#FFFFFF"),
            "shot": eff_shot, "mood": b.mood if b.mood in MOODS else "warm",
            "bg": bg if bg or page else (last_bg or first_bg),
            "bgSoft": False,
            "weather": weather,
            "page": page,
            "photo": (last_bg or first_bg) if page else None,  # before the first scene: the one coming up
            "photoScene": last_scene if page else None,
            "headline": b.hit if page and b.hit else None,
            "cast": raw_cast,
            "props": b.props,
            "show": None,  # no pop-up cards on screen (user 2026-12-11: "bỏ ngay đi")
            "object": None,
            # `> cận <đồ>`: the thing the line is about, filling the frame in front of the softened scene
            "insert": {"kind": b.object} if b.shot == "insert" and (b.object in VOCAB["items"] or b.object in VOCAB["props"]) else None,
            # a framing the script asked for (`> cận <Tên>`, `> toàn cảnh`): the camera keeps it, no automatic cutting
            "directed": bool(b.camera == "aerial" or (b.shot == "closeup" and b.focus) or b.empty or b.id in cut_ids),
            "text": None,
            "camera": b.camera, "effect": b.effect, "transition": resolve_transition(beats, i),
        })  # fmt: skip
        if bg and b.place != art.NARRATOR_ROOM and not page:
            last_scene = {"shot": b.shot, "cast": out_beats[-1]["cast"]}
        if b.shot == "quote":
            pages = []  # the quote card already shows the words
        elif which == "long":
            pages = paginate(words, max_words=int(capcfg.get("long_words", 9)), max_chars=int(capcfg.get("long_chars", 48)))
        else:
            # "punch" captions (Roblox-story trend, 2026-12-19): the words of the line's `*` phrase are flagged and drawn
            # red, so the eye lands on the point of each line
            if capcfg.get("short_style") == "punch" and b.hit:
                norm = lambda x: re.sub(r"[^\w]", "", x.lower())
                keys = [norm(x) for x in b.hit.split() if norm(x)]
                for j in range(len(words) - len(keys) + 1):
                    if keys and [norm(w["text"]) for w in words[j:j + len(keys)]] == keys:
                        for w in words[j:j + len(keys)]:
                            w["key"] = True
                        break
            pages = paginate(words, max_words=int(capcfg.get("short_words", 3)), max_chars=int(capcfg.get("short_chars", 18)))
        captions += [{**p, "color": colors.get(b.speaker, "#FFFFFF")} for p in pages]
    keep_stage(beats, out_beats)
    for o in out_beats:  # a close-up the script asked for is on one person: the crowd behind stays out of it
        if o.get("directed") and o["shot"] == "closeup":
            o["cast"] = [c for c in o["cast"] if not c.get("crowd") or c.get("focused")]
    # name tags off too: no pop-ups over the picture (user 2026-12-11)
    prune_props(beats, out_beats)
    if cfg.get("image", {}).get("bg_mode", "ai") == "vector":
        add_vector_sets(cfg, script, beats, out_beats, d)
    elif cfg.get("render", {}).get("ink_bg", True):
        add_ink(d, out_beats)
    if cfg.get("render", {}).get("depth25d"):
        add_depth(d, out_beats)
    show_caps = bool(capcfg.get(which, True))
    mcfg = cfg.get("music", {})
    mvol = float(mcfg.get("short_volume", mcfg.get("volume", 0.06))) if which == "short" else float(mcfg.get("volume", 0.07))
    beat_sfx = (sfx_data or {}).get("beatSfx") or {}
    for o in out_beats:
        if o["id"] in beat_sfx:
            v = beat_sfx[o["id"]]
            ks = [tuple(x) for x in v] if v and isinstance(v[0], (list, tuple)) else [tuple(v)]  # ghost: one (key, at)
            o["sfx"], o["sfxAt"] = ks[0]
            o["sfxMore"] = [list(k) for k in ks[1:]]  # the Short: whoosh + body sound + punchline sting in one line
    props = {
        "meta": {"title": script.short.title if which == "short" else script.title, "source": script.source, "fps": 30,
                 # the Short's opening headline ("Chữ mở đầu:"), only while [captions] short_headline is on (A/B 2026-12-18)
                 "hook": str(script.thumb.get("hook") or "") if which == "short" and cfg.get("captions", {}).get("short_headline", False) else "",
                 "duration": tl["duration"], "format": which, "narrator": narrator_kit(cfg, d),
                 # 2.5D light / volume / cast shadows / multi-plane parallax (studio/src/story/look25.tsx); "2d" = the flat look
                 "look": {"2d": "2d", "3d": "3d"}.get(str(cfg.get("render", {}).get("look", "2.5d")).lower(), "2.5d"),
                 # 2.5D camera: "clip" = short-form hard cuts (single / reaction / extreme close-up), "cinema" = continuous moves
                 "camStyle": str(cfg.get("render", {}).get(f"camera_{which}", "clip" if which == "short" else "cinema")).lower(),
                 "thumb": thumb_meta(cfg, script, bgs, {b.object: o["object"] for b, o in zip(beats, out_beats) if o["object"]}, d)},
        "audio": f"audio/voice-{which}.wav",
        "music": music_src,
        "musicVolume": mvol,
        "beats": out_beats,
        "chapters": tl.get("chapters", []),
        "captions": captions if show_caps else [],
        "captionStyle": str(cfg.get("captions", {}).get("short_style", "karaoke")) if which == "short" else "karaoke",
    }  # fmt: skip
    if sfx_data and (sfx_data.get("sfx") or sfx_data.get("sfxAmbient")):
        props["sfx"] = sfx_data.get("sfx")
        props["sfxVolume"] = sfx_data.get("sfxVolume", 0.35)
        props["sfxAmbient"] = sfx_data.get("sfxAmbient")
        props["sfxAmbientVolume"] = sfx_data.get("sfxAmbientVolume", 0.08)
    p = d / "work" / f"props-{which}.json"
    p.write_text(json.dumps(props, ensure_ascii=False, indent=1), encoding="utf-8")
    (STUDIO / "src" / "story" / f"dev-props-{which}.json").write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    return p


def add_vector_sets(cfg: dict, script: StoryScript, beats: list[Beat], out_beats: list[dict], d: Path | None = None) -> None:
    """[image] bg_mode = "vector": every scene's backdrop drawn from the prop library (stories/vectorbg.py → studio
    VectorBg.tsx) instead of the AI picture; cutaways keep the last scene's backdrop. The narrator room keeps its picture.

    Reuse without repeats:
      - <story>/work/bgsets.json keeps each place's backdrop: a re-run (or a re-render months later) gets the same picture;
        delete an entry (or change the place's look) to compose it again.
      - <collection>/_bgsets.json is the collection's library: every story's backdrops ("<story>:<place>") + the fingerprints
        used lately. A new story's place avoids the last 30 fingerprints (other seeds are tried), and a script may borrow
        another story's backdrop with place "set": "<story>:<place>" — re-dressed (mirrored, nudged, variant species,
        shifted colours), never the identical picture."""
    from .vectorbg import COMPOSER_VERSION, fingerprint, place_set

    own_p = d / "work" / "bgsets.json" if d else None
    lib_p = d.parent / "_bgsets.json" if d else None
    own = json.loads(own_p.read_text(encoding="utf-8")) if own_p and own_p.exists() else {}
    lib = json.loads(lib_p.read_text(encoding="utf-8")) if lib_p and lib_p.exists() else {"sets": {}, "recent": []}
    others = {k: v for k, v in lib.get("sets", {}).items() if d is None or not k.startswith(f"{d.name}:")}
    recent = [f for f in lib.get("recent", []) if f]
    slug = d.name if d else "story"
    kind = str(cfg.get("kind") or "")
    # the story's world, so culture / era stay consistent across its places (a Greek island keeps Greek pieces)
    world = " ".join([script.title or "", script.source or ""] + [p.look for p in getattr(script, "places", []) or []])
    mood_counts: dict[str, list[str]] = {}
    for b in script.all_beats():
        if b.place:
            mood_counts.setdefault(b.place, []).append(b.mood)
    sets: dict[str, dict] = {}

    def make(pid: str) -> dict:
        look = art.place_look(cfg, script, pid)
        place = script.place(pid)
        light = str(getattr(place, "light", "") or "")
        ms = mood_counts.get(pid, [])
        default_night = True if (kind == "ghost" or (ms and sum(m in ("night", "dread") for m in ms) * 2 >= len(ms))) else None
        kept = own.get(pid)
        if kept and kept.get("look") == look and kept.get("light", "") == light and kept.get("kind", "") == kind and kept.get("set") and kept.get("v") == COMPOSER_VERSION:
            return kept["set"]
        s = place_set(place, look, f"{slug}:{pid}", others, world, light=light, kind=kind, default_night=default_night)
        if not (place is not None and getattr(place, "set", None)):  # composed: try other seeds while it repeats a recent one
            for k in range(1, 8):
                if fingerprint(s) not in recent[-30:]:
                    break
                s = place_set(place, look, f"{slug}:{pid}:{k}", others, world, light=light, kind=kind, default_night=default_night)
        own[pid] = {"look": look, "light": light, "kind": kind, "set": s, "v": COMPOSER_VERSION}
        recent.append(fingerprint(s))
        return s

    last = None
    pages_waiting: list[dict] = []
    for b, o in zip(beats, out_beats):
        if o.get("page"):
            # the narrator's screen shows the scene just seen (or, before any scene, the first one coming up)
            if last:
                o["photoSet"] = last
            else:
                pages_waiting.append(o)
            continue
        if b.place == art.NARRATOR_ROOM:
            # the narrator's own room (when not shown as a bookshelf page): a vector study, never an AI picture
            if "_study" not in sets:
                from .vectorbg import compose
                study_look = ("a cozy old study room at night with tall bookshelves, a writing desk, a warm desk lamp and a window"
                              if kind == "ghost" else "a cozy old study room with tall bookshelves, a writing desk and a window")
                sets["_study"] = compose(study_look, f"{slug}:study", kind=kind)
            o["bgSet"] = sets["_study"]
            continue
        if b.place:
            if b.place not in sets:
                sets[b.place] = make(b.place)
            last = sets[b.place]
        if last:
            o["bgSet"] = last
            for w in pages_waiting:
                w["photoSet"] = last
            pages_waiting = []
    if own_p:
        own_p.parent.mkdir(parents=True, exist_ok=True)
        own_p.write_text(json.dumps(own, ensure_ascii=False, indent=1), encoding="utf-8")
    if lib_p:
        lib.setdefault("sets", {}).update({f"{slug}:{pid}": v["set"] for pid, v in own.items()})
        lib["recent"] = recent[-60:]
        lib_p.write_text(json.dumps(lib, ensure_ascii=False, indent=1), encoding="utf-8")


def add_ink(d: Path, out_beats: list[dict]) -> None:
    """[render] ink_bg (default on): backgrounds re-inked in the puppets' drawing language (stories/inkbg.py: near-black lines
    of the puppets' weight, flat fills, muted), cached next to the picture as <name>.ink.png. The original stays untouched."""
    from .inkbg import ink_pass
    from PIL import Image

    for p in sorted({o["bg"] for o in out_beats if o.get("bg") and not o.get("page") and not str(o["bg"]).endswith(".ink.png")}):
        src, dst = d / "public" / p, d / "public" / Path(p).with_suffix(".ink.png")
        if src.exists() and not dst.exists():
            ink_pass(Image.open(src)).save(dst)
    for o in out_beats:
        if o.get("bg") and not o.get("page") and not str(o["bg"]).endswith(".ink.png"):
            ink = Path(o["bg"]).with_suffix(".ink.png")
            if (d / "public" / ink).exists():
                o["bg"] = str(ink)


def add_depth(d: Path, out_beats: list[dict]) -> None:
    """2.5D backgrounds ([render] depth25d): a depth grid per background picture (cached next to it as <name>.depth.json),
    so the studio draws the painting as a depth mesh that gains parallax when the camera moves (studio DepthBg.tsx)."""
    from ..clips.cli import VENV_ALIGN

    pics = {o["bg"] for o in out_beats if o.get("bg") and not o.get("page")}
    todo = [p for p in sorted(pics) if not (d / "public" / Path(p).with_suffix(".depth.json")).exists()]
    if todo and VENV_ALIGN.exists():
        jp = d / "work" / "depth_jobs.json"
        jp.write_text(json.dumps([{"img": str(d / "public" / p), "out": str(d / "public" / Path(p).with_suffix(".depth.json"))} for p in todo]),
                      encoding="utf-8")  # fmt: skip
        log.info("độ sâu 2.5D: %d nền…", len(todo))
        r = subprocess.run([str(VENV_ALIGN), "-m", "bookvid.workers.depth_worker", str(jp)], cwd=ROOT, stderr=subprocess.DEVNULL)
        if r.returncode:
            log.warning("tính độ sâu lỗi — các nền này giữ dạng phẳng")
    for o in out_beats:
        dep = Path(o["bg"]).with_suffix(".depth.json") if o.get("bg") and not o.get("page") else None
        o["bgDepth"] = str(dep) if dep and (d / "public" / dep).exists() else None


def fmt_ts(sec: float) -> str:
    s = int(sec)
    return f"{s // 3600}:{s // 60 % 60:02d}:{s % 60:02d}" if s >= 3600 else f"{s // 60:02d}:{s % 60:02d}"


def write_texts(d: Path, script: StoryScript, tl: dict) -> None:
    out = d / "out"
    tags = " ".join(f"#{h}" for h in script.hashtags)
    chapters = [(0.0 if i == 0 else c["card"], c["title"]) for i, c in enumerate(tl["chapters"])]
    ok = len(chapters) >= 3 and all(b[0] - a[0] >= 10 for a, b in zip(chapters, chapters[1:]))
    lines = [script.title, "", script.description, ""]
    if ok:
        lines += ["⏱ Nội dung:"] + [f"{fmt_ts(t)} {title}" for t, title in chapters] + [""]
    lines += [f"📖 {script.source}" if script.source else "", "", tags]
    (out / "youtube.txt").write_text("\n".join(lines).strip() + "\n", encoding="utf-8")
    if script.short:
        stags = " ".join(f"#{h}" for h in (script.short.hashtags or script.hashtags))
        (out / "short.txt").write_text(f"{script.short.title}\n\n{script.short.description}\n\n{stags} #shorts\n{_music_credit(out.parent)}", encoding="utf-8")


def render_thumbs(rb: str, bundle: Path, out: Path, props_file: Path) -> None:
    """thumbnail.jpg (YouTube 16:9) + cover-short.jpg (YouTube Shorts 9:16, words at the top) + cover-tiktok.jpg (9:16
    laid out for TikTok: the profile grid crops to a centred 3:4 tile and the feed covers the right edge and the bottom,
    so words and faces sit inside that tile — user 2026-12-14). Covers are drawn natively, never a stretched 16:9."""
    import subprocess

    for comp, name in (("StoryThumb", "thumbnail.jpg"), ("StoryCover", "cover-short.jpg"), ("StoryCoverTT", "cover-tiktok.jpg")):
        # fonts come from Google Fonts at render time: give a slow network (VPN) 2 minutes, and one retry
        cmd = [rb, "still", str(bundle), comp, str(out / name), f"--props={props_file}", "--image-format=jpeg", "--jpeg-quality=94",
               "--timeout=120000", "--log=error"]  # fmt: skip
        if subprocess.run(cmd, cwd=STUDIO).returncode != 0 and subprocess.run(cmd, cwd=STUDIO).returncode != 0:
            log.warning("ảnh bìa %s lỗi", name)


def cmd_thumb(a: argparse.Namespace) -> None:
    """Re-render only the two thumbnails from the last make (story.json `thumb` edits are picked up)."""
    d = story_dir(a.slug)
    cfg, script = load_cfg(d), load_script(d)
    man = json.loads((d / "public" / "bg" / "manifest.json").read_text(encoding="utf-8"))
    bgs: dict[str, dict[str, str]] = {}
    for k, v in man.items():
        w, _, place = k.partition(":")
        bgs.setdefault(w, {})[place] = f"bg/{v['file']}"
    p = d / "work" / "props-long.json"
    if not p.exists():  # only the Short was made (`make --which short`): draw the covers from its scenes
        p = d / "work" / "props-short.json"
    props = json.loads(p.read_text(encoding="utf-8"))
    by_id = {b.id: b for b in script.long_beats() + (list(script.short.beats) if script.short else [])}
    objects = {by_id[o["id"]].object: o["object"] for o in props["beats"] if o.get("object") and o["id"] in by_id}
    if script.short and not (d / "out" / "short.txt").exists():
        stags = " ".join(f"#{h}" for h in (script.short.hashtags or script.hashtags))
        (d / "out" / "short.txt").write_text(f"{script.short.title}\n\n{script.short.description or script.description}\n\n{stags} #shorts\n{_music_credit(d)}", encoding="utf-8")
    props["meta"]["thumb"] = thumb_meta(cfg, script, bgs, objects, d)
    props["meta"]["narrator"] = narrator_kit(cfg, d)
    p.write_text(json.dumps(props, ensure_ascii=False, indent=1), encoding="utf-8")
    bundle = d / "work" / "bundle"
    ccli.run([ccli.remotion_bin(), "bundle", "src/index.ts", f"--public-dir={d / 'public'}", f"--out-dir={bundle}", "--log=error"], cwd=STUDIO)
    render_thumbs(ccli.remotion_bin(), bundle, d / "out", p)
    log.info("✔ %s", ", ".join(str((d / "out" / n).relative_to(ROOT)) for n in ("thumbnail.jpg", "cover-short.jpg", "cover-tiktok.jpg")))


def _repeat_check(mp4: Path) -> list[float]:
    """after a render: does the picture freeze or come back the same? (user 2026-12-14: "mới đầu vào đã lặp lại rồi").
    Two tiny grey frames a second, split into shots at the cuts; a shot that is near-identical to one 2–4 shots
    earlier (with a different one in between: A-B-A) is a repeat, a shot of >= 5 s is a hold. Calibrated on the
    16:07 dem-ca-lang render the user rejected. Logged in run.log for every video"""
    import subprocess

    import numpy as np

    w, h = 32, 18
    try:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", f"fps=2,scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
                             capture_output=True, timeout=900).stdout
    except Exception as e:  # noqa: BLE001
        log.info("  · kiểm tra lặp cảnh bỏ qua: %s", e)
        return []
    F = np.frombuffer(raw, np.uint8)[: len(raw) // (w * h) * w * h].reshape(-1, h, w).astype(np.float32)
    if len(F) < 4:
        return []
    step = np.abs(np.diff(F, axis=0)).mean(axis=(1, 2))
    cuts = [0] + [i + 1 for i, x in enumerate(step) if x > 10] + [len(F)]
    shots = [(a, b) for a, b in zip(cuts, cuts[1:]) if b > a]
    mid = [F[(a + b) // 2] for a, b in shots]
    diff = lambda x, y: float(np.abs(mid[x] - mid[y]).mean())  # noqa: E731
    rep = [shots[i][0] / 2 for i in range(2, len(shots))
           if diff(i, i - 1) > 15 and min(diff(i, i - k) for k in (2, 3, 4) if i - k >= 0) < 8]
    holds = [a / 2 for a, b in shots if b - a >= 10]
    mins = len(F) / 120
    t = lambda x: f"{int(x) // 60}:{int(x) % 60:02d}"  # noqa: E731
    log.info("  · lặp cảnh: %d lần quay lại khung cũ (%.1f/phút)%s · %d cảnh giữ ≥5 s%s", len(rep), len(rep) / max(mins, 0.1),
             f" [{', '.join(t(x) for x in rep[:8])}]" if rep else "", len(holds), f" [{', '.join(t(x) for x in holds[:8])}]" if holds else "")
    if len(rep) / max(mins, 0.1) > 1.5:
        log.info("  ⚠ hình lặp nhiều — kiểm tra máy quay (studio/src/three/cam3.ts) trước khi đăng")
    return rep


def step_render(d: Path, cfg: dict, script: StoryScript, props: dict[str, Path], timelines: dict[str, dict]) -> None:
    import subprocess

    rb = ccli.remotion_bin()
    bundle = d / "work" / "bundle"
    out = d / "out"
    out.mkdir(exist_ok=True)
    log.info("bundle…")
    ccli.run([rb, "bundle", "src/index.ts", f"--public-dir={d / 'public'}", f"--out-dir={bundle}", "--log=error"], cwd=STUDIO)
    comp = {"long": "StoryLong", "short": "StoryShort"}
    conc = int(cfg["render"]["concurrency"])
    # Chrome on the GPU (Metal via ANGLE): 6× faster than the default software GL (blend modes, gradients,
    # big images); same pixels. Measured on Tấm Cám: 300 frames 60 s → 10 s.
    gl = cfg["render"].get("gl", "angle")
    t0 = time.monotonic()
    if "long" in props:
        render_thumbs(rb, bundle, out, props["long"])
    # One video at a time (two parallel Chrome renders starved frames on a 32 GB M1 Pro), one retry each:
    # a production run is meant to finish unattended.
    failed = []
    for w, p in props.items():
        tmp = out / f".{w}.rendering.mp4"
        for attempt in (1, 2):
            log.info("render %s…%s", w, " (thử lại)" if attempt == 2 else "")
            # Remotion's own errors go to a file next to run.log: a failed render used to leave only "render lỗi" behind
            errlog = d / "work" / f"render-{w}.err.log"
            with errlog.open("w", encoding="utf-8") as ef:
                code = ccli.spawn([rb, "render", str(bundle), comp[w], str(tmp), f"--props={p}", f"--concurrency={conc}", "--codec=h264",
                                   "--crf=18", "--pixel-format=yuv420p", "--audio-codec=aac", "--audio-bitrate=192k", "--timeout=180000",
                                   f"--gl={gl}", "--log=error"], cwd=STUDIO, stderr=ef).wait()  # fmt: skip
            if code != 0:
                tail = [ln.strip() for ln in errlog.read_text(encoding="utf-8", errors="replace").splitlines() if ln.strip()][-12:]
                log.info("  ✖ render %s thoát mã %s%s", w, code, "".join(f"\n    {ln[:300]}" for ln in tail) or " (không có thông báo lỗi)")
            if code == 0:
                tmp.replace(out / f"{w}.mp4")
                log.info("✔ %s", (out / f"{w}.mp4").relative_to(ROOT))
                _repeat_check(out / f"{w}.mp4")
                break
            tmp.unlink(missing_ok=True)
        else:
            failed.append(w)
    if failed:
        raise StoryError(f"render lỗi: {failed}")
    if "long" in timelines:
        write_texts(d, script, timelines["long"])
    log.info("xuất %d video trong %.0fs", len(props), time.monotonic() - t0)


def keep_awake() -> None:
    """macOS idle-sleeps after a minute without input and then only wakes ~45 s every 15 min, which turned
    a 5-minute voice step into an hour. The web UI already wraps its jobs in caffeinate; do the same for CLI runs."""
    if sys.platform == "darwin" and shutil.which("caffeinate"):
        subprocess.Popen(["caffeinate", "-i", "-s", "-w", str(os.getpid())], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def _picture_gate(script, force: bool) -> None:
    """no video whose pictures do not follow its words (user 2026-12-14): every line must show what it says. A few
    leftovers are listed and let through; more stop the build before any voice / render time is spent"""
    from .quality import picture_notes

    notes = picture_notes(script)
    n = len(script.long_beats()) + (len(script.short.beats) if script.short else 0)
    for x in notes:
        log.info("  · %s", x)
    if len(notes) > max(3, round(n * 0.08)) and not force:
        raise StoryError(f"{len(notes)}/{n} câu hình chưa khớp lời (liệt kê ở trên) — sửa kịch bản bằng dòng '> …' rồi chạy lại "
                         "'story plain', hoặc thêm --force để vẫn render")
    if notes:
        log.info("── hình–lời: còn %d chỗ nhỏ (dưới ngưỡng), vẫn render", len(notes))


def _build(d: Path, a: argparse.Namespace, render: bool) -> dict[str, Path]:
    from .voice import build_track, finish_check, start_check

    keep_awake()

    cfg = load_cfg(d)
    script = load_script(d)
    if render:
        _picture_gate(script, bool(getattr(a, "force", False)))
    log.info("── voice")
    timelines = {w: build_track(d, cfg, script, w) for w in which_list(script)}
    check = start_check(d)  # Whisper re-listens on the CPU while the GPU draws
    log.info("── align")
    alignment = step_align(d, script, timelines)
    log.info("── images")
    try:
        bgs, sprites = step_art(d, cfg, script, getattr(a, "only", []) or [])
    except BaseException:
        if check:
            check[0].kill()
        raise
    if fixed := finish_check(d, cfg, script, check):
        log.info("── voice (đọc lại %d câu bị nuốt chữ)", len(fixed))
        ap = d / "work" / "alignment.json"
        al = json.loads(ap.read_text(encoding="utf-8"))
        ap.write_text(json.dumps({k: v for k, v in al.items() if k not in fixed}, ensure_ascii=False, indent=1), encoding="utf-8")
        timelines = {w: build_track(d, cfg, script, w) for w in which_list(script)}
        alignment = step_align(d, script, timelines)
    from . import sfx as sfx_mod

    sfx_by_which = {
        w: sfx_mod.prepare_story_sfx(d, cfg, script, w, timelines[w], alignment, beats_of(script, w), TRACK)
        for w in timelines
    }
    music = step_music(d, cfg, timelines, script, sfx_by_which)  # after the sounds: the Short's music drops on the punch sounds
    props = {w: step_props(d, cfg, script, w, timelines[w], alignment, bgs, sprites, music[w], sfx_by_which[w]) for w in timelines}
    if render:
        _camera_gate(d, props, bool(getattr(a, "force", False)))
        log.info("── render")
        step_render(d, cfg, script, props, timelines)
    return props


def _camera_gate(d: Path, props: dict, force: bool) -> None:
    """Before the render: the real camera on the real sets (studio/scripts/camcheck.ts, < 1 s). Stops the make when the
    picture would come back the same (user 2026-12-14: "những lần sau thì lại sai à"): the same close framing again within
    3 cuts too often, or reverse angles possible in most lines but hardly ever taken (every close-up the same house
    behind). Calibrated on dem-ca-lang: the rejected renders had no reverse shots at all; the fixed camera 0.85 aba/min,
    ~30 % reverse. --force renders anyway."""
    import subprocess

    js = (d / "work" / ".camcheck.js").resolve()
    src = [STUDIO / "scripts" / "camcheck.ts", *(STUDIO / "src" / "three").glob("*.ts"), STUDIO / "src" / "story" / "revOk.ts"]
    if not js.exists() or js.stat().st_mtime < max(f.stat().st_mtime for f in src if f.exists()):
        r = subprocess.run(["npx", "esbuild", "scripts/camcheck.ts", "--bundle", "--platform=node", f"--outfile={js}", "--log-level=error",
                            "--loader:.png=empty", "--loader:.jpg=empty", "--loader:.svg=empty"], cwd=STUDIO, capture_output=True, text=True)
        if r.returncode != 0:
            log.warning("kiểm tra máy quay: không dựng được (%s) — bỏ qua", r.stderr.strip()[:160])
            return
    bad = []
    for w, pp in props.items():
        r = subprocess.run(["node", str(js), str(Path(pp).resolve())], capture_output=True, text=True, timeout=120)
        if r.returncode != 0 or not r.stdout.strip():
            log.warning("kiểm tra máy quay %s lỗi: %s", w, r.stderr.strip()[:160])
            continue
        o = json.loads(r.stdout.strip().splitlines()[-1])
        rev = o.get("revShare")
        log.info("── máy quay %s: %d cắt · lặp khung %.2f/phút%s · góc ngược %s", w, o["cuts"], o["abaPerMin"],
                 f" {o['abaAt']}" if o["aba"] else "", "—" if rev is None else f"{round(rev * 100)}%")
        if o["abaPerMin"] > 1.5:
            bad.append(f"{w}: lặp khung {o['abaPerMin']}/phút ở {o['abaAt']}")
        if o["lines3d"] and o["revLines"] >= 0.3 * o["lines3d"] and o["closeInRevLines"] >= 6 and (rev or 0) < 0.1:
            bad.append(f"{w}: hầu như không có góc quay ngược ({round((rev or 0) * 100)}%) — cận cảnh nào cũng cùng một hậu cảnh")
    if bad:
        msg = "máy quay sẽ lặp hình: " + "; ".join(bad) + " — sửa studio/src/three/cam3.ts (hoặc --force để vẫn render)"
        if not force:
            raise StoryError(msg)
        log.warning(msg)


def cmd_make(a: argparse.Namespace) -> None:
    global ONLY_WHICH
    if getattr(a, "which", "all") != "all":
        ONLY_WHICH = (a.which,)
    d = story_dir(a.slug)
    with ccli.production(d):
        _build(d, a, render=True)


def cmd_images(a: argparse.Namespace) -> None:
    d = story_dir(a.slug)
    keep_awake()
    with ccli.production(d):
        log.info("── images")
        step_art(d, load_cfg(d), load_script(d), a.only)


def cmd_preview(a: argparse.Namespace) -> None:
    d = story_dir(a.slug)
    a.only = []
    with ccli.production(d):
        _build(d, a, render=False)
    ccli.run([ccli.remotion_bin(), "studio", "src/index.ts", f"--public-dir={d / 'public'}"], cwd=STUDIO)


def _silence(path: Path, seconds: float) -> None:
    """a silent 16-bit mono WAV (no ffmpeg needed)"""
    import wave

    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(16000)
        w.writeframes(b"\x00\x00" * int(16000 * max(1.0, seconds)))


def draft_timeline(cfg: dict, script: StoryScript, which: str) -> tuple[dict, dict]:
    """A timeline + word alignment estimated from the text (words per minute), for a draft without any voice."""
    wpm = float(cfg["pacing"]["words_per_minute"])
    beats = beats_of(script, which)
    tl_beats, alignment, t = [], {}, 0.0
    for i, b in enumerate(beats):
        words = [w for w in re.split(r"\s+", b.line.strip()) if w]
        speak = max(1.4, len(words) * 60.0 / wpm)
        gap = 0.25 if i and beats[i - 1].speaker == b.speaker else 0.45
        if b.pause:
            gap += 0.6
        start = t + (gap if i else 0.2)
        end = start + speak
        tl_beats.append({"id": b.id, "start": round(start, 3), "end": round(end, 3), "visual_end": round(end + 0.35, 3)})
        step = speak / max(1, len(words))
        alignment[b.id] = {"words": [{"text": w, "start": round(k * step, 3), "end": round((k + 1) * step, 3)} for k, w in enumerate(words)]}
        t = end
    for k in range(len(tl_beats) - 1):  # each picture stays until the next one starts
        tl_beats[k]["visual_end"] = tl_beats[k + 1]["start"]
    return {"beats": tl_beats, "duration": round(t + 0.8, 3), "chapters": []}, alignment


def cmd_draft(a: argparse.Namespace) -> None:
    """Silent draft: timings from the text, vector sets (no AI pictures), no voice / ffmpeg — straight to a video to check
    the staging, the sets and the camera. out/draft-<which>.mp4"""
    d = story_dir(a.slug)
    cfg = load_cfg(d)
    cfg["image"]["bg_mode"] = "vector"
    if getattr(a, "look", ""):
        cfg.setdefault("render", {})["look"] = a.look
    script = load_script(d)
    whiches = [w for w in which_list(script) if getattr(a, "which", "all") in ("all", w)]
    rb = ccli.remotion_bin()
    out = d / "out"
    out.mkdir(exist_ok=True)
    bundle = d / "work" / "bundle-draft"
    props: dict[str, Path] = {}
    for w in whiches:
        tl, alignment = draft_timeline(cfg, script, w)
        p = step_props(d, cfg, script, w, tl, alignment, {}, {}, None, None)
        pr = json.loads(p.read_text(encoding="utf-8"))
        _silence(d / "public" / "audio" / f"draft-{w}.wav", tl["duration"])
        pr["audio"] = f"audio/draft-{w}.wav"
        dp = d / "work" / f"props-draft-{w}.json"
        dp.write_text(json.dumps(pr, ensure_ascii=False), encoding="utf-8")
        props[w] = dp
    log.info("bundle…")
    ccli.run([rb, "bundle", "src/index.ts", f"--public-dir={d / 'public'}", f"--out-dir={bundle}", "--log=error"], cwd=STUDIO)
    comp = {"long": "StoryLong", "short": "StoryShort"}
    for w, p in props.items():
        if getattr(a, "frame", None) is not None:
            png = out / f"draft-{w}.png"
            ccli.run([rb, "still", str(bundle), comp[w], str(png), f"--props={p}", f"--frame={int(a.frame)}", "--gl=angle", "--log=error", "--timeout=120000"], cwd=STUDIO)
            log.info("✔ %s", png.relative_to(ROOT))
            continue
        log.info("render nháp %s…", w)
        tmp = out / f".draft-{w}.rendering.mp4"
        code = ccli.spawn([rb, "render", str(bundle), comp[w], str(tmp), f"--props={p}", f"--concurrency={int(cfg['render']['concurrency'])}",
                           "--codec=h264", "--crf=20", "--pixel-format=yuv420p", "--timeout=120000", "--gl=angle", "--log=error"], cwd=STUDIO).wait()
        if code != 0:
            tmp.unlink(missing_ok=True)
            raise StoryError(f"render nháp lỗi ({w})")
        tmp.replace(out / f"draft-{w}.mp4")
        log.info("✔ %s", (out / f"draft-{w}.mp4").relative_to(ROOT))


def cmd_board(a: argparse.Namespace) -> None:
    """Storyboard sheet: one picture per line (the beat's middle frame) with the line under it, to check that every line
    shows what it says BEFORE voicing and rendering. Without a finished make (or with --draft) the timings are estimated
    from the text, as for `draft`. out/board-<which>-NN.jpg"""
    from PIL import Image, ImageDraw, ImageFont

    d = story_dir(a.slug)
    cfg = load_cfg(d)
    script = load_script(d)
    w = getattr(a, "which", "long") or "long"
    if w not in which_list(script):
        raise StoryError(f"kịch bản không có video {w}")
    out = d / "out"
    out.mkdir(exist_ok=True)
    pp = d / "work" / f"props-{w}.json"
    if getattr(a, "draft", False) or not pp.exists():
        cfg["image"]["bg_mode"] = "vector"
        tl, alignment = draft_timeline(cfg, script, w)
        p = step_props(d, cfg, script, w, tl, alignment, {}, {}, None, None)
        pr = json.loads(p.read_text(encoding="utf-8"))
        _silence(d / "public" / "audio" / f"draft-{w}.wav", tl["duration"])
        pr["audio"] = f"audio/draft-{w}.wav"
        pp = d / "work" / f"props-board-{w}.json"
        pp.write_text(json.dumps(pr, ensure_ascii=False), encoding="utf-8")
    props = json.loads(pp.read_text(encoding="utf-8"))
    fps = int(props["meta"].get("fps", 30))
    pbeats = props["beats"]
    # the middle of the line, a little after it: the hit / the action has started
    frames = [int(round((b["start"] + 0.6 * max(0.1, b["end"] - b["start"])) * fps)) for b in pbeats]
    rb = ccli.remotion_bin()
    bundle = d / "work" / "bundle-board"
    log.info("bundle…")
    ccli.run([rb, "bundle", "src/index.ts", f"--public-dir={d / 'public'}", f"--out-dir={bundle}", "--log=error"], cwd=STUDIO)
    shots = d / "work" / f"board-{w}"
    shutil.rmtree(shots, ignore_errors=True)
    fj = d / "work" / f"board-{w}-frames.json"
    fj.write_text(json.dumps(frames), encoding="utf-8")
    log.info("chụp %d khung hình…", len(frames))
    comp = {"long": "StoryLong", "short": "StoryShort"}[w]
    ccli.run(["node", "scripts/board.mjs", str(bundle), comp, str(pp), str(shots), str(fj), "0.34" if w == "long" else "0.3"], cwd=STUDIO)
    lines = {b.id: b for b in beats_of(script, w)}
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Unicode.ttf", 17)
        small = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Unicode.ttf", 14)
    except OSError:
        font = small = ImageFont.load_default()
    pics = sorted(shots.glob("f*.jpg"))
    if not pics:
        raise StoryError("không chụp được khung hình nào")
    cw, ch = Image.open(pics[0]).size
    cols, rows = (3, 5) if w == "long" else (5, 2)
    tx = 96  # text band under each picture
    per = cols * rows
    for pg in range(0, len(pics), per):
        sheet = Image.new("RGB", (cols * (cw + 12) + 12, rows * (ch + tx + 12) + 12), "#F4F1EA")
        dr = ImageDraw.Draw(sheet)
        for i, pic in enumerate(pics[pg:pg + per]):
            k = pg + i
            x, y = 12 + (i % cols) * (cw + 12), 12 + (i // cols) * (ch + tx + 12)
            sheet.paste(Image.open(pic), (x, y))
            pb = pbeats[k]
            sb = lines.get(pb["id"])
            who = "Người kể" if pb.get("speaker") in (None, "", NARRATOR) else pb["speaker"]
            tag = f"{pb['id']} · {who} · {pb.get('shot', '')}" + (f" · {sb.object}" if sb and sb.object else "")
            dr.text((x, y + ch + 4), tag, fill="#8A4B2A", font=small)
            text = sb.line if sb else ""
            row, rows_txt = "", []
            for word in text.split():
                if dr.textlength(row + " " + word, font=font) > cw - 4:
                    rows_txt.append(row)
                    row = word
                else:
                    row = (row + " " + word).strip()
            rows_txt.append(row)
            for j, r in enumerate(rows_txt[:4]):
                dr.text((x, y + ch + 22 + j * 18), r, fill="#1E1616", font=font)
        dst = out / f"board-{w}-{pg // per + 1:02d}.jpg"
        sheet.save(dst, quality=86)
        log.info("✔ %s", dst.relative_to(ROOT))


def ai_prompt(topic: str, minutes: float, kind: str = "") -> str:
    """the short prompt to paste into any AI chat: it writes the story in the plain format, the code does the pictures.
    A kind with its own voice (bookvid/stories/giong_<kind>.txt, e.g. tuoitho = hài bựa, 2026-12-14) adds that block
    before the example, so every script of that kind is told the same way"""
    t = (Path(__file__).with_name("ai_prompt.txt")).read_text(encoding="utf-8")
    g = Path(__file__).with_name(f"giong_{kind}.txt") if kind else None
    if g and g.exists():
        t = t.replace("━━━━━━━━ VÍ DỤ NGẮN", g.read_text(encoding="utf-8").rstrip() + "\n\n━━━━━━━━ VÍ DỤ NGẮN", 1)
    m = max(1.0, float(minutes))
    return t.replace("{DE_TAI}", topic.strip() or "(tự chọn một chuyện làng quê vui, có bí ẩn nhỏ)").replace("{PHUT}", f"{m:g}").replace("{TU}", str(round(m * 235 / 50) * 50))


def cmd_aiprompt(a: argparse.Namespace) -> None:
    text = ai_prompt(" ".join(a.topic), a.phut, a.kind)
    out = ROOT / "prompt-kich-ban-ai.txt"
    out.write_text(text, encoding="utf-8")
    log.info("✔ %s%s — dán vào AI, lấy kịch bản trả về rồi: python3 -m bookvid story plain <slug> <file>", out.relative_to(ROOT),
             " (đã copy vào clipboard)" if ccli.clipboard(text) else "")


def cmd_plain(a: argparse.Namespace) -> None:
    """Import a script written by hand in the plain Vietnamese format (stories/plainscript.py)."""
    from .plainscript import plain_to_script

    d = story_dir(a.slug)
    text = Path(a.file).read_text(encoding="utf-8") if a.file else sys.stdin.read()
    script, notes = plain_to_script(text)
    (d / "script.txt").write_text(text, encoding="utf-8")
    store(d, script)
    from .quality import picture_notes, short_notes
    L = load_cfg(d).get("length", {})
    sn = short_notes(script, float(L.get("short_min_seconds", 50)), float(L.get("short_max_seconds", 110)),
                     float(load_cfg(d).get("pacing", {}).get("words_per_minute", 235)))
    for n in notes + picture_notes(script) + sn:
        log.info("· %s", n)
    log.info("✔ %d câu (%d short)", len(script.long_beats()), len(script.short.beats) if script.short else 0)


def register(sub: argparse._SubParsersAction) -> None:
    p = sub.add_parser("story", help="truyện dân gian / văn học kể kiểu hoạt hình (video dài + short)", description=__doc__,
                       formatter_class=argparse.RawDescriptionHelpFormatter)  # fmt: skip
    cs = p.add_subparsers(dest="story_cmd", required=True)
    s = cs.add_parser("new", help="tạo stories/<slug>")
    s.add_argument("slug")
    s.add_argument("--title", required=True)
    s.add_argument("--author", default="")
    s.add_argument("--kind", default="", help="folk | literature | history | ghost (tracks: us = ghost | legend | true, jp/kr = drama); default = the first")
    s.add_argument("--pov", default="", help="kể theo góc nhìn nhân vật này (vd phản diện: \"Phú Ông\")")
    s.set_defaults(fn=cmd_new)
    s = cs.add_parser("prompt", help="tạo prompt.txt để dán vào AI bất kỳ")
    s.add_argument("slug")
    s.set_defaults(fn=cmd_prompt)
    s = cs.add_parser("import", help="nhập câu trả lời của AI → story.json")
    s.add_argument("slug")
    s.add_argument("file", nargs="?", default="")
    s.add_argument("--make", action="store_true", help="nhập xong làm video luôn")
    s.set_defaults(fn=cmd_import)
    s = cs.add_parser("thumb", help="vẽ lại ảnh bìa (YouTube + TikTok) từ lần make gần nhất")
    s.add_argument("slug")
    s.set_defaults(fn=cmd_thumb)
    s = cs.add_parser("draft", help="bản nháp không giọng: thời gian ước từ chữ, bối cảnh vector/3D → out/draft-*.mp4")
    s.add_argument("slug")
    s.add_argument("--which", choices=["all", "long", "short"], default="all")
    s.add_argument("--look", default="", help="2d | 2.5d | 3d (mặc định: theo stories.toml)")
    s.add_argument("--frame", type=int, default=None, help="chỉ chụp 1 khung hình (png) thay vì render video")
    s.set_defaults(fn=cmd_draft)
    s = cs.add_parser("board", help="bảng phân cảnh: mỗi câu một khung hình + lời, để duyệt trước khi thu giọng / render")
    s.add_argument("slug")
    s.add_argument("--which", choices=["long", "short"], default="long")
    s.add_argument("--draft", action="store_true", help="ước thời gian từ chữ (bỏ qua bản make đã có)")
    s.set_defaults(fn=cmd_board)
    s = cs.add_parser("aiprompt", help="prompt ngắn để dán vào AI bất kỳ: AI viết kịch bản dạng chữ, code tự lo hình")
    s.add_argument("topic", nargs="*", help="đề tài (bỏ trống: AI tự chọn)")
    s.add_argument("--phut", type=float, default=8.5, help="độ dài truyện chính, phút (mặc định 8.5: truyện 7–10 phút)")
    s.add_argument("--kind", default="", help="tuoitho = tuổi thơ, giọng hài bựa (bookvid/stories/giong_tuoitho.txt)")
    s.set_defaults(fn=cmd_aiprompt)
    s = cs.add_parser("plain", help="nhập kịch bản viết tay dạng văn bản đơn giản (xem stories/plainscript.py)")
    s.add_argument("slug")
    s.add_argument("file", nargs="?", default="")
    s.set_defaults(fn=cmd_plain)
    for name, fn, h in (("make", cmd_make, "voice → align → hình → render (video dài + short)"),
                        ("images", cmd_images, "vẽ nền + nhân vật"),
                        ("preview", cmd_preview, "mở Remotion Studio")):  # fmt: skip
        s = cs.add_parser(name, help=h)
        s.add_argument("slug")
        s.add_argument("--only", nargs="*", default=[], help="id câu cần vẽ lại hình (vd b012 s03)")
        if name == "make":
            s.add_argument("--which", choices=["all", "long", "short"], default="all", help="chỉ làm video dài / short (thử nhanh)")
            s.add_argument("--force", action="store_true", help="render dù hình còn lệch lời (bỏ qua kiểm tra hình–lời)")
        s.set_defaults(fn=fn)
