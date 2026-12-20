"""bookvid — Vietnamese stickman book-review videos for TikTok (9:16) + YouTube (16:9).

    .venv/bin/python -m bookvid new atomic-habits --title "Atomic Habits" --author "James Clear"
    # ... write your reading notes in books/atomic-habits/notes.md ...
    .venv/bin/python -m bookvid script atomic-habits          # Claude drafts script.json (+ script.md to read)
    .venv/bin/python -m bookvid revise atomic-habits "Hook mạnh hơn, bỏ section 4"
    .venv/bin/python -m bookvid make atomic-habits            # voice → align → images → props → render ×2
    .venv/bin/python -m bookvid preview atomic-habits         # Remotion Studio with this book loaded

Each step is cached/resumable; `make` only redoes what changed.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
import os
import shutil
import subprocess
import sys
import time
import tomllib
from pathlib import Path

# `--track us|jp|kr` (anywhere on the command line): run the story commands for that foreign-market track (bookvid/tracks).
TRACK = ""
if "--track" in sys.argv[:-1]:
    _i = sys.argv.index("--track")
    TRACK = sys.argv[_i + 1]
    del sys.argv[_i : _i + 2]

from .schema import Script, ScriptError

ROOT = Path(__file__).resolve().parent.parent
BOOKS = ROOT / "books"
STUDIO = ROOT / "studio"
VENV_ALIGN = ROOT / ".venv-align" / "bin" / "python"
VENV_IMG = ROOT / ".venv-img" / "bin" / "python"
# hf_xet transfers stall on this network; plain HTTP works. Applies to every child process.
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

log = logging.getLogger("bookvid")


class CliError(RuntimeError):
    pass


# ── config ──────────────────────────────────────────────────────────────────
def deep_merge(a: dict, b: dict) -> dict:
    out = dict(a)
    for k, v in b.items():
        out[k] = deep_merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def load_cfg(book: Path | None) -> dict:
    cfg = tomllib.loads((ROOT / "bookvid.toml").read_text(encoding="utf-8"))
    if (ROOT / "settings.json").exists():  # written by the web UI (Cài đặt)
        cfg = deep_merge(cfg, json.loads((ROOT / "settings.json").read_text(encoding="utf-8")))
    if book and (book / "book.toml").exists():
        cfg = deep_merge(cfg, tomllib.loads((book / "book.toml").read_text(encoding="utf-8")))
    # House style is locked: whatever settings.json / book.toml say, style + character template
    # always come from bookvid.toml so every video keeps the same stick-figure look.
    base_img = tomllib.loads((ROOT / "bookvid.toml").read_text(encoding="utf-8"))["image"]
    cfg["image"]["style"] = base_img["style"]
    cfg["image"]["person_style"] = base_img.get("person_style", "")
    cfg["image"]["narrator"] = base_img["narrator"]
    cfg["image"]["narrator_child"] = base_img["narrator_child"]
    cfg["image"]["composition_wide"] = base_img.get("composition_wide", "")
    ref = cfg["voice"].get("ref_audio", "")
    if ref and not Path(ref).is_absolute():
        cfg["voice"]["ref_audio"] = str(ROOT / ref)
    mp = Path(cfg["image"]["model_path"])
    cfg["image"]["model_path"] = str(mp if mp.is_absolute() else ROOT / mp)
    return cfg


def book_dir(slug: str, must_exist: bool = True) -> Path:
    d = BOOKS / slug
    if must_exist and not d.exists():
        raise CliError(f"book '{slug}' not found — create it with: python -m bookvid new {slug}")
    return d


def load_script(d: Path) -> Script:
    """script.json is the source of truth, but if you edited script.md by hand afterwards,
    that edit wins (it is re-imported and script.json regenerated)."""
    from .scriptio import parse_any

    p, md = d / "script.json", d / "script.md"
    if md.exists() and (not p.exists() or md.stat().st_mtime > p.stat().st_mtime + 1):
        log.info("script.md changed → importing it")
        try:
            script = parse_any(md.read_text(encoding="utf-8"))
        except ScriptError as e:
            raise CliError(f"script.md invalid → {e}") from e
        save_script(d, script, load_cfg(d))
        return script
    if not p.exists():
        raise CliError(
            f"no script yet — run `python -m bookvid prompt {d.name}`, paste prompt.txt into any AI, "
            f"save the answer and run `python -m bookvid import {d.name} <file>`"
        )
    try:
        return Script.load(p)
    except ScriptError as e:
        raise CliError(f"script.json invalid → {e}") from e


def run(cmd: list[str], **kw) -> None:
    log.debug("$ %s", " ".join(map(str, cmd)))
    r = subprocess.run(cmd, **kw)
    if r.returncode != 0:
        raise CliError(f"command failed ({r.returncode}): {' '.join(map(str, cmd[:4]))} …")


# ── commands ────────────────────────────────────────────────────────────────
NOTES_TEMPLATE = """# Ghi chú đọc sách: {title} — {author}

