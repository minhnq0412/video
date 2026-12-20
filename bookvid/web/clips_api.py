"""Web API for short clips (clips/<slug>/). Mounted into the main UI by server.py; shares only the
single background-job slot with books (one heavy job at a time on this machine)."""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

from ..clips import ClipError
from ..clips import cli as ccli
from ..clips.prompt import FIX_PROMPT, build_prompt, check_length, parse_answer
from ..clips import sprites as sprites_mod
from ..clips.prompt import KIT_POSES
from ..stories import kitpreview
from ..clips.schema import ACTIONS, KINDS, POSES, SIZES, SLOTS, TRANSITIONS, ClipScript

router = APIRouter()
CLIPS = ccli.CLIPS
ROOT = ccli.ROOT

CLIP_STEPS = {"clip-make": "Làm video ngắn", "clip-images": "Vẽ lại hình (video ngắn)"}


def _server():
    from . import server  # late import: server imports this module

    return server


def clip_path(slug: str) -> Path:
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        raise HTTPException(400, "slug không hợp lệ")
    d = CLIPS / slug
    if not d.is_dir():
        raise HTTPException(404, "không tìm thấy clip")
    return d


def _read_json(p: Path):
    import json

    try:
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None
    except ValueError:
        return None


def _meta(d: Path) -> dict:
    import tomllib

    try:
        t = tomllib.loads((d / "clip.toml").read_text(encoding="utf-8")) if (d / "clip.toml").exists() else {}
    except ValueError:
        t = {}
    return {"name": t.get("name", d.name), "kind": t.get("kind", "what-if")}


def _script(d: Path) -> tuple[ClipScript | None, str | None]:
    if not (d / "clip.json").exists():
        return None, None
    try:
        return ClipScript.load(d / "clip.json"), None
    except ClipError as e:
        return None, str(e)


def _status(d: Path) -> dict:
    from ..voice import clip_path as tts_path

    script, err = _script(d)
    cfg = ccli.load_cfg(d)
    notes = (d / "notes.md").read_text(encoding="utf-8") if (d / "notes.md").exists() else ""
    manifest = _read_json(d / "public" / "images" / "manifest.json") or {}
    ids = [b.id for b in script.beats] if script else []
    drawn = [i for i in ids if i in manifest and (d / "public" / "images" / manifest[i]["file"]).exists()]
    cut = [i for i in drawn if (d / "public" / "cutouts" / manifest[i]["file"]).exists()]
    voiced = [b.id for b in script.beats if tts_path(d, cfg, b.narration).exists()] if script else []
    pairs = sprites_mod.needed(script) if script else []
    sprites_ready = sum(
        1 for who, pose in pairs
        if (ccli.SHARED_LIB / f"{sprites_mod.sprite_key(cfg, sprites_mod.sprite_prompt(cfg, script, who, pose))}.cut.png").exists()
    )
    tl = _read_json(d / "work" / "timeline.json") or {}
    video = d / "out" / "clip.mp4"
    vt = int(video.stat().st_mtime) if video.exists() else 0
    st = (d / "clip.json").stat().st_mtime if (d / "clip.json").exists() else 0
    wpm = int(cfg["pacing"]["words_per_minute"])
    return {
        "notesWords": len(notes.split()),
        "hasScript": script is not None,
        "scriptError": err,
        "beats": len(ids),
        "words": script.word_count() if script else 0,
        "estSeconds": round(script.word_count() / wpm * 60) if script else 0,
        "voiced": len(voiced),
        "drawn": len(drawn),
        "cut": len(cut),
        "sprites": len(pairs),
        "spritesReady": sprites_ready,
        "duration": tl.get("duration"),
        "video": vt,
        "videoStale": bool(vt) and vt < st,
        "producing": ccli.running_pid(d) is not None,  # CLI or web process is working on this clip
    }


