"""Archive finished videos (books, clips, stories, facts, reads and tracks).

Move-to-USB copies and verifies the output before cleanup. Mark-as-posted skips the copy and
performs the same cleanup. Both actions keep scripts and notes, and record exported.json.

Runs in a background thread; the UI polls /api/export/status.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import threading
import time
import unicodedata
from contextlib import nullcontext
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..clips import cli as ccli
from ..stories import cli as scli
from ..tracks import TRACKS

router = APIRouter()
VOLUMES = Path("/Volumes")
LEFTOVERS = ("out", "cache", "work", "public")
MARKER = "exported.json"


def _server():
    from . import server

    return server


def item_root(kind: str) -> Path:
    if kind == "book":
        return _server().BOOKS
    if kind == "clip":
        return ccli.CLIPS
    if kind == "story":
        return scli.ROOT / "stories"
    if kind == "fact":
        return scli.ROOT / "facts"
    if kind == "read":
        return scli.ROOT / "reads"
    if kind.startswith("track-") and kind[6:] in TRACKS:
        return scli.ROOT / "markets" / kind[6:] / "stories"
    raise HTTPException(400, "mục không hợp lệ")


def item_env(kind: str):
    if kind in ("story", "fact", "read"):
        return scli.use_env(kind)
    if kind.startswith("track-") and kind[6:] in TRACKS:
        return scli.use_env(kind[6:])
    return nullcontext()


def item_dir(kind: str, slug: str) -> Path:
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        raise HTTPException(400, "mục không hợp lệ")
    d = item_root(kind) / slug
    if not d.is_dir():
        raise HTTPException(404, f"không thấy {slug}")
    return d


def item_title(kind: str, d: Path) -> str:
    if kind == "book":
        return _server().book_meta(d)["title"]
    with item_env(kind):
        if kind == "clip":
            from .clips_api import _meta

            return _meta(d).get("name") or d.name
        from .stories_api import _meta

        return _meta(d).get("name") or d.name


def safe_name(title: str) -> str:
    """Folder name that works on exFAT/FAT32/NTFS USB sticks: keep Vietnamese, drop forbidden chars."""
    t = unicodedata.normalize("NFC", title)
    t = re.sub(r'[\\/:*?"<>|\x00-\x1f]', " ", t)
    t = re.sub(r"\s+", " ", t).strip(" .")
    return t[:120] or "video"


def folder_bytes(p: Path) -> int:
    return sum(f.stat().st_size for f in p.rglob("*") if f.is_file())


def exported_info(d: Path) -> dict | None:
    try:
        return json.loads((d / MARKER).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None


def complete_and_cleanup(d: Path, info: dict) -> dict:
    info = {**info, "freed": sum(folder_bytes(d / x) for x in LEFTOVERS if (d / x).exists())}
    (d / MARKER).write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf-8")
    for x in LEFTOVERS:
        if (d / x).exists():
            shutil.rmtree(d / x)
    return info


def drives() -> list[dict]:
    """Writable external volumes (USB sticks / external disks), not the Mac's own disk."""
    out = []
    if not VOLUMES.is_dir():
        return out
    root_dev = os.stat("/").st_dev
    for v in sorted(VOLUMES.iterdir()):
        try:
            if v.name.startswith(".") or os.path.realpath(v) == "/" or v.stat().st_dev == root_dev:
                continue
            if not os.access(v, os.W_OK):
                continue  # mounted installers (.dmg) and read-only disks
            du = shutil.disk_usage(v)
        except OSError:
            continue
        out.append({"name": v.name, "path": str(v), "free": du.free, "total": du.total})
    return out


HIDDEN = {"System Volume Information", "$RECYCLE.BIN", "RECYCLER", "LOST.DIR"}


def volume_of(p: Path) -> Path:
    return Path(*p.parts[:3])  # /Volumes/<name>


def in_drive(path: str) -> Path:
    """Resolve a user-chosen folder and make sure it is on one of the external drives."""
    p = Path(os.path.realpath(path))
    roots = [Path(os.path.realpath(x["path"])) for x in drives()]
    if not any(p == r or r in p.parents for r in roots):
        raise HTTPException(400, "thư mục không nằm trên USB — cắm lại USB rồi tải lại danh sách")
    if not p.is_dir():
        raise HTTPException(404, "thư mục không còn tồn tại")
    return p


