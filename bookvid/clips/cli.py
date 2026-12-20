"""`python -m bookvid clip …` — short vertical clips. Data lives in clips/<slug>/, never in books/.

    python -m bookvid clip new tunnel --kind what-if          # → clips/tunnel/notes.md (write the idea)
    python -m bookvid clip prompt tunnel                      # → prompt.txt (clipboard) → paste into any AI
    python -m bookvid clip import tunnel [answer.txt] [--make]
    python -m bookvid clip make tunnel                        # voice → align → images → cutouts → props → render
    python -m bookvid clip images tunnel --only b03           # redraw one beat
    python -m bookvid clip preview tunnel                     # Remotion Studio
"""

from __future__ import annotations

import argparse
import hashlib
import json
import logging
import os
import re
import shutil
import subprocess
import sys
import time
import tomllib
from contextlib import contextmanager
from pathlib import Path

from . import ClipError
from . import sprites as sprites_mod
from .schema import KINDS, ClipScript

ROOT = Path(__file__).resolve().parent.parent.parent
CLIPS = ROOT / "clips"
# A background drawn once is reused by later clips whose scene prompt matches word for word.
SHARED_LIB = CLIPS / "_sprites"
SHARED_BG = SHARED_LIB / "bg"
STUDIO = ROOT / "studio"
VENV_ALIGN = ROOT / ".venv-align" / "bin" / "python"
VENV_IMG = ROOT / ".venv-img" / "bin" / "python"
VENV_CUT = ROOT / ".venv-cut" / "bin" / "python"
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

log = logging.getLogger("bookvid.clip")


# ── config ──────────────────────────────────────────────────────────────────
def _merge(a: dict, b: dict) -> dict:
    out = dict(a)
    for k, v in b.items():
        out[k] = _merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def load_cfg(d: Path | None) -> dict:
    """clips.toml (+ clips/<slug>/clip.toml). Voice and model path fall back to the book settings
    (read-only) so clips speak with the same voice without duplicating configuration."""
    book = tomllib.loads((ROOT / "bookvid.toml").read_text(encoding="utf-8"))
    if (ROOT / "settings.json").exists():
        book = _merge(book, json.loads((ROOT / "settings.json").read_text(encoding="utf-8")))
    cfg = tomllib.loads((ROOT / "clips.toml").read_text(encoding="utf-8"))
    if d and (d / "clip.toml").exists():
        cfg = _merge(cfg, tomllib.loads((d / "clip.toml").read_text(encoding="utf-8")))
    base = tomllib.loads((ROOT / "clips.toml").read_text(encoding="utf-8"))["image"]
    for k in ("style", "hero", "composition"):  # locked clip house style
        cfg["image"][k] = base[k]
    cfg["voice"] = _merge(book["voice"], cfg.get("voice", {}))
    ref = cfg["voice"].get("ref_audio", "")
    if ref and not Path(ref).is_absolute():
        cfg["voice"]["ref_audio"] = str(ROOT / ref)
    mp = Path(cfg["image"].get("model_path") or book["image"]["model_path"])
    cfg["image"]["model_path"] = str(mp if mp.is_absolute() else ROOT / mp)
    if d and cfg.get("wardrobe", {}).get("enabled", True):
        from ..wardrobe import assign, dress

        own = tomllib.loads((d / "clip.toml").read_text(encoding="utf-8")) if (d / "clip.toml").exists() else {}
        look = assign(CLIPS, d.name, str(cfg.get("name", "")))
        cfg["look"] = look
        if "hero" not in own.get("puppet", {}):  # a clip.toml hero wins over the wardrobe
            cfg["puppet"]["hero"] = dress(cfg["puppet"]["hero"], look["outfit"])
    return cfg


def clip_dir(slug: str, must_exist: bool = True) -> Path:
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", slug):
        raise ClipError("slug chỉ dùng a-z, 0-9 và dấu -")
    d = CLIPS / slug
    if must_exist and not d.exists():
        raise ClipError(f"clip '{slug}' chưa có — tạo bằng: python -m bookvid clip new {slug}")
    return d


def load_script(d: Path) -> ClipScript:
    p = d / "clip.json"
    if not p.exists():
        raise ClipError(f"chưa có kịch bản — chạy `clip prompt {d.name}` rồi `clip import {d.name}`")
    return ClipScript.load(p)


def pid_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
        return pid > 0
    except (OSError, ValueError):
        return False