def _run_log(d: Path) -> list[str]:
    p = d / "work" / "run.log"
    if not p.exists():
        return []
    lines = [l for l in p.read_text(encoding="utf-8", errors="replace").splitlines() if l.strip() and "it/s" not in l]
    return lines[-120:]


def _start(slug: str, step: str, argv: list[str]):
    """Same single job slot as the book pipeline (server.JOBS), with a `clip …` command line."""
    srv = _server()
    J = srv.JOBS
    if pid := ccli.running_pid(clip_path(slug)):
        raise HTTPException(409, f"Clip này đang được làm ở một tiến trình khác (pid {pid}) — chờ xong rồi thử lại")
    with J.lock:
        if J.current and J.current.state == "running":
            raise HTTPException(409, f"Đang chạy: {J.current.public()['label']} ({J.current.slug})")
        J.seq += 1
        job = srv.Job(J.seq, f"clip:{slug}", step, argv, stage=step)
        job.proc = subprocess.Popen([sys.executable, "-u", "-m", "bookvid", *argv], cwd=ROOT,
                                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)  # fmt: skip
        J.current = job
        if sys.platform == "darwin" and shutil.which("caffeinate"):
            subprocess.Popen(["caffeinate", "-i", "-s", "-w", str(job.proc.pid)])
    threading.Thread(target=J._pump, args=(job,), daemon=True).start()
    return job


class NewClip(BaseModel):
    name: str
    kind: str = "what-if"


class Text(BaseModel):
    text: str


class Kind(BaseModel):
    kind: str


class Import(BaseModel):
    text: str
    auto: bool = False


class Run(BaseModel):
    step: str
    only: list[str] = []