def busy(kind: str, slug: str, d: Path) -> bool:
    j = _server().JOBS.current
    job_slug = {
        "book": slug,
        "clip": f"clip:{slug}",
        "story": f"story:{slug}",
        "fact": f"fact:{slug}",
        "read": f"read:{slug}",
    }.get(kind, f"{kind[6:]}:{slug}" if kind.startswith("track-") else "")
    if j and j.state == "running" and j.slug == job_slug:
        return True
    return ccli.running_pid(d) is not None


def export_one(kind: str, slug: str, target: Path, log) -> dict:
    d = item_dir(kind, slug)
    src = d / "out"
    if exported_info(d):
        raise RuntimeError("mục này đã chuyển USB hoặc đánh dấu đã đăng trước đó")
    if busy(kind, slug, d):
        raise RuntimeError("đang được sản xuất — chờ xong rồi chuyển")
    files = [f for f in src.rglob("*") if f.is_file() and not f.name.startswith(".")] if src.is_dir() else []
    if not any(f.suffix.lower() == ".mp4" for f in files):
        raise RuntimeError("chưa có video")
    need = sum(f.stat().st_size for f in files)
    target.mkdir(parents=True, exist_ok=True)
    if shutil.disk_usage(target).free < need + 50 * 1024**2:
        raise RuntimeError(f"USB không đủ chỗ (cần {need / 1024**2:.0f} MB)")

    title = item_title(kind, d)
    name = safe_name(title)
    dest, k = target / name, 2
    while dest.exists():
        dest, k = target / f"{name} ({k})", k + 1
    part = dest.with_name(dest.name + ".partial")
    if part.exists():
        shutil.rmtree(part)

    log(f"chép {len(files)} file ({need / 1024**2:.0f} MB) → {dest}")
    for f in files:
        to = part / f.relative_to(src)
        to.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f, to)  # copyfile (not copy2): no macOS "._" metadata files on FAT/exFAT
        st = f.stat()
        os.utime(to, (st.st_atime, st.st_mtime))
        with open(to, "rb") as fh:
            os.fsync(fh.fileno())
    # macOS writes AppleDouble "._name" files on FAT/exFAT for extended attributes; on Windows/TVs
    # they show up as junk. They live only inside the folder we just created.
    if shutil.which("dot_clean"):
        subprocess.run(["dot_clean", "-m", str(part)], capture_output=True)
    for junk in part.rglob("._*"):
        junk.unlink(missing_ok=True)
    bad = [f.name for f in files if (part / f.relative_to(src)).stat().st_size != f.stat().st_size]
    if bad:
        raise RuntimeError(f"chép lỗi (sai dung lượng): {', '.join(bad[:3])} — chưa xoá gì trong máy")
    part.rename(dest)

    info = {"title": title, "action": "usb", "drive": volume_of(target).name, "dest": str(dest), "files": len(files), "bytes": need,
            "at": time.strftime("%Y-%m-%d %H:%M")}  # fmt: skip
    info = complete_and_cleanup(d, info)
    log(f"✔ {title}: đã chuyển, giải phóng {info['freed'] / 1024**2:.0f} MB trong máy")
    return info


def mark_posted_one(kind: str, slug: str, log) -> dict:
    d = item_dir(kind, slug)
    if exported_info(d):
        raise RuntimeError("mục này đã chuyển USB hoặc đánh dấu đã đăng trước đó")
    if busy(kind, slug, d):
        raise RuntimeError("đang được sản xuất — chờ xong rồi đánh dấu")
    files = [f for f in (d / "out").rglob("*") if f.is_file() and not f.name.startswith(".")] if (d / "out").is_dir() else []
    videos = [f for f in files if f.suffix.lower() == ".mp4"]
    if not videos:
        raise RuntimeError("chưa có video")

    title = item_title(kind, d)
    info = {
        "title": title, "action": "posted", "files": len(videos),
        "bytes": sum(f.stat().st_size for f in videos),
        "at": time.strftime("%Y-%m-%d %H:%M"),
    }
    info = complete_and_cleanup(d, info)
    log(f"✔ {title}: đã đánh dấu đăng, giải phóng {info['freed'] / 1024**2:.0f} MB trong máy")
    return info


# ── background run + status ────────────────────────────────────────────────────
STATE: dict = {"running": False, "action": "usb", "done": 0, "total": 0, "current": "", "log": [], "errors": [], "results": []}
LOCK = threading.Lock()