def running_pid(d: Path) -> int | None:
    """PID of the process currently producing this clip (CLI or web), if any."""
    lock = d / "work" / ".running"
    try:
        pid = int(lock.read_text().strip())
    except (OSError, ValueError):
        return None
    return pid if pid_alive(pid) else None


@contextmanager
def production(d: Path):
    """One producer per clip at a time + a log file (work/run.log) the web UI can show."""
    (d / "work").mkdir(parents=True, exist_ok=True)
    other = running_pid(d)
    if other and other != os.getpid():
        raise ClipError(f"clip này đang được làm ở tiến trình khác (pid {other})")
    lock = d / "work" / ".running"
    lock.write_text(str(os.getpid()))
    import signal

    signal.signal(signal.SIGTERM, _on_sigterm)
    fh = logging.FileHandler(d / "work" / "run.log", mode="w", encoding="utf-8")
    fh.setFormatter(logging.Formatter("%(asctime)s %(message)s", "%H:%M:%S"))
    root = logging.getLogger()
    root.addHandler(fh)
    try:
        yield
    except BaseException as e:  # into run.log only — main() prints it to the terminal itself
        fh.stream.write(f"{time.strftime('%H:%M:%S')} ✖ {e or type(e).__name__}\n")
        raise
    finally:
        root.removeHandler(fh)
        fh.close()
        lock.unlink(missing_ok=True)


_CHILDREN: list[subprocess.Popen] = []


def spawn(cmd: list[str], **kw) -> subprocess.Popen:
    """Popen that is tracked, so stopping a run (SIGTERM from the web UI's "Dừng") also stops the
    model workers instead of leaving them running in the background."""
    proc = subprocess.Popen(cmd, **kw)
    _CHILDREN.append(proc)
    return proc


def _on_sigterm(signum, frame):  # noqa: ARG001
    for p in _CHILDREN:
        if p.poll() is None:
            p.terminate()
    raise SystemExit(143)


def run(cmd: list[str], **kw) -> None:
    if (code := spawn(cmd, **kw).wait()) != 0:
        raise ClipError(f"lệnh lỗi ({code}): {' '.join(map(str, cmd[:4]))} …")


def clipboard(text: str) -> bool:
    if sys.platform != "darwin":
        return False
    return subprocess.run(["pbcopy"], input=text.encode(), capture_output=True).returncode == 0


# ── script ──────────────────────────────────────────────────────────────────
NOTES = ""  # optional extra details; the idea itself is the clip name (clip.toml `name`)


def cmd_new(a: argparse.Namespace) -> None:
    d = clip_dir(a.slug, must_exist=False)
    if d.exists():
        raise ClipError(f"{d.relative_to(ROOT)} đã tồn tại")
    (d / "public" / "images").mkdir(parents=True)
    (d / "notes.md").write_text(NOTES, encoding="utf-8")
    name = json.dumps(getattr(a, "name", "") or a.slug, ensure_ascii=False)  # JSON string == TOML basic string
    (d / "clip.toml").write_text(
        f'name = {name}\nkind = "{a.kind}"\n\n# Ghi đè clips.toml cho riêng clip này, vd:\n# [length]\n# max_seconds = 60\n',
        encoding="utf-8",
    )
    log.info("đã tạo %s — viết ý tưởng vào %s", d.relative_to(ROOT), (d / "notes.md").relative_to(ROOT))


def scene_catalog(n: int = 40) -> list[str]:
    """Background scenes already drawn (most used first): a scene copied word for word costs no drawing."""
    from collections import Counter

    seen: Counter = Counter()
    for f in CLIPS.glob("*/clip.json"):
        try:
            raw = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        for b in raw.get("beats") or []:
            if isinstance(b, dict) and b.get("cast") is not None and str(b.get("scene") or "").strip():
                seen[" ".join(str(b["scene"]).split())] += 1
    return [s for s, _ in seen.most_common(n)]