@router.get("/api/clips")
def list_clips() -> list[dict]:
    CLIPS.mkdir(exist_ok=True)
    out = []
    for d in sorted(CLIPS.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
        if not d.is_dir() or d.name.startswith((".", "_")):  # _sprites = shared library, not a clip
            continue
        script, _ = _script(d)
        manifest = _read_json(d / "public" / "images" / "manifest.json") or {}
        first = next(iter(manifest.values()), None) if manifest else None
        thumb = f"/clipmedia/{d.name}/public/images/{first['file']}" if first and (d / "public" / "images" / first["file"]).exists() else None
        out.append({"slug": d.name, **_meta(d), "title": script.title if script else "", "status": _status(d), "thumb": thumb})
    return out


@router.post("/api/clips")
def create_clip(body: NewClip) -> dict:
    if not body.name.strip():
        raise HTTPException(400, "Cần tên clip")
    if body.kind not in KINDS:
        raise HTTPException(400, "kind không hợp lệ")
    base = _server().slugify(body.name)
    slug, k = base, 2
    while (CLIPS / slug).exists():
        slug, k = f"{base}-{k}", k + 1
    ccli.cmd_new(argparse.Namespace(slug=slug, kind=body.kind, name=body.name.strip()))
    return {"slug": slug}


@router.delete("/api/clips/{slug}")
def archive_clip(slug: str) -> dict:
    d = clip_path(slug)
    trash = CLIPS / ".trash"
    trash.mkdir(exist_ok=True)
    d.replace(trash / f"{slug}-{int(time.time())}")
    return {"ok": True}


@router.get("/api/clips/{slug}")
def get_clip(slug: str) -> dict:
    from ..voice import clip_path as tts_path

    d = clip_path(slug)
    script, _ = _script(d)
    cfg = ccli.load_cfg(d)
    manifest = _read_json(d / "public" / "images" / "manifest.json") or {}
    media: dict[str, dict] = {}
    puppet, style, want = sprites_mod.puppet_on(cfg), cfg.get("puppet", {}).get("style", "classic"), []
    for b in script.beats if script else []:
        m = media.setdefault(b.id, {})
        f = manifest.get(b.id, {}).get("file")
        if f and (d / "public" / "images" / f).exists():
            m["image"] = f"/clipmedia/{slug}/public/images/{f}"
            if (d / "public" / "cutouts" / f).exists():
                m["cutout"] = f"/clipmedia/{slug}/public/cutouts/{f}"
        clip = tts_path(d, cfg, b.narration)
        if clip.exists():
            m["audio"] = f"/api/clips/{slug}/audio/{b.id}?v={clip.stem}"
        sp = []
        for c in b.cast or []:
            if puppet:  # vector puppet: its still preview (rendered in the background, shown on the next refresh)
                kit = sprites_mod.kit_for(cfg, script, c.who, c.outfit)
                kp = kitpreview.path_for(kit, c.pose, style)
                want.append((kit, c.pose, style))
                sp.append(f"/storykit/{kp.stem}.png" if kp.exists() else None)
                continue
            key = sprites_mod.sprite_key(cfg, sprites_mod.sprite_prompt(cfg, script, c.who, c.pose))
            cut = CLIPS / "_sprites" / f"{key}.cut.png"
            sp.append(f"/clipsprites/{key}.png" if cut.exists() else None)
        m["sprites"] = sp
    if want:
        kitpreview.ensure_async(None, f"clip:{slug}", want)
    out = d / "out"
    return {
        "slug": slug, **_meta(d), "status": _status(d),
        "notes": (d / "notes.md").read_text(encoding="utf-8") if (d / "notes.md").exists() else "",
        "script": _read_json(d / "clip.json"), "media": media,
        "wpm": int(cfg["pacing"]["words_per_minute"]),
        "length": cfg["length"],
        "video": f"/clipmedia/{slug}/out/clip.mp4?t={int((out / 'clip.mp4').stat().st_mtime)}" if (out / "clip.mp4").exists() else None,
        "caption": (out / "caption.txt").read_text(encoding="utf-8") if (out / "caption.txt").exists() else "",
        "runLog": _run_log(d),
        "vocab": {"poses": KIT_POSES if puppet else list(POSES), "slots": list(SLOTS), "actions": list(ACTIONS), "sizes": list(SIZES),
                  "transitions": list(TRANSITIONS)},
    }  # fmt: skip


@router.put("/api/clips/{slug}/notes")
def save_notes(slug: str, body: Text) -> dict:
    (clip_path(slug) / "notes.md").write_text(body.text, encoding="utf-8")
    return {"ok": True}


@router.put("/api/clips/{slug}/name")
def save_name(slug: str, body: Text) -> dict:
    """The clip name IS the idea the prompt is built from."""
    import json

    if not body.text.strip():
        raise HTTPException(400, "Ý tưởng không được để trống")
    p = clip_path(slug) / "clip.toml"
    text = p.read_text(encoding="utf-8") if p.exists() else ""
    line = f"name = {json.dumps(body.text.strip(), ensure_ascii=False)}"
    text, n = re.subn(r"(?m)^name\s*=.*$", lambda _: line, text)
    p.write_text(text if n else line + "\n" + text, encoding="utf-8")
    return {"ok": True}


@router.put("/api/clips/{slug}/kind")
def save_kind(slug: str, body: Kind) -> dict:
    if body.kind not in KINDS:
        raise HTTPException(400, "kind không hợp lệ")
    p = clip_path(slug) / "clip.toml"
    text = p.read_text(encoding="utf-8") if p.exists() else ""
    text, n = re.subn(r'(?m)^kind\s*=.*$', f'kind = "{body.kind}"', text)
    p.write_text(text if n else f'kind = "{body.kind}"\n' + text, encoding="utf-8")
    return {"ok": True}


@router.post("/api/clips/{slug}/prompt")
def make_prompt(slug: str) -> dict:
    d = clip_path(slug)
    cfg = ccli.load_cfg(d)
    text = build_prompt(idea=str(cfg.get("name") or slug), notes=(d / "notes.md").read_text(encoding="utf-8"),
                        kind=cfg.get("kind", "what-if"),
                        min_s=float(cfg["length"]["min_seconds"]), max_s=float(cfg["length"]["max_seconds"]),
                        wpm=int(cfg["pacing"]["words_per_minute"]), puppet=sprites_mod.puppet_on(cfg),
                        vector=ccli.vector_bg(cfg))  # fmt: skip
    (d / "prompt.txt").write_text(text, encoding="utf-8")
    return {"prompt": text}


def _store(d: Path, script: ClipScript) -> None:
    if (d / "clip.json").exists():
        bak = d / "work" / f"clip.{time.strftime('%Y%m%d-%H%M%S')}.json"
        bak.parent.mkdir(exist_ok=True)
        shutil.copy2(d / "clip.json", bak)
    script.save(d / "clip.json")


@router.post("/api/clips/{slug}/import")
def import_answer(slug: str, body: Import) -> JSONResponse:
    d = clip_path(slug)
    cfg = ccli.load_cfg(d)
    try:
        script = parse_answer(body.text)
        too = check_length(script, float(cfg["length"]["min_seconds"]), float(cfg["length"]["max_seconds"]),
                           int(cfg["pacing"]["words_per_minute"]))  # fmt: skip
        if too:
            raise ClipError(too)
    except ClipError as e:
        return JSONResponse({"ok": False, "error": str(e), "fixPrompt": FIX_PROMPT.format(error=e)}, status_code=422)
    (d / "answer.txt").write_text(body.text, encoding="utf-8")
    _store(d, script)
    res = {"ok": True, "beats": len(script.beats), "words": script.word_count(), "fixes": script.fixes}
    if body.auto:
        try:
            res["job"] = _start(slug, "clip-make", ["clip", "make", slug]).public()
        except HTTPException as e:
            res["busy"] = e.detail
    return JSONResponse(res)


@router.put("/api/clips/{slug}/script")
def save_script(slug: str, body: dict) -> JSONResponse:
    d = clip_path(slug)
    try:
        script = ClipScript.from_dict(body)
    except ClipError as e:
        return JSONResponse({"ok": False, "error": str(e)}, status_code=422)
    _store(d, script)
    return JSONResponse({"ok": True, "fixes": script.fixes, "status": _status(d)})


@router.get("/api/clips/{slug}/audio/{bid}")
def beat_audio(slug: str, bid: str) -> FileResponse:
    from ..voice import clip_path as tts_path

    d = clip_path(slug)
    script, _ = _script(d)
    beat = next((b for b in script.beats if b.id == bid), None) if script else None
    if not beat:
        raise HTTPException(404)
    f = tts_path(d, ccli.load_cfg(d), beat.narration)
    if not f.exists():
        raise HTTPException(404)
    return FileResponse(f, media_type="audio/wav")


@router.post("/api/clips/{slug}/run")
def run(slug: str, body: Run) -> dict:
    clip_path(slug)
    if body.step == "make":
        return _start(slug, "clip-make", ["clip", "make", slug]).public()
    if body.step == "images":
        return _start(slug, "clip-images", ["clip", "images", slug, "--only", *body.only]).public()
    raise HTTPException(400, "bước không hợp lệ")


@router.post("/api/clips/{slug}/reveal")
def reveal(slug: str) -> dict:
    out = clip_path(slug) / "out"
    if sys.platform == "darwin" and out.exists():
        subprocess.run(["open", str(out)])
    return {"ok": True}


@router.get("/clipsprites/{key}.png")
def sprite_file(key: str) -> FileResponse:
    if not re.fullmatch(r"[0-9a-f]{16}", key):
        raise HTTPException(400)
    f = CLIPS / "_sprites" / f"{key}.cut.png"
    if not f.exists():
        raise HTTPException(404)
    return FileResponse(f)


@router.get("/clipmedia/{slug}/{path:path}")
def media(slug: str, path: str) -> FileResponse:
    d = clip_path(slug).resolve()
    f = (d / path).resolve()
    if not any(f.is_relative_to((d / sub).resolve()) for sub in ("public", "out")) or not f.is_file():
        raise HTTPException(404)
    return FileResponse(f)
