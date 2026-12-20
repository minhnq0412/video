"""Web API for story videos (stories/<slug>/). Mounted by server.py; shares the single background-job
slot with books and clips (one heavy job at a time on this machine)."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import threading
import time
import tomllib
from pathlib import Path

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.routing import APIRoute
from pydantic import BaseModel

from ..clips import cli as ccli
from ..stories import StoryError
from ..stories import art, kitpreview
from ..stories import cli as scli
from ..stories.prompt import FIX_PROMPT
from ..stories.schema import ACTIONS, AGES, CAMERAS, EFFECTS, EMOTIONS, GENDERS, MOODS, POSES, SHOTS, CAST_SLOTS, TRANSITIONS, StoryScript
from ..stories.sfx import GHOST_SFX

class _StoryRoute(APIRoute):
    def get_route_handler(self):
        orig = super().get_route_handler()

        async def handler(request):
            with scli.use_env("story"):
                return await orig(request)

        return handler


router = APIRouter(route_class=_StoryRoute)
ROOT = scli.ROOT

STORY_STEPS = {"story-make": "Làm video truyện", "story-images": "Vẽ lại hình (truyện)", "story-draft": "Bản nháp 3D (không giọng)",
               "story-still": "Ảnh xem trước"}


def _server():
    from . import server

    return server


def story_path(slug: str) -> Path:
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        raise HTTPException(400, "slug không hợp lệ")
    d = scli.STORIES / slug
    if not d.is_dir() or slug.startswith("_"):
        raise HTTPException(404, "không tìm thấy truyện")
    return d


def _read_json(p: Path):
    try:
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else None
    except ValueError:
        return None


def _meta(d: Path) -> dict:
    try:
        t = tomllib.loads((d / scli.ITEM_TOML).read_text(encoding="utf-8")) if (d / scli.ITEM_TOML).exists() else {}
    except ValueError:
        t = {}
    return {"name": t.get("title", d.name), "author": t.get("author", ""), "kind": t.get("kind", "folk"), "pov": t.get("pov", "")}


def _script(d: Path) -> tuple[StoryScript | None, str | None]:
    if not (d / scli.ITEM_JSON).exists():
        return None, None
    try:
        return StoryScript.load(d / scli.ITEM_JSON), None
    except StoryError as e:
        return None, str(e)


def _sprite_paths(cfg: dict, script: StoryScript) -> dict[tuple, Path]:
    steps = cfg["image"]["steps"]
    return {jk: scli.LIB / f"{art._key(j['prompt'], j['w'], j['h'], steps)}.cut.png" for jk, j in art.sprite_jobs(cfg, script, script.all_beats()).items()}


def _status(d: Path) -> dict:
    from ..stories.voice import clip_path, voices

    script, err = _script(d)
    cfg = scli.load_cfg(d)
    wpm = int(cfg["pacing"]["words_per_minute"])
    out = d / "out"
    videos = {w: int((out / f"{w}.mp4").stat().st_mtime) for w in ("long", "short") if (out / f"{w}.mp4").exists()}
    st = (d / scli.ITEM_JSON).stat().st_mtime if (d / scli.ITEM_JSON).exists() else 0
    s = {
        "notesWords": len(((d / "notes.md").read_text(encoding="utf-8") if (d / "notes.md").exists() else "").split()),
        "hasScript": script is not None,
        "scriptError": err,
        "chapters": len(script.chapters) if script else 0,
        "beats": len(script.long_beats()) if script else 0,
        "shortBeats": len(script.short.beats) if script and script.short else 0,
        "words": script.word_count() if script else 0,
        "estMinutes": round(script.word_count() / wpm, 1) if script else 0,
        "shortSeconds": round(script.short_word_count() / wpm * 60) if script else 0,
        "voiced": 0, "lines": 0, "sprites": 0, "spritesReady": 0, "places": 0, "placesReady": 0,
        "duration": (_read_json(d / "work" / "timeline-long.json") or {}).get("duration"),
        "videos": videos,
        "videoStale": bool(videos) and min(videos.values()) < st,
        "producing": ccli.running_pid(d) is not None,
    }  # fmt: skip
    if script:
        cast = voices(cfg, script)
        beats = script.all_beats()
        s["lines"] = len(beats)
        s["voiced"] = sum(1 for b in beats if clip_path(d, cfg, script, b, cast).exists())
        sp = _sprite_paths(cfg, script)
        s["sprites"], s["spritesReady"] = len(sp), sum(1 for p in sp.values() if p.exists())
        manifest = _read_json(d / "public" / "bg" / "manifest.json") or {}
        # only the places that get a picture: bg_mode "vector" draws most scenes live, so they are not counted here
        wanted = {(w, b.place) for w in scli.which_list(script) for b in scli.bg_beats(cfg, script, scli.beats_of(script, w))
                  if art.uses_place(b)}
        s["places"] = len(wanted)
        s["placesReady"] = sum(1 for w, pid in wanted if (m := manifest.get(f"{w}:{pid}")) and (d / "public" / "bg" / m["file"]).exists())
    return s


def _run_log(d: Path) -> list[str]:
    p = d / "work" / "run.log"
    if not p.exists():
        return []
    return [l for l in p.read_text(encoding="utf-8", errors="replace").splitlines() if l.strip() and "it/s" not in l][-150:]


def _start(slug: str, step: str, argv: list[str]):
    srv = _server()
    J = srv.JOBS
    if pid := ccli.running_pid(story_path(slug)):
        raise HTTPException(409, f"Truyện này đang được làm ở một tiến trình khác (pid {pid}) — chờ xong rồi thử lại")
    with J.lock:
        if J.current and J.current.state == "running":
            raise HTTPException(409, f"Đang chạy: {J.current.public()['label']} ({J.current.slug})")
        J.seq += 1
        kind = (step.split("-")[1] if step.startswith("track-") else "fact" if step.startswith("fact-")
                else "read" if step.startswith("read-") else "story")
        job = srv.Job(J.seq, f"{kind}:{slug}", step, argv, stage=step)
        job.proc = subprocess.Popen([sys.executable, "-u", "-m", "bookvid", *argv], cwd=ROOT,
                                    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)  # fmt: skip
        J.current = job
        if sys.platform == "darwin" and shutil.which("caffeinate"):
            subprocess.Popen(["caffeinate", "-i", "-s", "-w", str(job.proc.pid)])
    threading.Thread(target=J._pump, args=(job,), daemon=True).start()
    return job


class NewStory(BaseModel):
    title: str
    author: str = ""
    kind: str = "folk"
    pov: str = ""


class Text(BaseModel):
    text: str


class Info(BaseModel):
    title: str
    author: str = ""
    kind: str = "folk"
    pov: str = ""


class Import(BaseModel):
    text: str
    auto: bool = False


class Run(BaseModel):
    step: str
    only: list[str] = []


@router.get("/api/stories")
def list_stories() -> list[dict]:
    scli.STORIES.mkdir(exist_ok=True)
    out = []
    for d in sorted(scli.STORIES.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
        if not d.is_dir() or d.name.startswith((".", "_")):
            continue
        script, _ = _script(d)
        thumb = f"/storymedia/{d.name}/out/thumbnail.jpg" if (d / "out" / "thumbnail.jpg").exists() else None
        out.append({"slug": d.name, **_meta(d), "title": script.title if script else "", "status": _status(d), "thumb": thumb})
    return out


@router.post("/api/stories")
def create_story(body: NewStory) -> dict:
    if not body.title.strip():
        raise HTTPException(400, "Cần tên truyện")
    if body.kind not in scli.KINDS:
        raise HTTPException(400, "kind không hợp lệ")
    base = _server().slugify(body.title)
    slug, k = base, 2
    while (scli.STORIES / slug).exists():
        slug, k = f"{base}-{k}", k + 1
    scli.cmd_new(argparse.Namespace(slug=slug, title=body.title.strip(), author=body.author.strip(), kind=body.kind, pov=body.pov.strip()))
    return {"slug": slug}


@router.post("/api/stories/{slug}/duplicate")
def duplicate_story(slug: str) -> dict:
    """a copy to write a variant / sequel from: the script, notes and settings, none of the rendered media"""
    d = story_path(slug)
    base = f"{slug}-ban-sao"
    new, k = base, 2
    while (scli.STORIES / new).exists():
        new, k = f"{base}-{k}", k + 1
    nd = scli.STORIES / new
    nd.mkdir()
    for name in ("story.toml", "notes.md", "script.txt", "story.json"):
        if (d / name).exists():
            shutil.copy2(d / name, nd / name)
    t = nd / scli.ITEM_TOML
    if t.exists():
        txt = t.read_text(encoding="utf-8")
        txt = re.sub(r'(?m)^(title\s*=\s*")(.*)(")', lambda m: f"{m.group(1)}{m.group(2)} (bản sao){m.group(3)}", txt, count=1)
        t.write_text(txt, encoding="utf-8")
    return {"slug": new}


@router.delete("/api/stories/{slug}")
def archive_story(slug: str) -> dict:
    d = story_path(slug)
    trash = scli.STORIES / ".trash"
    trash.mkdir(exist_ok=True)
    d.replace(trash / f"{slug}-{int(time.time())}")
    return {"ok": True}


@router.get("/api/stories/{slug}")
def get_story(slug: str) -> dict:
    from ..stories.voice import clip_path, voices

    d = story_path(slug)
    script, _ = _script(d)
    cfg = scli.load_cfg(d)
    media: dict[str, dict] = {}
    cast_voices: dict[str, dict] = {}
    if script:
        cast_voices = voices(cfg, script)
        sp = _sprite_paths(cfg, script)
        manifest = _read_json(d / "public" / "bg" / "manifest.json") or {}
        for w in scli.which_list(script):
            for b in scli.beats_of(script, w):
                m = media.setdefault(b.id, {})
                if art.uses_place(b) and (mm := manifest.get(f"{w}:{b.place}")) and (d / "public" / "bg" / mm["file"]).exists():
                    m["bg"] = f"/storymedia/{slug}/public/bg/{mm['file']}"
                if b.shot == "insert":
                    m["sprites"] = [f"/storysprites/{p.name[:16]}.png" if (p := sp.get(("object", b.object, ""))) and p.exists() else None]
                else:
                    kind = art.sprite_kind(b)
                    pics = []
                    for c in (b.cast[:1] if b.shot == "closeup" else b.cast):
                        kit = kitpreview.kit_of(script, c.who)
                        if kit:  # vector character: its still preview
                            kp = kitpreview.path_for(kit, c.pose, cfg.get("puppet", {}).get("style", "classic"))
                            pics.append(f"/storykit/{kp.stem}.png" if kp.exists() else None)
                        else:
                            pics.append(f"/storysprites/{p.name[:16]}.png" if (p := sp.get((kind, c.who, c.pose))) and p.exists() else None)
                    m["sprites"] = pics
                clip = clip_path(d, cfg, script, b, cast_voices)
                if clip.exists():
                    m["audio"] = f"/api/stories/{slug}/audio/{b.id}?v={clip.stem}"
    style = cfg.get("puppet", {}).get("style", "classic")
    portraits: dict[str, str | None] = {}
    if script:
        kitpreview.ensure_async(script, slug, style=style)
        for c in script.characters:
            k = kitpreview.kit_of(script, c.name)
            if k:
                kp = kitpreview.path_for(k, "standing", style)
                portraits[c.name] = f"/storykit/{kp.stem}.png" if kp.exists() else None
        np = kitpreview.path_for("narrator", "standing", style)
        portraits["narrator"] = f"/storykit/{np.stem}.png" if np.exists() else None
    out = d / "out"
    vid = lambda w: f"/storymedia/{slug}/out/{w}.mp4?t={int((out / f'{w}.mp4').stat().st_mtime)}" if (out / f"{w}.mp4").exists() else None  # noqa: E731
    txt = lambda n: (out / n).read_text(encoding="utf-8") if (out / n).exists() else ""  # noqa: E731
    server = _server()
    return {
        "slug": slug, **_meta(d), "status": _status(d),
        "notes": (d / "notes.md").read_text(encoding="utf-8") if (d / "notes.md").exists() else "",
        "script": _read_json(d / scli.ITEM_JSON), "media": media, "portraits": portraits,
        "voices": {k: {"preset": v["preset"], "pitch": v["pitch"], "clone": bool(v["ref"])} for k, v in cast_voices.items()},
        "wpm": int(cfg["pacing"]["words_per_minute"]), "length": cfg["length"],
        "videos": {"long": vid("long"), "short": vid("short")},
        "drafts": {w: vid(f"draft-{w}") for w in ("long", "short")},
        "stills": {w: f"/storymedia/{slug}/out/draft-{w}.png?t={int((out / f'draft-{w}.png').stat().st_mtime)}" if (out / f"draft-{w}.png").exists() else None
                   for w in ("long", "short")},
        "plain": (d / "script.txt").read_text(encoding="utf-8") if (d / "script.txt").exists() else "",
        "render": {k: cfg.get("render", {}).get(k, dv) for k, dv in (("look", "3d"), ("camera_short", "clip"), ("camera_long", "cinema"))},
        "thumb": f"/storymedia/{slug}/out/thumbnail.jpg?t={int((out / 'thumbnail.jpg').stat().st_mtime)}" if (out / "thumbnail.jpg").exists() else None,
        "cover_short": f"/storymedia/{slug}/out/cover-short.jpg?t={int((out / 'cover-short.jpg').stat().st_mtime)}" if (out / "cover-short.jpg").exists() else None,
        "cover": f"/storymedia/{slug}/out/cover-tiktok.jpg?t={int((out / 'cover-tiktok.jpg').stat().st_mtime)}" if (out / "cover-tiktok.jpg").exists() else None,
        "youtube": txt("youtube.txt"), "shortCaption": txt("short.txt"),
        "runLog": _run_log(d),
        "vocab": {"poses": list(POSES), "slots": list(CAST_SLOTS), "actions": list(ACTIONS), "shots": list(SHOTS), "moods": list(MOODS),
                  "emotions": list(EMOTIONS), "cameras": list(CAMERAS), "effects": list(EFFECTS), "transitions": list(TRANSITIONS),
                  "sfx": {k: v["label"] for k, v in GHOST_SFX.items()},
                  "genders": list(GENDERS), "ages": list(AGES), "presets": [v[0] for v in server.VOICES]},
    }  # fmt: skip


@router.put("/api/stories/{slug}/notes")
def save_notes(slug: str, body: Text) -> dict:
    (story_path(slug) / "notes.md").write_text(body.text, encoding="utf-8")
    return {"ok": True}


@router.put("/api/stories/{slug}/info")
def save_info(slug: str, body: Info) -> dict:
    """Title / author / kind / pov live in story.toml (the prompt is built from them)."""
    if not body.title.strip():
        raise HTTPException(400, "Tên truyện không được để trống")
    if body.kind not in scli.KINDS:
        raise HTTPException(400, "kind không hợp lệ")
    p = story_path(slug) / scli.ITEM_TOML
    text = p.read_text(encoding="utf-8") if p.exists() else ""
    for k, v in (("title", body.title.strip()), ("author", body.author.strip()), ("kind", body.kind), ("pov", body.pov.strip())):
        line = f"{k} = {json.dumps(v, ensure_ascii=False)}"
        text, n = re.subn(rf"(?m)^{k}\s*=.*$", lambda _: line, text, count=1)
        if not n:
            text = line + "\n" + text
    p.write_text(text, encoding="utf-8")
    return {"ok": True}


@router.post("/api/stories/{slug}/prompt")
def make_prompt(slug: str) -> dict:
    d = story_path(slug)
    text = scli.build_prompt_for(d)
    (d / "prompt.txt").write_text(text, encoding="utf-8")
    return {"prompt": text}


@router.post("/api/stories/{slug}/import")
def import_answer(slug: str, body: Import) -> JSONResponse:
    d = story_path(slug)
    try:
        script = scli.parse_and_check(d, body.text)
    except StoryError as e:
        return JSONResponse({"ok": False, "error": str(e), "fixPrompt": FIX_PROMPT.format(error=e)}, status_code=422)
    (d / "answer.txt").write_text(body.text, encoding="utf-8")
    warnings = scli.import_warnings(d, script)
    scli.store(d, script)
    deepen = d / "deepen_prompt.txt"
    res = {"ok": True, "warnings": warnings, "deepenPrompt": deepen.read_text(encoding="utf-8") if deepen.exists() else "", "chapters": len(script.chapters), "beats": len(script.long_beats()), "words": script.word_count(),
           "shortBeats": len(script.short.beats) if script.short else 0, "fixes": script.fixes,
           "budget": art.drawing_budget(scli.load_cfg(d), script, scli.LIB)}  # fmt: skip
    if body.auto:
        try:
            res["job"] = _start(slug, "story-make", ["story", "make", slug]).public()
        except HTTPException as e:
            res["busy"] = e.detail
    return JSONResponse(res)


@router.put("/api/stories/{slug}/script")
def save_script(slug: str, body: dict) -> JSONResponse:
    d = story_path(slug)
    try:
        script = StoryScript.from_dict(body)
    except StoryError as e:
        return JSONResponse({"ok": False, "error": str(e)}, status_code=422)
    scli.store(d, script)
    return JSONResponse({"ok": True, "fixes": [f for f in script.fixes if "short" not in f], "status": _status(d), "script": json.loads(script.to_json())})


class RenderOpts(BaseModel):
    look: str = "3d"
    camera_short: str = "clip"
    camera_long: str = "cinema"


@router.get("/api/plain-ai-prompt")
def plain_ai_prompt(topic: str = "", minutes: float = 15) -> dict:
    from ..stories.cli import ai_prompt

    return {"prompt": ai_prompt(topic, minutes)}


@router.get("/api/plain-example")
def plain_example() -> dict:
    from ..stories.plainscript import EXAMPLE, __doc__ as guide

    return {"example": EXAMPLE, "guide": guide.split("Quy tắc:", 1)[1].strip()}


@router.get("/api/plain-vocab")
def plain_vocab() -> dict:
    """the library for the script editor: set pieces and hand-held things (name → English description), Vietnamese words"""
    from ..stories import plainscript as ps
    from ..stories.schema import VOCAB

    vi_f = Path(ps.__file__).with_name("prop_vi.json")
    vi = json.loads(vi_f.read_text(encoding="utf-8")) if vi_f.exists() else {}
    return {"props": VOCAB["props"], "items": VOCAB["items"], "vi": vi,
            "itemWords": sorted({k for k in ps.ITEM_WORDS}), "propWords": sorted(ps.PROP_WORDS),
            "poseWords": sorted({k for k, _ in ps.POSE_WORDS}), "actWords": sorted({k for k, _, _ in ps.ACT_WORDS})}


class PlainText(BaseModel):
    text: str


@router.post("/api/plain-check")
def plain_check(body: PlainText) -> JSONResponse:
    """Dry run of the plain format: how each line was read (place, shot, speaker, poses, held things, props), nothing saved."""
    from ..stories.plainscript import plain_to_script

    try:
        script, notes = plain_to_script(body.text)
    except Exception as e:  # noqa: BLE001
        return JSONResponse({"ok": False, "error": str(e)}, status_code=422)

    def beat(b) -> dict:
        cast = []
        for c in b.cast:
            bits = [c.pose]
            if c.pose_after:
                bits.append(f"→{c.pose_after}")
            if c.action and c.action != "idle":
                bits.append(c.action)
            if c.holding:
                bits.append(f"cầm {c.holding}")
            if c.act:
                bits.append(f"{c.act} {c.with_}".strip())
            if c.to:
                bits.append(f"đi→{c.to}")
            if c.on:
                bits.append(f"trên {c.on}")
            cast.append({"who": c.who, "at": c.at, "what": " · ".join(bits)})
        return {"id": b.id, "speaker": b.speaker, "line": b.line, "place": b.place, "shot": b.shot, "emotion": b.emotion,
                "hit": b.hit, "pause": b.pause, "effect": b.effect, "cast": cast, "props": [p.get("kind", "") for p in b.props]}

    secs = [{"title": c.title, "beats": [beat(b) for b in c.beats]} for c in script.chapters]
    if script.short:
        secs.append({"title": f"SHORT · {script.short.title}", "beats": [beat(b) for b in script.short.beats]})
    return JSONResponse({"ok": True, "warnings": notes, "sections": secs, "title": script.title,
                         "characters": [{"name": c.name, "kit": getattr(c, "kit", None)} for c in script.characters]})


@router.post("/api/stories/{slug}/plain")
def import_plain(slug: str, body: Import) -> JSONResponse:
    """A script typed by hand on the web, in the plain format (stories/plainscript.py): no AI, no length check."""
    from ..stories.plainscript import plain_to_script

    d = story_path(slug)
    (d / "script.txt").write_text(body.text, encoding="utf-8")
    try:
        script, notes = plain_to_script(body.text)
    except StoryError as e:
        return JSONResponse({"ok": False, "error": str(e)}, status_code=422)
    except Exception as e:  # noqa: BLE001 — a typo in a hand-written script must never be a 500
        return JSONResponse({"ok": False, "error": f"không đọc được kịch bản: {e}"}, status_code=422)
    scli.store(d, script)
    res = {"ok": True, "warnings": notes, "chapters": len(script.chapters), "beats": len(script.long_beats()), "words": script.word_count(),
           "shortBeats": len(script.short.beats) if script.short else 0, "characters": [c.name for c in script.characters],
           "places": [p.id for p in script.places]}
    if body.auto:
        try:
            res["job"] = _start(slug, "story-draft", ["story", "draft", slug, "--which", "short"]).public()
        except HTTPException as e:
            res["busy"] = e.detail
    return JSONResponse(res)


@router.put("/api/stories/{slug}/render")
def save_render(slug: str, body: RenderOpts) -> dict:
    """look / camera per story, in story.toml [render] (over stories.toml)."""
    if body.look not in ("2d", "2.5d", "3d") or body.camera_short not in ("clip", "cinema") or body.camera_long not in ("clip", "cinema"):
        raise HTTPException(400, "giá trị không hợp lệ")
    p = story_path(slug) / scli.ITEM_TOML
    text = p.read_text(encoding="utf-8") if p.exists() else ""
    vals = {"look": body.look, "camera_short": body.camera_short, "camera_long": body.camera_long}
    if not re.search(r"(?m)^\[render\]\s*$", text):
        text = text.rstrip("\n") + "\n\n[render]\n"
    parts = re.split(r"(?m)^(\[render\]\s*\n)", text, maxsplit=1)
    head, hdr, rest = parts[0], parts[1], parts[2]
    m = re.search(r"(?m)^\[", rest)
    body_s, tail = (rest[: m.start()], rest[m.start():]) if m else (rest, "")
    for k, v in vals.items():
        line = f'{k} = "{v}"'
        body_s, n = re.subn(rf"(?m)^{k}\s*=.*$", line, body_s, count=1)
        if not n:
            body_s = line + "\n" + body_s
    p.write_text(head + hdr + body_s + tail, encoding="utf-8")
    return {"ok": True}


@router.get("/api/stories/{slug}/audio/{bid}")
def beat_audio(slug: str, bid: str) -> FileResponse:
    from ..stories.voice import clip_path

    d = story_path(slug)
    script, _ = _script(d)
    beat = next((b for b in script.all_beats() if b.id == bid), None) if script else None
    if not beat:
        raise HTTPException(404)
    f = clip_path(d, scli.load_cfg(d), script, beat)
    if not f.exists():
        raise HTTPException(404)
    return FileResponse(f, media_type="audio/wav")


@router.post("/api/stories/{slug}/run")
def run(slug: str, body: Run) -> dict:
    story_path(slug)
    if body.step == "make":
        return _start(slug, "story-make", ["story", "make", slug]).public()
    if body.step == "thumb":
        return _start(slug, "story-thumb", ["story", "thumb", slug]).public()
    if body.step == "images":
        return _start(slug, "story-images", ["story", "images", slug, "--only", *body.only]).public()
    if body.step in ("draft", "draft-long", "draft-short"):
        w = body.step.split("-")[1] if "-" in body.step else "all"
        return _start(slug, "story-draft", ["story", "draft", slug, "--which", w]).public()
    if body.step in ("still-long", "still-short"):
        w = body.step.split("-")[1]
        fr = int(body.only[0]) if body.only and body.only[0].isdigit() else 60
        return _start(slug, "story-still", ["story", "draft", slug, "--which", w, "--frame", str(fr)]).public()
    raise HTTPException(400, "bước không hợp lệ")


@router.post("/api/stories/{slug}/reveal")
def reveal(slug: str) -> dict:
    out = story_path(slug) / "out"
    if sys.platform == "darwin" and out.exists():
        subprocess.run(["open", str(out)])
    return {"ok": True}


@router.get("/storykit/{key}.png")
def kit_file(key: str) -> FileResponse:
    if not re.fullmatch(r"[0-9a-f]{16}", key):
        raise HTTPException(400)
    f = kitpreview.KIT_DIR / f"{key}.png"
    if not f.exists():
        raise HTTPException(404)
    return FileResponse(f)


@router.get("/storysprites/{key}.png")
def sprite_file(key: str) -> FileResponse:
    if not re.fullmatch(r"[0-9a-f]{16}", key):
        raise HTTPException(400)
    f = scli.LIB / f"{key}.cut.png"
    if not f.exists():
        raise HTTPException(404)
    return FileResponse(f)


@router.get("/storymedia/{slug}/{path:path}")
def media(slug: str, path: str) -> FileResponse:
    d = story_path(slug).resolve()
    f = (d / path).resolve()
    if not any(f.is_relative_to((d / sub).resolve()) for sub in ("public", "out")) or not f.is_file():
        raise HTTPException(404)
    return FileResponse(f)