def cmd_prompt(a: argparse.Namespace) -> None:
    from .prompt import build_prompt

    d = clip_dir(a.slug)
    cfg = load_cfg(d)
    kind = cfg.get("kind", "what-if")
    if kind not in KINDS:
        raise ClipError(f"kind phải là {KINDS}")
    text = build_prompt(
        idea=str(cfg.get("name") or a.slug),
        notes=(d / "notes.md").read_text(encoding="utf-8"),
        kind=kind,
        min_s=float(cfg["length"]["min_seconds"]),
        max_s=float(cfg["length"]["max_seconds"]),
        wpm=int(cfg["pacing"]["words_per_minute"]),
        puppet=sprites_mod.puppet_on(cfg),
        scenes=None if vector_bg(cfg) else scene_catalog(),  # vector backdrops: nothing to reuse, a copied scene only repeats the look
        vector=vector_bg(cfg),
    )
    (d / "prompt.txt").write_text(text, encoding="utf-8")
    log.info("✔ %s%s", (d / "prompt.txt").relative_to(ROOT), " — đã copy vào clipboard" if clipboard(text) else "")
    log.info("→ dán vào AI bất kỳ, lưu câu trả lời thành clips/%s/answer.txt rồi: python -m bookvid clip import %s", a.slug, a.slug)


def cmd_import(a: argparse.Namespace) -> None:
    from .prompt import FIX_PROMPT, check_length, parse_answer

    d = clip_dir(a.slug)
    src = Path(a.file) if a.file else d / "answer.txt"
    if not src.exists():
        raise ClipError(f"{src} không tồn tại")
    cfg = load_cfg(d)
    try:
        script = parse_answer(src.read_text(encoding="utf-8"))
        too = check_length(script, float(cfg["length"]["min_seconds"]), float(cfg["length"]["max_seconds"]),
                           int(cfg["pacing"]["words_per_minute"]))  # fmt: skip
        if too:
            raise ClipError(too)
    except ClipError as e:
        fix = FIX_PROMPT.format(error=e)
        (d / "fix_prompt.txt").write_text(fix, encoding="utf-8")
        clipboard(fix)
        raise ClipError(f"kịch bản lỗi: {e}\n   → prompt sửa lỗi ở clips/{a.slug}/fix_prompt.txt (và clipboard)") from e
    for f in script.fixes:
        log.info("  tự sửa %s", f)
    if (d / "clip.json").exists():
        bak = d / "work" / f"clip.{time.strftime('%Y%m%d-%H%M%S')}.json"
        bak.parent.mkdir(exist_ok=True)
        (d / "clip.json").replace(bak)
    script.save(d / "clip.json")
    est = script.word_count() / int(cfg["pacing"]["words_per_minute"]) * 60
    log.info("clip.json: %d beat, %d từ (~%.0f giây). Duyệt/sửa trực tiếp clips/%s/clip.json", len(script.beats), script.word_count(), est, a.slug)
    if a.make:
        a.only = []
        cmd_make(a)


# ── production ──────────────────────────────────────────────────────────────
def step_voice(d: Path, cfg: dict, script: ClipScript) -> dict:
    from ..voice import build_voice  # shared, unchanged

    return build_voice(script.voice_view(), d, cfg)


def step_align(d: Path, script: ClipScript) -> dict:
    timeline = json.loads((d / "work" / "timeline.json").read_text(encoding="utf-8"))
    clips = {b["id"]: b["clip"] for b in timeline["beats"]}
    out = d / "work" / "alignment.json"
    cached = json.loads(out.read_text(encoding="utf-8")) if out.exists() else {}
    jobs = [{"id": b.id, "wav": clips[b.id], "text": b.narration} for b in script.beats if cached.get(b.id, {}).get("clip") != clips[b.id]]
    if jobs:
        if not VENV_ALIGN.exists():
            raise ClipError(".venv-align chưa có — xem README")
        jp, part = d / "work" / "align_jobs.json", d / "work" / "alignment.part.json"
        jp.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
        log.info("căn thời gian %d câu…", len(jobs))
        run([str(VENV_ALIGN), "-m", "bookvid.workers.align_worker", str(jp), str(part)], cwd=ROOT)
        new = json.loads(part.read_text(encoding="utf-8"))
        for j in jobs:
            new[j["id"]]["clip"] = j["wav"]
        cached.update(new)
        part.unlink()
    cached = {k: v for k, v in cached.items() if k in {b.id for b in script.beats}}
    out.write_text(json.dumps(cached, ensure_ascii=False, indent=1), encoding="utf-8")
    return cached


