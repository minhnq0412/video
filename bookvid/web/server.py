"""Local web UI for bookvid (FastAPI). Start with:  .venv/bin/python -m bookvid ui

Binds to 127.0.0.1 only. Heavy work (voice / images / render) runs as a single background
`python -m bookvid …` subprocess at a time; the browser polls /api/job for progress.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
import threading
import time
import unicodedata
from collections import deque
from dataclasses import dataclass, field
from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from .. import __main__ as cli
from ..schema import Script, ScriptError
from ..scriptio import build_prompt, check_duration, fix_prompt, parse_any, to_markdown

ROOT = cli.ROOT
BOOKS = cli.BOOKS
STATIC = Path(__file__).parent / "static"
PREVIEWS = ROOT / "voices" / "previews"

# VieNeu v3 presets — Northern (miền Bắc) voices only, by user preference.
# Full library: 25 presets (15 Bắc, 3 Trung… see Vieneu().list_preset_voices()); any voice can also be cloned.
VOICES = [
    ("Thiền Tâm Đức", "Nam", "Bắc", "Kể chuyện"), ("Thiện Minh", "Nam", "Bắc", "Kể chuyện"),
    ("Thanh Bình", "Nam", "Bắc", "Kể chuyện"), ("Xuân Vĩnh", "Nam", "Bắc", "Tự nhiên"),
    ("Hải Đăng", "Nam", "Bắc", "Tự nhiên"), ("Phạm Tuyên", "Nam", "Bắc", "Tự nhiên"),
    ("Quốc Tuấn", "Nam", "Bắc", "Tự nhiên"), ("Adam bựa", "Nam", "Bắc", "Tự nhiên"),
    ("Minh Đức", "Nam", "Bắc", "Tin tức"),
    ("Ngọc Linh", "Nữ", "Bắc", "Kể chuyện"), ("Quỳnh Anh", "Nữ", "Bắc", "Đọc truyện"),
    ("Trúc Ly", "Nữ", "Bắc", "Tự nhiên"), ("Ngọc Huyền", "Nữ", "Bắc", "Tự nhiên"),
    ("Đoan Trang", "Nữ", "Bắc", "Tự nhiên"), ("Mai Anh", "Nữ", "Bắc", "Tin tức"),
    # central / southern presets (used for stories with many characters: each character gets its own voice)
    ("Quang Sơn", "Nam", "Trung", "Tự nhiên"), ("Thái Sơn", "Nam", "Nam", "Kể chuyện"), ("Đức Trí", "Nam", "Nam", "Đọc truyện"),
    ("Minh Triết", "Nam", "Nam", "Tin tức"), ("Adam", "Nam", "Nam", "Tự nhiên"),
    ("Ngọc Trân", "Nữ", "Trung", "Tự nhiên"), ("Thục Đoan", "Nữ", "Nam", "Kể chuyện"), ("Mỹ Duyên", "Nữ", "Nam", "Đọc truyện"),
    ("Thùy Dung", "Nữ", "Nam", "Tin tức"), ("Kim Thanh", "Nữ", "Nam", "Đọc truyện"),
]  # fmt: skip

STEPS = {
    "make": "Làm video",
    "voice": "Đọc lời",
    "align": "Căn phụ đề",
    "images": "Vẽ tranh",
    "props": "Ghép dữ liệu",
    "render": "Xuất video",
    "voice-preview": "Tạo giọng mẫu",
    "story-thumb": "Vẽ lại ảnh bìa",
}


# ── job runner ──────────────────────────────────────────────────────────────
@dataclass
class Job:
    id: int
    slug: str
    step: str
    args: list[str]
    state: str = "running"  # running | done | failed | cancelled
    stage: str = ""
    n: int = 0
    total: int = 0
    base: int = 0  # items of earlier counter series inside the same stage (long voice → short voice)
    part: int = 0  # total of the current series
    error: str = ""
    started: float = field(default_factory=time.time)
    ended: float | None = None
    log: deque = field(default_factory=lambda: deque(maxlen=400))
    proc: subprocess.Popen | None = None

    def public(self) -> dict:
        return {
            "id": self.id, "slug": self.slug, "step": self.step, "label": STEPS.get(self.step, self.step),
            "state": self.state, "stage": self.stage, "n": self.n, "total": self.total, "error": self.error,
            "started": self.started, "ended": self.ended, "log": list(self.log)[-80:],
        }  # fmt: skip


STAGE_RE = re.compile(r"── (\w+)")
COUNT_RE = re.compile(r"\[(\d+)/(\d+)\]")
NOISE = re.compile(r"HTTP Request:|Warning|warn\(|it/s\]|^\s*$")


class Jobs:
    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.current: Job | None = None
        self.seq = 0

    def start(self, slug: str, step: str, extra: list[str] | None = None) -> Job:
        with self.lock:
            if self.current and self.current.state == "running":
                raise HTTPException(409, f"Đang chạy: {self.current.public()['label']} ({self.current.slug})")
            self.seq += 1
            args = [step] + ([slug] if slug else []) + (extra or [])
            job = Job(self.seq, slug, step, args, stage=step)
            job.proc = subprocess.Popen(
                [sys.executable, "-u", "-m", "bookvid", *args],
                cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1,
            )  # fmt: skip
            self.current = job
            if sys.platform == "darwin" and shutil.which("caffeinate"):
                # Keep the Mac awake (idle + system sleep on AC) until this job's process exits —
                # overnight runs otherwise stall when the machine goes to sleep.
                subprocess.Popen(["caffeinate", "-i", "-s", "-w", str(job.proc.pid)])
        threading.Thread(target=self._pump, args=(job,), daemon=True).start()
        return job

    def _pump(self, job: Job) -> None:
        assert job.proc and job.proc.stdout
        for raw in job.proc.stdout:
            line = raw.rstrip()
            if NOISE.search(line):
                continue
            job.log.append(line)
            if m := STAGE_RE.search(line):
                job.stage, job.n, job.total, job.base, job.part = m.group(1), 0, 0, 0, 0
            elif m := COUNT_RE.search(line):
                n, tot = int(m.group(1)), int(m.group(2))
                if job.total and (tot != job.part or n < job.n - job.base):  # a new series in the same stage: keep counting on
                    job.base = job.total
                job.part, job.n, job.total = tot, job.base + n, job.base + tot
            if "✖" in line:
                job.error = line.split("✖", 1)[1].strip()
        code = job.proc.wait()
        job.ended = time.time()
        if job.state != "cancelled":
            job.state = "done" if code == 0 else "failed"
            if code != 0 and not job.error:
                job.error = next((l for l in reversed(job.log) if l.strip()), f"exit {code}")

    def cancel(self) -> None:
        with self.lock:
            j = self.current
            if j and j.state == "running" and j.proc:
                j.state = "cancelled"
                j.proc.terminate()


JOBS = Jobs()


# ── helpers ─────────────────────────────────────────────────────────────────
def slugify(text: str) -> str:
    t = unicodedata.normalize("NFKD", text.replace("đ", "d").replace("Đ", "D"))
    t = "".join(c for c in t if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:40] or "sach"


def book_path(slug: str) -> Path:
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        raise HTTPException(400, "slug không hợp lệ")
    d = BOOKS / slug
    if not d.is_dir():
        raise HTTPException(404, "không tìm thấy sách")
    return d


def read_json(p: Path) -> dict | None:
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None


def book_meta(d: Path) -> dict:
    cfg = cli.load_cfg(d)
    return {"title": cfg.get("title", d.name), "author": cfg.get("author", "")}


def voice_state(d: Path, script: Script | None) -> dict[str, Path | None]:
    """beat id → clip for its CURRENT text (None if that text hasn't been spoken yet)."""
    if not script:
        return {}
    from ..voice import clip_path

    cfg = cli.load_cfg(d)
    out: dict[str, Path | None] = {}
    for _, b in script.beats():
        c = clip_path(d, cfg, b.narration)
        out[b.id] = c if c.exists() else None
    return out


def book_status(d: Path) -> dict:
    notes = (d / "notes.md").read_text(encoding="utf-8") if (d / "notes.md").exists() else ""
    script, script_error = None, None
    if (d / "script.json").exists():
        try:
            script = Script.load(d / "script.json")
        except ScriptError as e:
            script_error = str(e)
    ids = [b.id for _, b in script.beats()] if script else []
    tl = read_json(d / "work" / "timeline.json") or {}
    vstate = voice_state(d, script)
    manifest = read_json(d / "public" / "images" / "manifest.json") or {}
    drawn = {k for k, v in manifest.items() if isinstance(v, dict) and (d / "public" / "images" / v["file"]).exists()}
    out = {f: (d / "out" / f"{f}.mp4") for f in ("tiktok", "youtube")}
    videos = {f: int(p.stat().st_mtime) for f, p in out.items() if p.exists()}
    script_mtime = (d / "script.json").stat().st_mtime if (d / "script.json").exists() else 0
    return {
        "notesWords": len(notes.split()),
        "hasScript": script is not None,
        "scriptError": script_error,
        "beats": len(ids),
        "words": script.word_count() if script else 0,
        "voiced": sum(1 for c in vstate.values() if c),
        "unvoiced": [i for i, c in vstate.items() if not c],
        "drawn": len([i for i in ids if i in drawn]),
        "duration": tl.get("duration"),
        "videos": videos,
        "videoStale": bool(videos) and max(videos.values()) < script_mtime,
    }


# ── API ─────────────────────────────────────────────────────────────────────
app = FastAPI(title="bookvid")


class NewBook(BaseModel):
    title: str
    author: str


class TextBody(BaseModel):
    text: str


class RunBody(BaseModel):
    step: str
    only: list[str] = []
    formats: list[str] = []


class SettingsBody(BaseModel):
    voice: str | None = None
    min_minutes: float | None = None
    max_minutes: float | None = None
    words_per_minute: int | None = None
    channel: str | None = None


@app.get("/api/books")
def list_books() -> list[dict]:
    BOOKS.mkdir(exist_ok=True)
    out = []
    for d in sorted(BOOKS.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
        if d.is_dir() and not d.name.startswith("."):
            thumb = d / "out" / "tiktok-thumbnail.jpg"
            out.append({"slug": d.name, **book_meta(d), "status": book_status(d),
                        "thumb": f"/media/{d.name}/out/tiktok-thumbnail.jpg" if thumb.exists() else None})  # fmt: skip
    return out


@app.post("/api/books")
def create_book(body: NewBook) -> dict:
    if not body.title.strip():
        raise HTTPException(400, "Cần tên sách")
    base = slugify(body.title)
    slug, k = base, 2
    while (BOOKS / slug).exists():
        slug, k = f"{base}-{k}", k + 1
    rc = cli.main(["new", slug, "--title", body.title.strip(), "--author", body.author.strip() or "Không rõ"])
    if rc != 0:
        raise HTTPException(500, "không tạo được sách")
    return {"slug": slug}


@app.delete("/api/books/{slug}")
def archive_book(slug: str) -> dict:
    d = book_path(slug)
    trash = BOOKS / ".trash"
    trash.mkdir(exist_ok=True)
    d.replace(trash / f"{slug}-{int(time.time())}")  # recoverable, never hard-deleted
    return {"ok": True}


@app.get("/api/books/{slug}")
def get_book(slug: str) -> dict:
    d = book_path(slug)
    script = read_json(d / "script.json")
    manifest = read_json(d / "public" / "images" / "manifest.json") or {}
    tl = read_json(d / "work" / "timeline.json") or {}
    clips = {b["id"]: b for b in tl.get("beats", [])}
    media = {}
    for bid, m in manifest.items():
        if isinstance(m, dict) and (d / "public" / "images" / m["file"]).exists():
            media.setdefault(bid, {})["image"] = f"/media/{slug}/public/images/{m['file']}"
    try:
        vstate = voice_state(d, Script.load(d / "script.json")) if script else {}
    except ScriptError:
        vstate = {}
    for bid, clip in vstate.items():
        m = media.setdefault(bid, {})
        if clip:  # ?v= busts the browser cache when the line is re-voiced
            m["audio"] = f"/api/books/{slug}/clip/{bid}?v={clip.stem}"
        else:
            m["voiceStale"] = True
        if bid in clips:
            m["start"] = clips[bid]["start"]
    return {
        "slug": slug, **book_meta(d), "status": book_status(d),
        "notes": (d / "notes.md").read_text(encoding="utf-8") if (d / "notes.md").exists() else "",
        "script": script, "scriptMd": (d / "script.md").read_text(encoding="utf-8") if (d / "script.md").exists() else "",
        "media": media, "music": _music_state(d),
        "shorts": [
            {**s, "url": f"/media/{slug}/out/shorts/{s['file']}?t={int((d / 'out' / 'shorts' / s['file']).stat().st_mtime)}"}
            for s in (read_json(d / "out" / "shorts" / "shorts.json") or [])
            if (d / "out" / "shorts" / s["file"]).exists()
        ],
        "post": {
            "tiktok": (d / "out" / "caption.txt").read_text(encoding="utf-8") if (d / "out" / "caption.txt").exists() else "",
            "youtube": (d / "out" / "youtube.txt").read_text(encoding="utf-8") if (d / "out" / "youtube.txt").exists() else "",
            "shorts": (d / "out" / "shorts" / "shorts.txt").read_text(encoding="utf-8") if (d / "out" / "shorts" / "shorts.txt").exists() else "",
        },
    }  # fmt: skip


@app.put("/api/books/{slug}/notes")
def save_notes(slug: str, body: TextBody) -> dict:
    (book_path(slug) / "notes.md").write_text(body.text, encoding="utf-8")
    return {"ok": True}


@app.post("/api/books/{slug}/prompt")
def make_prompt(slug: str) -> dict:
    d = book_path(slug)
    cfg = cli.load_cfg(d)
    text = build_prompt(
        notes=(d / "notes.md").read_text(encoding="utf-8"),
        title=cfg.get("title", slug), author=cfg.get("author", ""),
        min_minutes=float(cfg["llm"]["min_minutes"]), max_minutes=float(cfg["llm"]["max_minutes"]),
        wpm=int(cfg["pacing"]["words_per_minute"]),
        main_character="",
    )  # fmt: skip
    (d / "prompt.txt").write_text(text, encoding="utf-8")
    return {"prompt": text}


def _store_script(d: Path, script: Script) -> None:
    if (d / "script.json").exists():
        backup = d / "work" / f"script.{time.strftime('%Y%m%d-%H%M%S')}.json"
        backup.parent.mkdir(exist_ok=True)
        shutil.copy2(d / "script.json", backup)
    cli.save_script(d, script, cli.load_cfg(d))


class ImportBody(BaseModel):
    text: str
    auto: bool = False  # True → skip manual review: start "make" right after a valid import


@app.post("/api/books/{slug}/import")
def import_script(slug: str, body: ImportBody) -> JSONResponse:
    d = book_path(slug)
    try:
        script = parse_any(body.text)
    except ScriptError as e:
        return JSONResponse({"ok": False, "error": str(e), "fixPrompt": fix_prompt(str(e))}, status_code=422)
    cfg = cli.load_cfg(d)
    too = check_duration(script, float(cfg["llm"]["min_minutes"]), float(cfg["llm"]["max_minutes"]),
                         int(cfg["pacing"]["words_per_minute"]))  # fmt: skip
    if too:  # 5–10 min is a hard requirement → reject like a format error
        return JSONResponse({"ok": False, "error": too, "fixPrompt": fix_prompt(too)}, status_code=422)
    (d / "answer.txt").write_text(body.text, encoding="utf-8")
    _store_script(d, script)
    res = {"ok": True, "beats": len(script.beats()), "words": script.word_count(), "job": None, "busy": None,
           "fixes": script.fixes}
    if body.auto:
        try:
            res["job"] = JOBS.start(slug, "make").public()
        except HTTPException as e:  # another job running — script is saved, user can start later
            res["busy"] = e.detail
    return JSONResponse(res)


@app.put("/api/books/{slug}/script")
def save_script(slug: str, body: dict) -> JSONResponse:
    from ..scriptio import assign_ids

    d = book_path(slug)
    try:
        assign_ids(body)  # beats/sections added in the UI arrive without ids
        script = Script.from_dict(body)
    except ScriptError as e:
        return JSONResponse({"ok": False, "error": str(e)}, status_code=422)
    _store_script(d, script)
    return JSONResponse({"ok": True, "markdown": to_markdown(script)})


@app.put("/api/books/{slug}/script-md")
def save_script_md(slug: str, body: TextBody) -> JSONResponse:
    d = book_path(slug)
    try:
        script = parse_any(body.text)
    except ScriptError as e:
        return JSONResponse({"ok": False, "error": str(e)}, status_code=422)
    _store_script(d, script)
    return JSONResponse({"ok": True})


@app.get("/api/books/{slug}/clip/{beat_id}")
def beat_clip(slug: str, beat_id: str) -> FileResponse:
    """Voice clip for the beat's CURRENT text (never a stale one)."""
    d = book_path(slug)
    try:
        clip = voice_state(d, Script.load(d / "script.json")).get(beat_id)
    except ScriptError:
        clip = None
    if not clip:
        raise HTTPException(404, "câu này chưa được đọc lại")
    return FileResponse(clip, media_type="audio/wav")


def _music_state(d: Path) -> dict:
    from .. import music as musiclib

    s = musiclib.book_settings(d)
    used = read_json(d / "work" / "music-used.json")
    return {**s, "used": used if isinstance(used, list) else None}


@app.get("/api/music")
def music_library() -> list[dict]:
    from .. import music as musiclib

    return [{"id": t["id"], "name": t["name"], "duration": t["duration"], "url": f"/api/music/{t['id']}/file"}
            for t in musiclib.list_tracks()]  # fmt: skip


@app.post("/api/music")
async def music_upload(files: list[UploadFile]) -> dict:
    from .. import music as musiclib
    from ..audio import AudioError

    lufs = float(cli.load_cfg(None).get("music", {}).get("target_lufs", -14))
    added, errors = [], []
    scratch = ROOT / "music" / ".upload"
    scratch.mkdir(parents=True, exist_ok=True)
    for f in files:
        tmp = scratch / f"{int(time.time() * 1000)}{Path(f.filename or 'x.mp3').suffix[:6]}"
        tmp.write_bytes(await f.read())
        try:
            added.append(musiclib.add_track(tmp, f.filename or "track.mp3", lufs))
        except AudioError as e:
            errors.append(str(e))
        finally:
            tmp.unlink(missing_ok=True)
    return {"added": added, "errors": errors}


@app.get("/api/music/{tid}/file")
def music_file(tid: str) -> FileResponse:
    from .. import music as musiclib

    if not re.fullmatch(r"[a-z0-9-]+", tid) or not (musiclib.LIBRARY / f"{tid}.mp3").exists():
        raise HTTPException(404)
    return FileResponse(musiclib.LIBRARY / f"{tid}.mp3", media_type="audio/mpeg")


@app.delete("/api/music/{tid}")
def music_delete(tid: str) -> dict:
    from .. import music as musiclib

    musiclib.delete_track(tid)
    return {"ok": True}


class BookMusic(BaseModel):
    mode: str  # random | pick | none
    tracks: list[str] = []
    reshuffle: bool = False


@app.get("/api/books/{slug}/music")
def get_book_music(slug: str) -> dict:
    return _music_state(book_path(slug))


@app.put("/api/books/{slug}/music")
def put_book_music(slug: str, body: BookMusic) -> dict:
    from .. import music as musiclib
    from ..audio import AudioError

    d = book_path(slug)
    cur = musiclib.book_settings(d)
    try:
        musiclib.save_book_settings(d, body.mode, body.tracks, cur["shuffle"] + (1 if body.reshuffle else 0))
    except AudioError as e:
        raise HTTPException(400, str(e)) from e
    return _music_state(d)


@app.post("/api/books/{slug}/run")
def run_step(slug: str, body: RunBody) -> dict:
    book_path(slug)
    if body.step not in STEPS or body.step == "voice-preview":
        raise HTTPException(400, "bước không hợp lệ")
    extra: list[str] = []
    if body.only and body.step in ("images", "make"):
        extra += ["--only", *body.only]
    if body.formats and body.step in ("render", "make"):
        extra += ["--formats", ",".join(body.formats)]
    return JOBS.start(slug, body.step, extra).public()


@app.post("/api/books/{slug}/reveal")
def reveal(slug: str) -> dict:
    out = book_path(slug) / "out"
    if sys.platform == "darwin" and out.exists():
        subprocess.run(["open", str(out)])
    return {"ok": True}


@app.get("/api/job")
def job_status() -> dict | None:
    return JOBS.current.public() if JOBS.current else None


@app.post("/api/job/cancel")
def job_cancel() -> dict:
    JOBS.cancel()
    return {"ok": True}


def _preview_file(name: str) -> Path:
    import hashlib

    return PREVIEWS / f"{hashlib.sha1(name.encode()).hexdigest()[:10]}.wav"


@app.get("/api/voices")
def voices() -> list[dict]:
    return [
        {"name": n, "gender": g, "region": r, "style": s,
         "preview": f"/api/voices/preview/{i}" if _preview_file(n).exists() else None}
        for i, (n, g, r, s) in enumerate(VOICES)
    ]  # fmt: skip


@app.get("/api/voices/preview/{idx}")
def voice_preview(idx: int) -> FileResponse:
    if not 0 <= idx < len(VOICES) or not _preview_file(VOICES[idx][0]).exists():
        raise HTTPException(404)
    return FileResponse(_preview_file(VOICES[idx][0]), media_type="audio/wav")


@app.post("/api/voices/preview")
def make_previews(body: dict) -> dict:
    names = [n for n in body.get("names", []) if any(n == v[0] for v in VOICES)]
    if not names:
        raise HTTPException(400, "chưa chọn giọng")
    return JOBS.start("", "voice-preview", names).public()


@app.get("/api/settings")
def get_settings() -> dict:
    cfg = cli.load_cfg(None)
    return {
        "voice": cfg["voice"]["preset"],
        "min_minutes": cfg["llm"]["min_minutes"],
        "max_minutes": cfg["llm"]["max_minutes"],
        "words_per_minute": cfg["pacing"]["words_per_minute"],
        "narrator": " ".join(cfg["image"]["narrator"].split()),
        "channel": cfg.get("channel", ""),
        "imageModelReady": not _image_model_problem(cfg),
        "imageModelProblem": _image_model_problem(cfg),
    }


def _image_model_problem(cfg: dict) -> str | None:
    from ..workers.image_worker import model_problem

    return model_problem(Path(cfg["image"]["model_path"]))


@app.put("/api/settings")
def put_settings(body: SettingsBody) -> dict:
    p = ROOT / "settings.json"
    cur = read_json(p) or {}
    if body.voice is not None:
        if not any(body.voice == v[0] for v in VOICES):
            raise HTTPException(400, "giọng không tồn tại")
        cur.setdefault("voice", {})["preset"] = body.voice
    if body.min_minutes is not None or body.max_minutes is not None:
        lo = body.min_minutes if body.min_minutes is not None else cur.get("llm", {}).get("min_minutes", 5)
        hi = body.max_minutes if body.max_minutes is not None else cur.get("llm", {}).get("max_minutes", 10)
        lo, hi = max(1.0, min(20.0, float(lo))), max(1.0, min(20.0, float(hi)))
        cur.setdefault("llm", {}).update(min_minutes=min(lo, hi), max_minutes=max(lo, hi))
    if body.words_per_minute is not None:
        cur.setdefault("pacing", {})["words_per_minute"] = max(120, min(320, body.words_per_minute))
    if body.channel is not None:
        cur["channel"] = body.channel.strip()
    p.write_text(json.dumps(cur, ensure_ascii=False, indent=2), encoding="utf-8")
    return get_settings()


@app.get("/media/{slug}/{path:path}")
def media(slug: str, path: str) -> FileResponse:
    d = book_path(slug).resolve()
    f = (d / path).resolve()
    allowed = [(d / "public").resolve(), (d / "out").resolve()]
    if not any(f.is_relative_to(a) for a in allowed) or not f.is_file():
        raise HTTPException(404)
    return FileResponse(f)


from .clips_api import CLIP_STEPS, router as clips_router  # short clips (separate pipeline)

STEPS.update(CLIP_STEPS)
app.include_router(clips_router)
from .stories_api import STORY_STEPS, router as stories_router  # folk tales / literature (separate pipeline)

STEPS.update(STORY_STEPS)
app.include_router(stories_router)
from .facts_api import FACT_STEPS, router as facts_router  # Văn Vở-style comedic facts (separate pipeline)

STEPS.update(FACT_STEPS)

from .tracks_api import TRACK_STEPS, router as tracks_router  # foreign-market tracks: Mỹ, Nhật, Hàn (separate routes)

app.include_router(tracks_router)
STEPS.update(TRACK_STEPS)
app.include_router(facts_router)
from .reads_api import READ_STEPS, router as reads_router  # books on the story engine (classic puppets, separate data dir)

STEPS.update(READ_STEPS)
app.include_router(reads_router)
from .export_api import router as export_router  # move finished videos to a USB drive

app.include_router(export_router)
app.mount("/", StaticFiles(directory=STATIC, html=True), name="static")


def serve(port: int = 8765, open_browser: bool = True) -> None:
    import uvicorn
    import webbrowser

    url = f"http://127.0.0.1:{port}"
    if open_browser:
        threading.Timer(1.2, lambda: webbrowser.open(url)).start()
    print(f"bookvid UI → {url}  (Ctrl+C để tắt)")
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="warning")