def _run(items: list[dict], target: Path | None, action: str) -> None:
    def log(msg: str) -> None:
        STATE["log"].append(f"{time.strftime('%H:%M:%S')} {msg}")

    for it in items:
        STATE["current"] = it["slug"]
        try:
            result = (export_one(it["kind"], it["slug"], target, log) if action == "usb"
                      else mark_posted_one(it["kind"], it["slug"], log))
            STATE["results"].append({**it, **result})
        except Exception as e:  # noqa: BLE001 — report and continue with the next item
            STATE["errors"].append(f"{it['slug']}: {e}")
            log(f"✖ {it['slug']}: {e}")
        STATE["done"] += 1
    STATE["running"], STATE["current"] = False, ""


class Item(BaseModel):
    kind: str
    slug: str


class ExportBody(BaseModel):
    dest: str  # a folder on a USB drive (the drive root or any folder inside it)
    items: list[Item]


class PostedBody(BaseModel):
    items: list[Item]


class NewFolder(BaseModel):
    path: str
    name: str


@router.get("/api/drives")
def list_drives() -> list[dict]:
    return drives()


@router.get("/api/folders")
def list_folders(path: str) -> dict:
    """Sub-folders of a folder on a USB drive (for the folder picker)."""
    p = in_drive(path)
    vol = volume_of(p)
    try:
        subs = sorted((c.name for c in p.iterdir() if c.is_dir() and not c.name.startswith(".")
                       and c.name not in HIDDEN and not c.name.endswith(".partial")), key=str.lower)  # fmt: skip
    except OSError as e:
        raise HTTPException(400, f"không đọc được thư mục: {e}") from e
    rel = p.relative_to(vol)
    return {"path": str(p), "drive": vol.name, "rel": "" if str(rel) == "." else str(rel),
            "parent": str(p.parent) if p != vol else None, "folders": subs}  # fmt: skip


@router.post("/api/folders")
def make_folder(body: NewFolder) -> dict:
    p = in_drive(body.path)
    name = safe_name(body.name.strip())
    if not body.name.strip():
        raise HTTPException(400, "cần tên thư mục")
    (p / name).mkdir(exist_ok=True)
    return {"path": str(p / name)}


@router.get("/api/export/candidates")
def candidates() -> list[dict]:
    """Every video item: finished video? already handled? size of what would be moved."""
    out = []
    kinds = ("book", "clip", "story", "fact", "read", *(f"track-{tk}" for tk in TRACKS))
    for kind in kinds:
        root = item_root(kind)
        if not root.is_dir():
            continue
        for d in sorted(root.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
            if not d.is_dir() or d.name.startswith((".", "_")):
                continue
            info = exported_info(d)
            vids = [f for f in (d / "out").rglob("*.mp4") if not f.name.startswith(".")] if (d / "out").is_dir() else []
            try:
                title = item_title(kind, d)
            except Exception:  # noqa: BLE001
                title = d.name
            out.append({"kind": kind, "slug": d.name, "title": title, "exported": info,
                        "ready": bool(vids) and not info,
                        "bytes": folder_bytes(d / "out") if vids else 0})  # fmt: skip
    return out


@router.post("/api/export")
def start_export(body: ExportBody) -> dict:
    target = in_drive(body.dest)
    if not body.items:
        raise HTTPException(400, "chưa chọn mục nào")
    for it in body.items:
        item_dir(it.kind, it.slug)
    _start_items(body.items, target, "usb")
    return {"ok": True}


def _start_items(items: list[Item], target: Path | None, action: str) -> None:
    with LOCK:
        if STATE["running"]:
            raise HTTPException(409, "đang xử lý một đợt khác")
        STATE.update(running=True, action=action, done=0, total=len(items), current="", log=[], errors=[], results=[])
    threading.Thread(target=_run, args=([it.model_dump() for it in items], target, action), daemon=True).start()


@router.post("/api/export/posted")
def start_mark_posted(body: PostedBody) -> dict:
    if not body.items:
        raise HTTPException(400, "chưa chọn mục nào")
    for it in body.items:
        item_dir(it.kind, it.slug)
    _start_items(body.items, None, "posted")
    return {"ok": True}


@router.get("/api/export/status")
def export_status() -> dict:
    return STATE