def image_prompt(cfg: dict, script: ClipScript, scene: str) -> str:
    one = lambda s: " ".join(s.split())  # noqa: E731
    low = scene.lower()
    designs = []
    if re.search(r"\bhero\b", low):
        designs.append(one(cfg["image"]["hero"]))
    for c in script.characters:
        if re.search(rf"(?<!\w){re.escape(c.name.lower())}(?!\w)", low):
            designs.append(f"{c.name} ({one(c.look)})")
    parts = [one(cfg["image"]["style"])]
    if designs:
        parts.append("Characters in this scene: " + "; ".join(designs) + ".")
    parts += [f"Scene: {scene}", one(cfg["image"]["composition"])]
    return " ".join(parts)


def run_images(d: Path, cfg: dict, items: list[dict], width: int, height: int, jobname: str) -> None:
    """Draw `items` ({id, prompt, seed, out}) with the shared Z-Image worker (skips existing files)."""
    seen, uniq = set(), []
    for it in items:  # identical prompts (same place in consecutive beats) are drawn once
        if it["out"] not in seen and not Path(it["out"]).exists():
            seen.add(it["out"])
            uniq.append(it)
    if not uniq:
        return
    jp = d / "work" / jobname
    jp.write_text(json.dumps({"model_path": cfg["image"]["model_path"], "width": width, "height": height,
                              "steps": cfg["image"]["steps"], "items": uniq}, ensure_ascii=False), encoding="utf-8")  # fmt: skip
    log.info("vẽ %d hình (Z-Image-Turbo, %dx%d)…", len(uniq), width, height)
    wlog = d / "work" / "image_worker.log"
    proc = spawn([str(VENV_IMG), "-m", "bookvid.workers.image_worker", str(jp)], cwd=ROOT,
                 stdout=subprocess.PIPE, stderr=wlog.open("a"), text=True)  # fmt: skip

    def on(ev: dict) -> None:
        if ev["event"] == "image":
            log.info("  [%d/%d] %s  %.0fs", ev["n"], ev["total"], ev["id"], ev["seconds"])
        elif ev["event"] == "error":
            log.error("  %s", ev["message"])

    sprites_mod.pump(proc, on)
    if proc.wait() != 0:
        raise ClipError(f"vẽ hình lỗi — xem {wlog.relative_to(ROOT)}")
    if "_noframefix" not in jobname:
        _fix_frames(d, cfg, uniq, width, height, jobname)


def _fix_frames(d: Path, cfg: dict, items: list[dict], width: int, height: int, jobname: str, tries: int = 2) -> None:
    """Backgrounds only (sprites/objects are cut out anyway): crop comic-panel frames, redraw inset panels."""
    if "sprite" in jobname or "object" in jobname:
        return
    from ..framefix import check

    again = []
    for it in items:
        r = check(Path(it["out"]))
        if r == "cropped":
            log.info("  %s: cắt viền khung", it["id"])
        elif r == "redraw" and tries > 0:  # out of retries: keep the last drawing rather than leave the place without one
            Path(it["out"]).unlink(missing_ok=True)
            again.append({**it, "seed": (it["seed"] + 7919) % 2**31})
    if again and tries > 0:
        log.info("  %d hình bị vẽ thành ô truyện nhỏ — vẽ lại", len(again))
        run_images(d, cfg, again, width, height, jobname.replace(".json", "_noframefix.json"))
        _fix_frames(d, cfg, again, width, height, jobname, tries - 1)


def run_cutouts(d: Path, cfg: dict, items: list[dict], jobname: str) -> list[dict]:
    if not VENV_CUT.exists():
        raise ClipError("chưa có .venv-cut (python3.11 -m venv .venv-cut && .venv-cut/bin/pip install 'rembg[cpu]')")
    jp = d / "work" / jobname
    jp.write_text(json.dumps({"model": cfg.get("cutout", {}).get("model", "isnet-anime"), "items": items}), encoding="utf-8")
    wlog = d / "work" / "cutout_worker.log"
    proc = spawn([str(VENV_CUT), "-m", "bookvid.workers.cutout_worker", str(jp)], cwd=ROOT,
                 stdout=subprocess.PIPE, stderr=wlog.open("a"), text=True)  # fmt: skip
    events: list[dict] = []
    sprites_mod.pump(proc, lambda ev: ev["event"] == "cutout" and events.append(ev))
    if proc.wait() != 0:
        raise ClipError(f"tách nền lỗi — xem {wlog.relative_to(ROOT)}")
    return events


def vector_bg(cfg: dict) -> bool:
    """[image] bg_mode = "vector": backdrops drawn from the prop library like the stories' (clips/scenes.py), no AI picture."""
    return str(cfg.get("image", {}).get("bg_mode", "ai")) == "vector"