<!-- Viết tự do: ý chính, câu trích bạn thích, ví dụ, quan điểm riêng của bạn.
     Càng cụ thể, kịch bản càng "có hồn" và càng ít bịa. -->

## Cảm xúc của tôi (mở đầu & kết video dùng phần này — viết thật lòng)
- Lần đầu đọc cuốn này là khi nào, trong hoàn cảnh nào?
- Đoạn/câu nào khiến tôi dừng lại, xúc động, hay thay đổi suy nghĩ?
- Đọc xong tôi đã thay đổi điều gì?

## Trích đoạn / nội dung lấy từ sách (AI CHỈ được dùng thông tin trong ghi chú này)
- Chép lại các đoạn, câu, chi tiết, con số quan trọng từ sách.

## Vì sao cuốn sách này đáng đọc

## Ý tưởng cốt lõi
-

## Ví dụ / câu chuyện trong sách
-

## Quan điểm của tôi / điều tôi không đồng ý

## Áp dụng thế nào
-
"""


def cmd_new(a: argparse.Namespace) -> None:
    d = book_dir(a.slug, must_exist=False)
    if d.exists():
        raise CliError(f"{d.relative_to(ROOT)} already exists")
    (d / "public" / "images").mkdir(parents=True)
    (d / "notes.md").write_text(NOTES_TEMPLATE.format(title=a.title, author=a.author), encoding="utf-8")
    (d / "book.toml").write_text(
        f'title = "{a.title}"\nauthor = "{a.author}"\n\n# Per-book overrides of bookvid.toml, e.g.:\n# [llm]\n# min_minutes = 5\n# max_minutes = 10\n'
        '\n[image]\nframing = "wide"   # people drawn smaller in the frame (bookvid.toml composition_wide)\n',
        encoding="utf-8",
    )
    log.info("created %s — now write your notes in %s", d.relative_to(ROOT), (d / "notes.md").relative_to(ROOT))


def cmd_script(a: argparse.Namespace) -> None:
    from . import llm

    d = book_dir(a.slug)
    cfg = load_cfg(d)
    notes = (d / "notes.md").read_text(encoding="utf-8")
    if len(notes.split()) < 80:
        log.warning("notes.md is very short — the script will lean on general knowledge of the book")
    if (d / "script.json").exists() and not a.force:
        raise CliError("script.json exists — use `revise`, or --force to overwrite")
    script = llm.write_script(
        model=cfg["llm"]["model"],
        notes=notes,
        title=cfg.get("title", a.slug),
        author=cfg.get("author", ""),
        min_minutes=float(cfg["llm"]["min_minutes"]),
        max_minutes=float(cfg["llm"]["max_minutes"]),
        wpm=int(cfg["pacing"]["words_per_minute"]),
        main_character="",
    )
    save_script(d, script, cfg)


def cmd_revise(a: argparse.Namespace) -> None:
    from . import llm

    d = book_dir(a.slug)
    cfg = load_cfg(d)
    feedback = Path(a.feedback[1:]).read_text(encoding="utf-8") if a.feedback.startswith("@") else a.feedback
    old = load_script(d)
    backup = d / "work" / f"script.{time.strftime('%Y%m%d-%H%M%S')}.json"
    backup.parent.mkdir(exist_ok=True)
    old.save(backup)
    script = llm.revise_script(
        model=cfg["llm"]["model"], script=old, feedback=feedback, main_character=""
    )
    save_script(d, script, cfg)
    log.info("previous version kept at %s", backup.relative_to(ROOT))


def save_script(d: Path, script: Script, cfg: dict) -> None:
    from .scriptio import to_markdown

    script.save(d / "script.json")
    md = d / "script.md"
    md.write_text(to_markdown(script), encoding="utf-8")
    st = (d / "script.json").stat()
    os.utime(md, (st.st_atime, st.st_mtime))  # same mtime → not mistaken for a manual edit
    words = script.word_count()
    est = words / int(cfg["pacing"]["words_per_minute"])
    log.info(
        "script.json: %d sections, %d beats, %d words (~%.1f min). Review: %s",
        len(script.sections), len(script.beats()), words, est, (d / "script.md").relative_to(ROOT),
    )  # fmt: skip


def cmd_prompt(a: argparse.Namespace) -> None:
    from .scriptio import build_prompt

    d = book_dir(a.slug)
    cfg = load_cfg(d)
    notes = (d / "notes.md").read_text(encoding="utf-8")
    if len(notes.split()) < 80:
        log.warning("notes.md còn ngắn — AI sẽ dựa nhiều vào hiểu biết chung về cuốn sách (dễ bịa hơn)")
    text = build_prompt(
        notes=notes,
        title=cfg.get("title", a.slug),
        author=cfg.get("author", ""),
        min_minutes=float(cfg["llm"]["min_minutes"]),
        max_minutes=float(cfg["llm"]["max_minutes"]),
        wpm=int(cfg["pacing"]["words_per_minute"]),
        main_character="",
    )
    out = d / "prompt.txt"
    out.write_text(text, encoding="utf-8")
    copied = subprocess.run(["pbcopy"], input=text.encode(), capture_output=True).returncode == 0 if sys.platform == "darwin" else False
    log.info("✔ %s (%d ký tự)%s", out.relative_to(ROOT), len(text), " — đã copy vào clipboard" if copied else "")
    log.info("→ Dán vào Gemini/ChatGPT/…, lưu câu trả lời thành books/%s/answer.txt, rồi chạy: python -m bookvid import %s", a.slug, a.slug)


def cmd_import(a: argparse.Namespace) -> None:
    from .scriptio import check_duration, fix_prompt, parse_any

    d = book_dir(a.slug)
    src = Path(a.file) if a.file else d / "answer.txt"
    if not src.exists():
        raise CliError(f"{src} not found")
    cfg = load_cfg(d)
    try:
        script = parse_any(src.read_text(encoding="utf-8"))
        too = check_duration(script, float(cfg["llm"]["min_minutes"]), float(cfg["llm"]["max_minutes"]),
                             int(cfg["pacing"]["words_per_minute"]))  # fmt: skip
        if too:
            raise ScriptError(too)
    except ScriptError as e:
        fix = d / "fix_prompt.txt"
        fix.write_text(fix_prompt(str(e)), encoding="utf-8")
        if sys.platform == "darwin":
            subprocess.run(["pbcopy"], input=fix_prompt(str(e)).encode(), capture_output=True)
        raise CliError(
            f"kịch bản lỗi: {e}\n   → Prompt sửa lỗi đã lưu ở {fix.relative_to(ROOT)} (và clipboard): dán lại cho AI, "
            f"lưu câu trả lời mới rồi import lại."
        ) from e
    for f in script.fixes:
        log.info("  tự sửa %s", f)
    if (d / "script.json").exists():
        backup = d / "work" / f"script.{time.strftime('%Y%m%d-%H%M%S')}.json"
        backup.parent.mkdir(exist_ok=True)
        (d / "script.json").replace(backup)
        log.info("bản cũ lưu ở %s", backup.relative_to(ROOT))
    save_script(d, script, load_cfg(d))
    if getattr(a, "make", False):
        log.info("── auto: không duyệt tay, làm video luôn")
        a.formats, a.only = "", []
        cmd_make(a)


def cmd_voice(a: argparse.Namespace) -> None:
    from .voice import build_voice

    d = book_dir(a.slug)
    build_voice(load_script(d), d, load_cfg(d))


def cmd_align(a: argparse.Namespace) -> None:
    d = book_dir(a.slug)
    script = load_script(d)
    tl_path = d / "work" / "timeline.json"
    if not tl_path.exists():
        raise CliError("timeline.json missing — run `voice` first")
    timeline = json.loads(tl_path.read_text(encoding="utf-8"))
    clips = {b["id"]: b["clip"] for b in timeline["beats"]}
    out = d / "work" / "alignment.json"
    cached = json.loads(out.read_text(encoding="utf-8")) if out.exists() else {}
    # Re-align only beats whose clip changed (clip filename embeds the text+voice hash).
    jobs = [
        {"id": b.id, "wav": clips[b.id], "text": b.narration}
        for _, b in script.beats()
        if cached.get(b.id, {}).get("clip") != clips[b.id]
    ]
    if jobs:
        if not VENV_ALIGN.exists():
            raise CliError(".venv-align missing — see README (alignment environment)")
        jobs_path = d / "work" / "align_jobs.json"
        part = d / "work" / "alignment.part.json"
        jobs_path.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
        log.info("aligning %d clip(s)…", len(jobs))
        run([str(VENV_ALIGN), "-m", "bookvid.workers.align_worker", str(jobs_path), str(part)], cwd=ROOT)
        new = json.loads(part.read_text(encoding="utf-8"))
        for j in jobs:
            new[j["id"]]["clip"] = j["wav"]
        cached.update(new)
        part.unlink()
    valid = {b.id for _, b in script.beats()}
    cached = {k: v for k, v in cached.items() if k in valid}
    out.write_text(json.dumps(cached, ensure_ascii=False, indent=1), encoding="utf-8")
    fallback = [k for k, v in cached.items() if v["method"] != "aligned"]
    if fallback:
        log.warning("%d beat(s) used proportional timing: %s", len(fallback), ", ".join(fallback))


_PERSON_RE = None


def image_prompt(cfg: dict, prompt: str, characters: list | tuple = ()) -> str:
    """Locked house style + character designs + scene.

    - "the narrator" → the channel's locked narrator design (identical in every video).
    - Story characters are declared ONCE in script.characters; whenever a scene mentions a
      character's name, that character's fixed `look` is attached here — so a character can never
      drift between frames (the script writer only names them, never re-describes them).
    - Stick-figure person style is only attached when the scene actually contains characters
      or people, so object/landscape scenes won't hallucinate extra stick figures.
    """
    import re as _re

    global _PERSON_RE
    if _PERSON_RE is None:
        _PERSON_RE = _re.compile(
            r"\b(person|people|man|men|woman|women|child|children|kid|kids|boy|boys|girl|girls|"
            r"crowd|someone|anyone|everyone|figure|figures|stickman|stickmen|character|characters|"
            r"passenger|passengers|driver|drivers|worker|workers|student|students|teacher|teachers|"
            r"friend|friends|family|human|humans|stranger|strangers|audience|spectator|spectators|"
            r"pilot|aviator|king|prince|narrator)\b"
        )

    style = " ".join(cfg["image"]["style"].split())
    low = prompt.lower()
    designs: list[str] = []
    if "narrator as a small child" in low or "narrator as a child" in low:
        designs.append(" ".join(cfg["image"]["narrator_child"].split()))
    elif "narrator" in low:
        designs.append(" ".join(cfg["image"]["narrator"].split()))
    generic_nouns = {"man", "woman", "boy", "girl", "child", "kid", "person", "friend", "figure"}
    tail_counts: dict[str, int] = {}
    for c in characters:
        tail = c.name.split()[-1].lower()
        tail_counts[tail] = tail_counts.get(tail, 0) + 1

    for c in characters:
        cname = c.name.lower()
        matched_char = bool(_re.search(rf"(?<![\w]){_re.escape(cname)}(?![\w])", low))
        if not matched_char and cname.startswith("the "):
            core = cname[4:]
            matched_char = bool(_re.search(rf"\bthe\s+(?:\w+\s+){{0,2}}{_re.escape(core)}\b", low))
            if not matched_char:
                tail = core.split()[-1]
                if tail not in generic_nouns and tail_counts.get(tail, 0) == 1:
                    matched_char = bool(_re.search(rf"\b{_re.escape(tail)}\b", low))
        if matched_char:
            designs.append(f"{c.name} ({' '.join(c.look.split())})")
    has_people = bool(designs) or bool(_PERSON_RE.search(low))
    person_style = " ".join(cfg["image"].get("person_style", "").split())
    parts = [style]
    if not designs and has_people and person_style:
        parts.append(person_style)
    if designs:
        parts.append("Characters in this scene: " + "; ".join(designs) + ".")
    parts.append(f"Scene: {prompt}")
    # Per-book opt-in only: books without `framing = "wide"` keep byte-identical prompts (no redraw).
    if cfg["image"].get("framing") == "wide" and cfg["image"].get("composition_wide"):
        parts.append(" ".join(cfg["image"]["composition_wide"].split()))
    return " ".join(parts)


def cmd_images(a: argparse.Namespace) -> None:
    d = book_dir(a.slug)
    cfg = load_cfg(d)
    script = load_script(d)
    img_dir = d / "public" / "images"
    img_dir.mkdir(parents=True, exist_ok=True)
    manifest_path = img_dir / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}

    # Content-addressed files: images/<hash>.png. Inserting/reordering beats never forces a
    # redraw; `--only <id>` bumps that beat's variant (new seed) to get a different drawing.
    # `--only <ids>` (the "↻ Vẽ lại" button) touches ONLY those beats: every other beat keeps its
    # current drawing even if its prompt/style changed since — no surprise full redraws.
    only = set(a.only or [])
    if only:
        unknown = only - {b.id for _, b in script.beats()}
        if unknown:
            raise CliError(f"unknown beat id(s): {sorted(unknown)}")
    items = []
    for _, b in script.beats():
        if only and b.id not in only:
            prev = manifest.get(b.id)
            if isinstance(prev, dict) and (img_dir / prev["file"]).exists():
                continue  # untouched: keep file + manifest entry exactly as they are
        full = image_prompt(cfg, b.image_prompt, script.characters)
        base = f"{full}|{cfg['image']['width']}x{cfg['image']['height']}|{cfg['image']['steps']}"
        prev = manifest.get(b.id) if isinstance(manifest.get(b.id), dict) else {}
        variant = int(prev.get("variant", 0)) if prev.get("base") == hashlib.sha1(base.encode()).hexdigest() else 0
        if b.id in (a.only or []):
            variant += 1
        h = hashlib.sha1(f"{base}|v{variant}".encode()).hexdigest()[:16]
        out = img_dir / f"{h}.png"
        manifest[b.id] = {"file": out.name, "base": hashlib.sha1(base.encode()).hexdigest(), "variant": variant}
        items.append({"id": b.id, "prompt": full, "seed": int(h[:8], 16) % 2**31, "out": str(out)})
    manifest_path.write_text(json.dumps(manifest, indent=1), encoding="utf-8")
    # Keep every drawing a current beat points to (incl. beats skipped by --only); park the rest.
    live = {b.id for _, b in script.beats()}
    keep = {v["file"] for k, v in manifest.items() if isinstance(v, dict) and k in live} | {"manifest.json"}
    stale = [p for p in img_dir.iterdir() if p.name not in keep]
    if stale:
        old = d / "cache" / "old-images"
        old.mkdir(parents=True, exist_ok=True)
        for p in stale:  # moved, not deleted — earlier drawings stay recoverable
            p.replace(old / p.name)

    missing = [i for i in items if not Path(i["out"]).exists()]
    if not missing:
        log.info("images: all %d up to date", len(items))
        return
    jobs = {k: cfg["image"][k] for k in ("model_path", "width", "height", "steps")} | {"items": items}
    jobs_path = d / "work" / "image_jobs.json"
    jobs_path.parent.mkdir(exist_ok=True)
    jobs_path.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
    log.info("images: generating %d of %d with Z-Image-Turbo…", len(missing), len(items))
    # Worker progress bars (stderr) go to a file, not our log stream: interleaved \r-bars were
    # swallowing "[n/m]" progress lines in the web UI.
    worker_log = d / "work" / "image_worker.log"
    proc = subprocess.Popen(
        [str(VENV_IMG), "-m", "bookvid.workers.image_worker", str(jobs_path)],
        cwd=ROOT, stdout=subprocess.PIPE, stderr=worker_log.open("w"), text=True,
    )  # fmt: skip
    assert proc.stdout
    for line in proc.stdout:
        try:
            ev = json.loads(line)
        except json.JSONDecodeError:
            continue
        if ev["event"] == "loaded":
            log.info("  model loaded in %ss", ev["seconds"])
        elif ev["event"] == "image":
            log.info("  [%d/%d] %s  %.0fs", ev["n"], ev["total"], ev["id"], ev["seconds"])
        elif ev["event"] == "error":
            log.error("  %s", ev["message"])
    if proc.wait() != 0:
        tail = [l for l in worker_log.read_text(errors="replace").splitlines() if l.strip() and "it/s" not in l][-5:]
        for line in tail:
            log.error("  %s", line[:300])
        raise CliError(f"image generation failed — details in {worker_log.relative_to(ROOT)}")


def cmd_props(a: argparse.Namespace) -> Path:
    from .props import build_props

    d = book_dir(a.slug)
    cfg = load_cfg(d)
    script = load_script(d)
    timeline = json.loads((d / "work" / "timeline.json").read_text(encoding="utf-8"))
    alignment = json.loads((d / "work" / "alignment.json").read_text(encoding="utf-8"))
    missing = [b.id for _, b in script.beats() if b.id not in alignment or b.id not in {x["id"] for x in timeline["beats"]}]
    if missing:
        raise CliError(f"voice/alignment out of date for {missing[:5]} — run `make`")
    from . import music as musiclib

    mcfg = cfg.get("music", {})
    chapter_starts = [s["start"] for s in timeline["sections"]]
    if mcfg.get("enabled", True):
        bed, used = musiclib.build_bed(d, float(timeline["duration"]), chapter_starts, float(mcfg.get("crossfade", 3.0)))
    else:
        bed, used = None, []
    music = f"audio/{bed.name}" if bed else None
    (d / "work" / "music-used.json").write_text(json.dumps(used, ensure_ascii=False), encoding="utf-8")
    for legacy in ("default-music.mp3", "music.mp3", ".no-music"):  # pre-library leftovers
        (d / "public" / "audio" / legacy).unlink(missing_ok=True)
    mpath = d / "public" / "images" / "manifest.json"
    manifest = json.loads(mpath.read_text(encoding="utf-8")) if mpath.exists() else {}
    images = {k: f"images/{v['file']}" for k, v in manifest.items() if isinstance(v, dict)}
    props = build_props(script, timeline, alignment, images=images, music=music, channel=cfg.get("channel"))
    props["musicVolume"] = {
        "speech": float(mcfg.get("speech_volume", 0.08)),          # body chapters, under the voice
        "introOutro": float(mcfg.get("intro_outro_volume", 0.13)),  # first & last chapter, a touch louder
        "gap": float(mcfg.get("gap_volume", 0.22)),                 # longer pauses / chapter breaks
    }
    no_img = [b["id"] for b in props["beats"] if not (d / "public" / b["image"]).exists()]
    if no_img:
        raise CliError(f"{len(no_img)} image(s) missing, e.g. {no_img[:3]} — run `images`")
    path = d / "work" / "props.json"
    path.write_text(json.dumps(props, ensure_ascii=False, indent=1), encoding="utf-8")
    (STUDIO / "src" / "dev-props.json").write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    log.info("props: %d beats, %d caption pages, %.1fs", len(props["beats"]), len(props["captions"]), props["meta"]["duration"])
    return path


def remotion_bin() -> Path:
    exe = STUDIO / "node_modules" / ".bin" / "remotion"
    if not exe.exists():
        raise CliError("studio/node_modules missing — run: (cd studio && npm install)")
    return exe


def cmd_render(a: argparse.Namespace) -> None:
    d = book_dir(a.slug)
    cfg = load_cfg(d)
    props = d / "work" / "props.json"
    if not props.exists():
        raise CliError("props.json missing — run `props` (or `make`)")
    out_dir = d / "out"
    out_dir.mkdir(exist_ok=True)
    bundle = d / "work" / "bundle"
    rb = str(remotion_bin())
    log.info("bundling…")
    run([rb, "bundle", "src/index.ts", f"--public-dir={d / 'public'}", f"--out-dir={bundle}", "--log=error"], cwd=STUDIO)

    formats = {"tiktok": "TikTok", "youtube": "YouTube"}
    requested = a.formats.split(",") if a.formats else [*formats, "shorts"]
    if bad := [f for f in requested if f not in (*formats, "shorts")]:
        raise CliError(f"unknown format {bad}")
    chosen = [f for f in requested if f in formats]
    conc = int(cfg["render"]["concurrency"])
    procs = {}
    t0 = time.monotonic()
    for f in chosen:  # same bundle, rendered in parallel
        cmd = [rb, "render", str(bundle), formats[f], str(out_dir / f"{f}.mp4"), f"--props={props}",
               f"--concurrency={conc}", "--codec=h264", "--crf=18", "--pixel-format=yuv420p",
               "--audio-codec=aac", "--audio-bitrate=192k", "--log=error"]  # fmt: skip
        log.info("rendering %s…", f)
        tmp_out = out_dir / f".{f}.rendering.mp4"
        cmd[4] = str(tmp_out)  # render to a temp file → a failed render never clobbers the last good video
        procs[f] = (subprocess.Popen(cmd, cwd=STUDIO), tmp_out)
    # Thumbnails while videos render (cheap single frames).
    for f in chosen:
        thumb = [rb, "still", str(bundle), "ThumbTikTok" if f == "tiktok" else "ThumbYouTube",
                 str(out_dir / f"{f}-thumbnail.jpg"), f"--props={props}", "--image-format=jpeg", "--jpeg-quality=92", "--log=error"]  # fmt: skip
        if subprocess.run(thumb, cwd=STUDIO).returncode != 0:
            log.warning("thumbnail %s failed (video render continues)", f)
    failed = []
    for f, (p, tmp_out) in procs.items():
        if p.wait() != 0:
            failed.append(f)
            tmp_out.unlink(missing_ok=True)
        else:
            tmp_out.replace(out_dir / f"{f}.mp4")
    if failed:
        raise CliError(f"render failed: {failed}")
    for f in chosen:
        log.info("✔ %s", (out_dir / f"{f}.mp4").relative_to(ROOT))
    log.info("rendered %d format(s) in %.0fs", len(chosen), time.monotonic() - t0)
    script = load_script(d)
    props_data = json.loads(props.read_text(encoding="utf-8"))
    write_post_texts(d, script, props_data)
    if "shorts" in requested:
        render_shorts(d, cfg, script, props_data, bundle, rb, conc)


def plan_shorts(props: dict, cfg: dict) -> list[dict]:
    """YouTube Shorts = the intro + body chapters (never the outro), each cut on chapter / sentence
    boundaries so no Short ends mid-sentence. Returns [{start, end, title}]."""
    scfg = cfg.get("shorts", {})
    max_body = float(scfg.get("max_seconds", 60)) - 2.0  # minus the end card
    min_body = float(scfg.get("min_seconds", 15))
    beats = props["beats"]
    secs = props["sections"]
    out = []
    for i, s in enumerate(secs[:-1] if len(secs) > 2 else secs):
        start, end = s["start"], s["end"]
        if end - start > max_body:
            # cut right before the last beat that would overflow → ends on a finished sentence
            starts = [b["start"] for b in beats if start + min_body < b["start"] <= start + max_body]
            if not starts:
                continue
            end = max(starts)
        if end - start >= min_body:
            out.append({"start": round(start, 3), "end": round(end, 3), "title": s["title"], "intro": i == 0})
    return out[: int(scfg.get("count", 3))]


def render_shorts(d: Path, cfg: dict, script: Script, props: dict, bundle: Path, rb: str, conc: int) -> None:
    out_dir = d / "out" / "shorts"
    out_dir.mkdir(parents=True, exist_ok=True)
    plan = plan_shorts(props, cfg)
    if not plan:
        log.warning("shorts: no chapter fits a Short (15–60 s)")
        return
    log.info("── shorts: %d", len(plan))
    work = d / "work" / "shorts"
    work.mkdir(parents=True, exist_ok=True)
    meta = []
    for k, w in enumerate(plan, 1):
        p = work / f"short-{k:02d}.json"
        p.write_text(json.dumps({**props, "short": {"start": w["start"], "end": w["end"], "index": k, "total": len(plan)}},
                                ensure_ascii=False), encoding="utf-8")  # fmt: skip
        dst = out_dir / f"short-{k:02d}.mp4"
        tmp = out_dir / f".short-{k:02d}.rendering.mp4"
        cmd = [rb, "render", str(bundle), "Short", str(tmp), f"--props={p}", f"--concurrency={conc}", "--codec=h264",
               "--crf=18", "--pixel-format=yuv420p", "--audio-codec=aac", "--audio-bitrate=192k", "--log=error"]  # fmt: skip
        if subprocess.run(cmd, cwd=STUDIO).returncode != 0:
            tmp.unlink(missing_ok=True)
            raise CliError(f"short {k} render failed")
        tmp.replace(dst)
        log.info("  [%d/%d] %s  %.0fs", k, len(plan), dst.relative_to(ROOT), w["end"] - w["start"] + 2.0)
        meta.append({"file": dst.name, "start": w["start"], "end": w["end"], "title": w["title"], "intro": w["intro"]})
    for stale in out_dir.glob("short-*.mp4"):  # fewer shorts than last time → drop leftovers
        if stale.name not in {m["file"] for m in meta}:
            stale.unlink()
    (out_dir / "shorts.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    tags = " ".join(f"#{h.lstrip('#')}" for h in script.hashtags)
    lines = []
    for k, m in enumerate(meta, 1):
        head = script.video_title if m["intro"] else f"{m['title'].capitalize()} — {script.book_title}"
        lines += [f"── Short {k} ({m['file']}) ──", f"{head[:90]} #shorts", "",
                  f"📖 {script.book_title} — {script.book_author}. Xem bản đầy đủ trên kênh!", f"{tags} #shorts #reviewsach", ""]  # fmt: skip
    (out_dir / "shorts.txt").write_text("\n".join(lines), encoding="utf-8")


def fmt_ts(sec: float) -> str:
    s = int(sec)
    return f"{s // 3600}:{s // 60 % 60:02d}:{s % 60:02d}" if s >= 3600 else f"{s // 60:02d}:{s % 60:02d}"


def write_post_texts(d: Path, script: Script, props: dict) -> None:
    """caption.txt (TikTok) + youtube.txt (title, description, chapters)."""
    tags = " ".join(f"#{h.lstrip('#')}" for h in script.hashtags)
    out = d / "out"
    (out / "caption.txt").write_text(f"{script.video_title}\n\n{script.description}\n\n{tags}\n", encoding="utf-8")
    chapters = [(0.0 if i == 0 else s["start"], s["title"].capitalize()) for i, s in enumerate(props["sections"])]
    # YouTube only shows chapters if: first at 00:00, >= 3 of them, each >= 10 s.
    ok = len(chapters) >= 3 and all(b[0] - a[0] >= 10 for a, b in zip(chapters, chapters[1:]))
    lines = [script.video_title, "", script.description, ""]
    if ok:
        lines += ["⏱ Nội dung:"] + [f"{fmt_ts(t)} {title}" for t, title in chapters] + [""]
    lines += [f"📖 Sách: {script.book_title} — {script.book_author}", "", tags]
    (out / "youtube.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")


def cmd_preview(a: argparse.Namespace) -> None:
    d = book_dir(a.slug)
    cmd_props(a)
    run([str(remotion_bin()), "studio", "src/index.ts", f"--public-dir={d / 'public'}"], cwd=STUDIO)


PREVIEW_TEXT = (
    "Xin chào các bạn. Hôm nay mình sẽ kể cho các bạn nghe về một cuốn sách "
    "đã thay đổi hoàn toàn cách mình xây dựng thói quen mỗi ngày."
)


def cmd_voice_preview(a: argparse.Namespace) -> None:
    """Synthesize a short sample for each requested preset (cached) → voices/previews/<name>.wav."""
    from . import audio
    from .voice import VieneuVoice

    out_dir = ROOT / "voices" / "previews"
    out_dir.mkdir(parents=True, exist_ok=True)
    cfg = load_cfg(None)
    for name in a.voices:
        out = out_dir / f"{hashlib.sha1(name.encode()).hexdigest()[:10]}.wav"
        if out.exists():
            log.info("✔ %s (cached)", name)
            continue
        v = VieneuVoice("", name, float(cfg["voice"].get("temperature", 0.7)))
        raw = out.with_suffix(".raw.wav")
        v.synth(PREVIEW_TEXT, raw)
        audio.normalise(raw, out)
        raw.unlink(missing_ok=True)
        log.info("✔ %s", name)


def cmd_make(a: argparse.Namespace) -> None:
    for step in (cmd_voice, cmd_align, cmd_images, cmd_props, cmd_render):
        log.info("── %s", step.__name__.removeprefix("cmd_"))
        step(a)


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="bookvid", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("-v", "--verbose", action="store_true")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("new", help="create books/<slug> with a notes template")
    s.add_argument("slug")
    s.add_argument("--title", required=True)
    s.add_argument("--author", required=True)
    s.set_defaults(fn=cmd_new)

    s = sub.add_parser("prompt", help="(free) build prompt.txt to paste into any AI — Gemini, ChatGPT, …")
    s.add_argument("slug")
    s.set_defaults(fn=cmd_prompt)

    s = sub.add_parser("import", help="(free) import the AI's answer (JSON) or a hand-written script.md")
    s.add_argument("slug")
    s.add_argument("file", nargs="?", default="", help="default: books/<slug>/answer.txt")
    s.add_argument("--make", action="store_true", help="tự động: nhập xong làm video luôn (bỏ qua bước duyệt)")
    s.set_defaults(fn=cmd_import)

    s = sub.add_parser("script", help="(optional, paid API) Claude drafts script.json — needs ANTHROPIC_API_KEY")
    s.add_argument("slug")
    s.add_argument("--force", action="store_true")
    s.set_defaults(fn=cmd_script)

    s = sub.add_parser("revise", help="(optional, paid API) Claude revises script.json")
    s.add_argument("slug")
    s.add_argument("feedback")
    s.set_defaults(fn=cmd_revise)

    for name, fn, h in (
        ("voice", cmd_voice, "TTS every beat (cached) → voice.wav + timeline"),
        ("align", cmd_align, "word timings for captions/labels"),
        ("props", cmd_props, "assemble Remotion props"),
        ("preview", cmd_preview, "open Remotion Studio for this book"),
        ("make", cmd_make, "voice → align → images → props → render"),
    ):
        s = sub.add_parser(name, help=h)
        s.add_argument("slug")
        s.add_argument("--formats", default="", help="tiktok,youtube (default both)")
        s.add_argument("--only", nargs="*", default=[], help="beat ids to force-redraw (images)")
        s.set_defaults(fn=fn)

    s = sub.add_parser("images", help="draw illustrations (Z-Image-Turbo, local)")
    s.add_argument("slug")
    s.add_argument("--only", nargs="*", default=[], help="force-redraw these beat ids")
    s.set_defaults(fn=cmd_images)

    s = sub.add_parser("ui", help="open the web interface (http://127.0.0.1:8765)")
    s.add_argument("--port", type=int, default=8765)
    s.add_argument("--no-browser", action="store_true")
    s.set_defaults(fn=lambda a: __import__("bookvid.web.server", fromlist=["serve"]).serve(a.port, not a.no_browser))

    s = sub.add_parser("voice-preview", help="synthesize sample clips for VieNeu presets")
    s.add_argument("voices", nargs="+")
    s.set_defaults(fn=cmd_voice_preview)

    s = sub.add_parser("render", help="render TikTok + YouTube in parallel")
    s.add_argument("slug")
    s.add_argument("--formats", default="", help="tiktok,youtube (default both)")
    s.set_defaults(fn=cmd_render)

    from .clips.cli import register as register_clips  # short clips: separate pipeline, own data dir

    register_clips(sub)
    from .stories.cli import register as register_stories  # folk tales / literature: separate pipeline, own data dir

    register_stories(sub)
    from .facts.cli import register as register_facts  # comedic facts / nostalgia (Văn Vở style): separate pipeline, own data dir

    register_facts(sub)
    from .reads.cli import register as register_reads  # books on the story engine (classic puppets): own data dir

    register_reads(sub)

    a = p.parse_args(argv)
    logging.basicConfig(level=logging.DEBUG if a.verbose else logging.INFO, format="%(asctime)s %(message)s", datefmt="%H:%M:%S")
    try:
        if TRACK:
            from .stories import cli as story_cli
            from .tracks import TRACKS

            if TRACK not in TRACKS or a.cmd != "story":
                raise CliError(f"--track chỉ dùng với lệnh story, và là một trong {list(TRACKS)}")
            with story_cli.use_env(TRACK):
                a.fn(a)
        else:
            a.fn(a)
        return 0
    except (CliError, ScriptError) as e:
        log.error("✖ %s", e)
        return 1
    except KeyboardInterrupt:
        log.error("interrupted")
        return 130
    except Exception as e:  # surface worker/library failures with the step name
        if type(e).__name__.endswith("Error") and e.__class__.__module__.startswith("bookvid"):
            log.error("✖ %s", e)
            return 1
        raise


if __name__ == "__main__":
    sys.exit(main())