def step_images(d: Path, cfg: dict, script: ClipScript, only: list[str]) -> dict[str, str]:
    """Per-beat picture: a people-free background for sprite beats (`cast`), the full scene for legacy
    beats. Content-addressed (images/<hash>.png); `only` bumps those beats' variant (new seed).
    bg_mode "vector": nothing to draw (legacy beats, whose people live in the picture, still get one)."""
    if vector_bg(cfg) and all(b.cast is not None for b in script.beats):
        log.info("hình: nền vẽ vector (không gen ảnh)")
        return {b.id: "" for b in script.beats}
    img_dir = d / "public" / "images"
    img_dir.mkdir(parents=True, exist_ok=True)
    mpath = img_dir / "manifest.json"
    manifest = json.loads(mpath.read_text(encoding="utf-8")) if mpath.exists() else {}
    if bad := set(only) - {b.id for b in script.beats}:
        raise ClipError(f"không có beat {sorted(bad)}")
    ic = cfg["image"]
    items = []
    for b in script.beats:
        full = sprites_mod.background_prompt(cfg, b.scene) if b.cast is not None else image_prompt(cfg, script, b.scene)
        base = hashlib.sha1(f"{full}|{ic['width']}x{ic['height']}|{ic['steps']}".encode()).hexdigest()
        prev = manifest.get(b.id) or {}
        variant = int(prev.get("variant", 0)) if prev.get("base") == base else 0
        if b.id in only:
            variant += 1
        h = hashlib.sha1(f"{base}|v{variant}".encode()).hexdigest()[:16]
        out = img_dir / f"{h}.png"
        manifest[b.id] = {"file": out.name, "base": base, "variant": variant}
        items.append({"id": b.id, "prompt": full, "seed": int(h[:8], 16) % 2**31, "out": str(out)})
    manifest = {k: v for k, v in manifest.items() if k in {b.id for b in script.beats}}
    mpath.write_text(json.dumps(manifest, indent=1), encoding="utf-8")
    keep = {v["file"] for v in manifest.values()} | {"manifest.json"}
    old = d / "cache" / "old-images"
    for p in img_dir.iterdir():
        if p.name not in keep:  # parked, not deleted
            old.mkdir(parents=True, exist_ok=True)
            p.replace(old / p.name)
    reused = 0
    for i in items:
        out, lib = Path(i["out"]), SHARED_BG / Path(i["out"]).name
        if not out.exists() and lib.exists():
            shutil.copy2(lib, out)
            reused += 1
    if reused:
        log.info("hình: lấy lại %d nền từ thư viện chung", reused)
    if any(not Path(i["out"]).exists() for i in items):
        run_images(d, cfg, items, int(ic["width"]), int(ic["height"]), "image_jobs.json")
    else:
        log.info("hình: đủ %d", len(items))
    SHARED_BG.mkdir(parents=True, exist_ok=True)
    for i in items:
        out = Path(i["out"])
        if out.exists() and not (SHARED_BG / out.name).exists():
            shutil.copy2(out, SHARED_BG / out.name)
    return {k: f"images/{v['file']}" for k, v in manifest.items()}


def step_cutouts(d: Path, cfg: dict, script: ClipScript, images: dict[str, str]) -> dict[str, dict]:
    """Legacy beats only (people drawn into the scene): try to lift the character onto its own layer.
    Beats where that fails (nothing found / background grabbed) just get camera motion."""
    ccfg = cfg.get("cutout", {})
    legacy = {b.id for b in script.beats if b.cast is None}
    if not legacy or not ccfg.get("enabled", True):
        return {}
    if not VENV_CUT.exists():
        log.warning("cutout: chưa có .venv-cut — bỏ qua chuyển động nhân vật")
        return {}
    cut_dir = d / "public" / "cutouts"
    items = [{"id": bid, "src": str(d / "public" / img), "out": str(cut_dir / Path(img).name)} for bid, img in images.items() if bid in legacy]
    log.info("tách nhân vật %d hình…", len(items))
    lo, hi = float(ccfg.get("min_coverage", 0.015)), float(ccfg.get("max_coverage", 0.55))
    res: dict[str, dict] = {}
    try:
        events = run_cutouts(d, cfg, items, "cutout_jobs.json")
    except ClipError as e:
        log.warning("%s; video vẫn render, không có chuyển động nhân vật", e)
        return {}
    for ev in events:
        if lo <= ev["coverage"] <= hi:
            res[ev["id"]] = {"cutout": f"cutouts/{Path(images[ev['id']]).name}", "bbox": ev["bbox"]}
    log.info("  %d/%d hình có lớp nhân vật", len(res), len(items))
    return res


def step_sprites(d: Path, cfg: dict, script: ClipScript) -> dict:
    return sprites_mod.step_sprites(
        d, cfg, script, SHARED_LIB,
        run_images=lambda items, w, h, job: run_images(d, cfg, items, w, h, job),
        run_cutouts=lambda items, job: run_cutouts(d, cfg, items, job),
    )


def step_music(d: Path, cfg: dict, slug: str, duration: float) -> str | None:
    from .. import audio
    from ..music import LIBRARY

    tracks = sorted(LIBRARY.glob("*.mp3")) if LIBRARY.exists() else []
    if not tracks or not cfg.get("music", {}).get("enabled", True):
        return None
    want = cfg.get("music", {}).get("track")
    src = next((t for t in tracks if t.stem == want), None) if want else None
    src = src or tracks[int(hashlib.sha1(slug.encode()).hexdigest(), 16) % len(tracks)]
    dst = d / "public" / "audio" / "music.mp3"  # build_music_bed caches by source + length itself
    audio.build_music_bed(src, duration, dst, crossfade=2.0)
    return f"audio/{dst.name}"


STRONG_POSES = ("shocked", "scared", "panicking", "crying", "furious", "dizzy", "in-pain", "holding-head", "sobbing",
                "surprised", "worried", "angry", "sleepy", "tired")


def cover_text(title: str) -> str:
    """'Điều gì xảy ra nếu bạn thức trắng 24 giờ?' → 'Thức trắng 24 giờ?' — the hook a cover can carry in 2–3 lines."""
    t = re.sub(r"^(điều gì (sẽ )?xảy ra|chuyện gì (sẽ )?xảy ra)\s+(khi|nếu)\s+(bạn\s+)?", "", title.strip(), flags=re.I)
    t = re.sub(r"\s+thật ra (là )?(chuyện )?gì.*$", " là gì?", t, flags=re.I)
    t = re.sub(r"\s*(,|thì|[–—-])?\s*(chuyện gì|điều gì) (sẽ )?xảy ra\s*\??$", "?", t, flags=re.I)
    if len(t.split()) > 7 and "," in t:
        t = t.split(",")[0].rstrip() + "?"
    return t[:1].upper() + t[1:]


def cover_meta(script: ClipScript, beats: list[dict], look: dict | None = None) -> dict:
    """The cover: the scene where the hero reacts most strongly (or the one clip.json `cover.beat` names) + a short hook."""
    c = script.cover or {}
    with_cast = [b for b in beats if b["cast"]]
    pick = next((b for b in beats if b["id"] == c.get("beat")), None)
    if pick is None:
        pick = next((b for p in STRONG_POSES for b in with_cast if any((m.get("pose") or "") == p for m in b["cast"])), None)
    pick = pick or (with_cast[0] if with_cast else beats[0])
    look = look or {}
    first = next((m for b in with_cast for m in b["cast"] if m.get("who") == "the hero"), None)
    return {"big": str(c.get("big") or cover_text(script.title)), "beat": pick["id"],
            "layout": str(c.get("layout") or look.get("layout") or "hero"), "accent": look.get("accent", "#FFE14D"),
            "calm": (first or {}).get("pose") or "happy"}


def resolve_acts(cast: list[dict]) -> None:
    from ..stories.cli import resolve_acts as _resolve  # lazy: stories.cli imports this module

    _resolve(cast)


def step_props(d: Path, cfg: dict, script: ClipScript, timeline: dict, alignment: dict, images: dict, cuts: dict,
               sprites: dict, music: str | None) -> Path:
    from ..props import find_anchor_time, paginate

    by_id = {b["id"]: b for b in timeline["beats"]}
    capcfg = cfg.get("captions", {})
    beats, captions = [], []
    for i, b in enumerate(script.beats):
        t = by_id[b.id]
        off = t["start"]
        words = [{"text": w["text"], "start": round(off + w["start"], 3), "end": round(off + w["end"], 3)} for w in alignment[b.id]["words"]]
        hit = find_anchor_time(words, b.hit, off) if b.hit else off
        cut = cuts.get(b.id)
        beats.append({
            "id": b.id, "image": images[b.id], "start": round(off if i else 0.0, 3), "end": round(t["visual_end"], 3),
            "camera": b.camera, "effect": b.effect, "hit": round(hit, 3),
            "cutout": cut["cutout"] if cut else None, "bbox": cut["bbox"] if cut else None,
            "cast": sprites_mod.cast_props(cfg, b, sprites, script), "transition": sprites_mod.resolve_transition(script, i),
            "props": b.props,
            # set pieces are drawn in puppet units: px per unit for a medium-size figure, and the floor line
            "propK": float(cfg["image"].get("size_medium", 0.30)) * sprites_mod.FRAME_H / sprites_mod.KIT_FIGURE_H,
            "floor": float(cfg["image"].get("floor_y", 0.80)) * sprites_mod.FRAME_H,
        })  # fmt: skip
        resolve_acts(beats[-1]["cast"])  # items change hands at the hit (give, snatch…), shared with stories
        captions += paginate(words, max_words=int(capcfg.get("max_words", 2)), max_chars=int(capcfg.get("max_chars", 12)))
    if vector_bg(cfg) and all(b.cast is not None for b in script.beats):
        from .scenes import add_vector_sets, carry_props

        carry_props(script.beats, beats)
        add_vector_sets(d, script.beats, beats)
    props = {
        "meta": {"title": script.title, "fps": 30, "duration": timeline["duration"], "cover": cover_meta(script, beats, cfg.get("look"))},
        "audio": "audio/voice.wav",
        "music": music,
        "musicVolume": float(cfg.get("music", {}).get("volume", 0.10)),
        "beats": beats,
        "captions": captions,
    }
    p = d / "work" / "props.json"
    p.write_text(json.dumps(props, ensure_ascii=False, indent=1), encoding="utf-8")
    (STUDIO / "src" / "clip" / "dev-props.json").write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")
    return p


def remotion_bin() -> str:
    exe = STUDIO / "node_modules" / ".bin" / "remotion"
    if not exe.exists():
        raise ClipError("studio/node_modules chưa có — chạy: (cd studio && npm install)")
    return str(exe)


def step_render(d: Path, cfg: dict, script: ClipScript, props: Path) -> None:
    rb = remotion_bin()
    bundle = d / "work" / "bundle"
    out_dir = d / "out"
    out_dir.mkdir(exist_ok=True)
    log.info("bundle…")
    run([rb, "bundle", "src/index.ts", f"--public-dir={d / 'public'}", f"--out-dir={bundle}", "--log=error"], cwd=STUDIO)
    tmp, dst = out_dir / ".clip.rendering.mp4", out_dir / "clip.mp4"
    t0 = time.monotonic()
    log.info("render…")
    run([rb, "render", str(bundle), "Clip", str(tmp), f"--props={props}", f"--concurrency={int(cfg['render']['concurrency'])}",
         "--codec=h264", "--crf=18", "--pixel-format=yuv420p", "--audio-codec=aac", "--audio-bitrate=192k", "--log=error"], cwd=STUDIO)  # fmt: skip
    tmp.replace(dst)
    if subprocess.run([rb, "still", str(bundle), "ClipCover", str(out_dir / "cover.jpg"), f"--props={props}", "--image-format=jpeg",
                       "--jpeg-quality=94", "--timeout=120000", "--log=error"], cwd=STUDIO).returncode != 0:  # fmt: skip
        log.warning("ảnh bìa cover.jpg lỗi (video vẫn xong)")
    tags = " ".join(f"#{h.lstrip('#')}" for h in script.hashtags)
    (out_dir / "caption.txt").write_text(f"{script.title}\n\n{script.description}\n\n{tags}\n", encoding="utf-8")
    log.info("✔ %s (%.0fs)", dst.relative_to(ROOT), time.monotonic() - t0)


def cmd_cover(a: argparse.Namespace) -> None:
    """Re-render only the cover (clip.json `cover` edits are picked up) from the props of the last make."""
    d = clip_dir(a.slug)
    p = d / "work" / "props.json"
    if not p.exists():
        raise ClipError(f"{a.slug}: chưa make lần nào (thiếu work/props.json)")
    props = json.loads(p.read_text(encoding="utf-8"))
    props["meta"]["cover"] = cover_meta(load_script(d), props["beats"], load_cfg(d).get("look"))
    p.write_text(json.dumps(props, ensure_ascii=False, indent=1), encoding="utf-8")
    rb, bundle = remotion_bin(), d / "work" / "bundle"
    (d / "out").mkdir(exist_ok=True)
    run([rb, "bundle", "src/index.ts", f"--public-dir={d / 'public'}", f"--out-dir={bundle}", "--log=error"], cwd=STUDIO)
    run([rb, "still", str(bundle), "ClipCover", str(d / "out" / "cover.jpg"), f"--props={p}", "--image-format=jpeg", "--jpeg-quality=94",
         "--timeout=120000", "--log=error"], cwd=STUDIO)  # fmt: skip
    log.info("✔ %s", (d / "out" / "cover.jpg").relative_to(ROOT))


def build(a: argparse.Namespace, render: bool = True) -> Path:
    d = clip_dir(a.slug)
    with production(d):
        return _build(d, a, render)


def _build(d: Path, a: argparse.Namespace, render: bool) -> Path:
    cfg = load_cfg(d)
    script = load_script(d)
    log.info("── voice")
    timeline = step_voice(d, cfg, script)
    log.info("── align")
    alignment = step_align(d, script)
    log.info("── images")
    images = step_images(d, cfg, script, a.only or [])
    log.info("── sprites")
    sprites = step_sprites(d, cfg, script)
    log.info("── cutouts")
    cuts = step_cutouts(d, cfg, script, images)
    music = step_music(d, cfg, a.slug, float(timeline["duration"]))
    props = step_props(d, cfg, script, timeline, alignment, images, cuts, sprites, music)
    log.info("props: %d beat, %d trang phụ đề, %.1f giây", len(script.beats), len(json.loads(props.read_text())["captions"]), timeline["duration"])
    if render:
        log.info("── render")
        step_render(d, cfg, script, props)
    return props


def cmd_make(a: argparse.Namespace) -> None:
    build(a)


def cmd_images(a: argparse.Namespace) -> None:
    d = clip_dir(a.slug)
    with production(d):
        log.info("── images")
        cfg = load_cfg(d)
        script = load_script(d)
        images = step_images(d, cfg, script, a.only)
        log.info("── sprites")
        step_sprites(d, cfg, script)
        log.info("── cutouts")
        step_cutouts(d, cfg, script, images)


def cmd_preview(a: argparse.Namespace) -> None:
    a.only = []
    build(a, render=False)
    d = clip_dir(a.slug)
    run([remotion_bin(), "studio", "src/index.ts", f"--public-dir={d / 'public'}"], cwd=STUDIO)


def register(sub: argparse._SubParsersAction) -> None:
    """Adds the `clip` command group to the main bookvid CLI."""
    p = sub.add_parser("clip", help="video ngắn dọc kiểu hoạt hình người que (tách biệt pipeline sách)", description=__doc__,
                       formatter_class=argparse.RawDescriptionHelpFormatter)  # fmt: skip
    cs = p.add_subparsers(dest="clip_cmd", required=True)
    s = cs.add_parser("new", help="tạo clips/<slug>")
    s.add_argument("slug")
    s.add_argument("--kind", choices=KINDS, default="what-if")
    s.add_argument("--name", default="", help="tên hiển thị")
    s.set_defaults(fn=cmd_new)
    s = cs.add_parser("prompt", help="tạo prompt.txt để dán vào AI bất kỳ")
    s.add_argument("slug")
    s.set_defaults(fn=cmd_prompt)
    s = cs.add_parser("import", help="nhập câu trả lời của AI → clip.json")
    s.add_argument("slug")
    s.add_argument("file", nargs="?", default="")
    s.add_argument("--make", action="store_true", help="nhập xong làm video luôn")
    s.set_defaults(fn=cmd_import)
    s = cs.add_parser("cover", help="chỉ làm lại ảnh bìa out/cover.jpg từ lần make gần nhất")
    s.add_argument("slug")
    s.set_defaults(fn=cmd_cover)
    for name, fn, h in (("make", cmd_make, "voice → align → images → cutouts → render"),
                        ("images", cmd_images, "vẽ hình + tách nhân vật"),
                        ("preview", cmd_preview, "mở Remotion Studio")):  # fmt: skip
        s = cs.add_parser(name, help=h)
        s.add_argument("slug")
        s.add_argument("--only", nargs="*", default=[], help="beat id cần vẽ lại (vd b03)")
        s.set_defaults(fn=fn)
