"""Background-music library + per-book selection + chapter-aware music bed.

Library:  music/library/<id>.mp3 (loudness-normalised on upload) + music/library/index.json (display names)
Per book: books/<slug>/music.json  {"mode": "random"|"pick"|"none", "tracks": [ids], "shuffle": int}

The bed is assembled to exactly the video length. When a track runs out, the switch to the next
track happens at the latest CHAPTER START that still fits (the music swells there anyway), with a
crossfade — never mid-sentence unless a single chapter is longer than the track itself.
"""

from __future__ import annotations

import hashlib
import json
import random
import re
import subprocess
import unicodedata
from pathlib import Path

from .audio import AudioError, ffmpeg, media_seconds

ROOT = Path(__file__).resolve().parent.parent
LIBRARY = ROOT / "music" / "library"
INDEX = LIBRARY / "index.json"
MODES = ("random", "pick", "none")
MIN_PLAY = 30.0  # never switch to another track sooner than this


# ── library ─────────────────────────────────────────────────────────────────
def _index() -> dict:
    try:
        return json.loads(INDEX.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}


def _save_index(idx: dict) -> None:
    LIBRARY.mkdir(parents=True, exist_ok=True)
    tmp = INDEX.with_suffix(".tmp")
    tmp.write_text(json.dumps(idx, ensure_ascii=False, indent=1), encoding="utf-8")
    tmp.replace(INDEX)


def list_tracks() -> list[dict]:
    idx = _index()
    out = []
    for p in sorted(LIBRARY.glob("*.mp3")):
        meta = idx.get(p.stem, {})
        out.append({"id": p.stem, "name": meta.get("name", p.stem), "duration": meta.get("duration"), "path": p})
    return sorted(out, key=lambda t: t["name"].lower())


def _slug(name: str) -> str:
    t = unicodedata.normalize("NFKD", name.replace("đ", "d").replace("Đ", "D"))
    t = "".join(c for c in t if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:40] or "track"


def add_track(src: Path, display_name: str, target_lufs: float = -14.0) -> dict:
    """Normalise loudness (so volume settings mean the same for every track) and store in the library."""
    LIBRARY.mkdir(parents=True, exist_ok=True)
    base = _slug(Path(display_name).stem)
    tid, k = base, 2
    while (LIBRARY / f"{tid}.mp3").exists():
        tid, k = f"{base}-{k}", k + 1
    out = LIBRARY / f"{tid}.mp3"
    part = out.with_suffix(".part.mp3")
    r = subprocess.run(
        [ffmpeg(), "-y", "-v", "error", "-i", str(src), "-vn", "-af", f"loudnorm=I={target_lufs}:TP=-1.5:LRA=11",
         "-ac", "2", "-ar", "44100", "-b:a", "192k", str(part)],
        capture_output=True, text=True,
    )  # fmt: skip
    if r.returncode != 0:
        part.unlink(missing_ok=True)
        raise AudioError(f"Không đọc được file nhạc '{display_name}': {r.stderr.strip()[:200]}")
    part.replace(out)
    idx = _index()
    idx[tid] = {"name": Path(display_name).stem, "duration": round(media_seconds(out), 1)}
    _save_index(idx)
    return {"id": tid, **idx[tid]}


def delete_track(tid: str) -> None:
    if not re.fullmatch(r"[a-z0-9-]+", tid):
        raise AudioError("id không hợp lệ")
    (LIBRARY / f"{tid}.mp3").unlink(missing_ok=True)
    idx = _index()
    idx.pop(tid, None)
    _save_index(idx)


# ── per-book selection ──────────────────────────────────────────────────────
def book_settings(book_dir: Path) -> dict:
    try:
        s = json.loads((book_dir / "music.json").read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        s = {}
    mode = s.get("mode") if s.get("mode") in MODES else "random"
    return {"mode": mode, "tracks": [t for t in s.get("tracks", []) if isinstance(t, str)], "shuffle": int(s.get("shuffle", 0))}


def save_book_settings(book_dir: Path, mode: str, tracks: list[str], shuffle: int) -> dict:
    if mode not in MODES:
        raise AudioError(f"mode phải là một trong {MODES}")
    s = {"mode": mode, "tracks": tracks, "shuffle": shuffle}
    (book_dir / "music.json").write_text(json.dumps(s, ensure_ascii=False, indent=1), encoding="utf-8")
    return s


def sequence_for(book_dir: Path) -> list[dict]:
    """Ordered tracks to play for this book ([] = no music)."""
    s = book_settings(book_dir)
    lib = {t["id"]: t for t in list_tracks()}
    if s["mode"] == "none" or not lib:
        return []
    if s["mode"] == "pick":
        return [lib[t] for t in s["tracks"] if t in lib]
    # random: stable per book (re-exports keep the same music) until the user asks for a reshuffle
    ids = sorted(lib)
    rng = random.Random(f"{book_dir.name}|{s['shuffle']}|{','.join(ids)}")
    rng.shuffle(ids)
    return [lib[i] for i in ids]


# ── bed assembly ────────────────────────────────────────────────────────────
def plan_bed(tracks: list[dict], duration: float, chapter_starts: list[float], xfade: float) -> list[dict]:
    """[{track, start, end}] covering [0, duration]; switches land on chapter starts when possible."""
    segs: list[dict] = []
    t, i = 0.0, 0
    while t < duration - 0.05:
        tr = tracks[i % len(tracks)]
        length = float(tr["duration"] or media_seconds(tr["path"]))
        runs_out = t + length
        if runs_out >= duration:
            segs.append({"track": tr, "start": t, "end": duration})
            break
        fits = [c for c in chapter_starts if t + min(MIN_PLAY, length / 2) <= c <= runs_out - xfade]
        switch = max(fits) if fits else runs_out - xfade
        segs.append({"track": tr, "start": t, "end": switch + xfade})
        t, i = switch, i + 1
    return segs


def build_bed(book_dir: Path, duration: float, chapter_starts: list[float], xfade: float = 3.0) -> tuple[Path | None, list[str]]:
    """Render public/audio/music-bed.mp3 for this book. Returns (path or None, track names used)."""
    tracks = sequence_for(book_dir)
    out = book_dir / "public" / "audio" / "music-bed.mp3"
    if not tracks:
        out.unlink(missing_ok=True)
        return None, []
    segs = plan_bed(tracks, duration, sorted(c for c in chapter_starts if c > 0), xfade)
    sig = json.dumps([[s["track"]["id"], round(s["start"], 2), round(s["end"], 2)] for s in segs])
    key = hashlib.sha1(f"{sig}|{[ (s['track']['path'].stat().st_mtime) for s in segs]}|{duration:.2f}".encode()).hexdigest()
    stamp = out.with_suffix(".key")
    names = [s["track"]["name"] for s in segs]
    if out.exists() and stamp.exists() and stamp.read_text() == key:
        return out, names

    args = [ffmpeg(), "-y", "-v", "error"]
    chains, labels = [], []
    for n, s in enumerate(segs):
        args += ["-i", str(s["track"]["path"])]
        seg_len = s["end"] - s["start"]
        f = [f"atrim=0:{seg_len:.3f}", "asetpts=N/SR/TB"]
        if n > 0:
            f.append(f"afade=t=in:d={xfade:.2f}")
        else:
            f.append("afade=t=in:d=1.5")
        if n < len(segs) - 1:
            f.append(f"afade=t=out:st={max(0.0, seg_len - xfade):.3f}:d={xfade:.2f}")
        delay = int(round(s["start"] * 1000))
        f.append(f"adelay={delay}|{delay}")
        chains.append(f"[{n}:a]{','.join(f)}[s{n}]")
        labels.append(f"[s{n}]")
    graph = ";".join(chains) + f";{''.join(labels)}amix=inputs={len(segs)}:normalize=0:dropout_transition=0,atrim=0:{duration:.3f}[out]"
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(".part.mp3")
    r = subprocess.run(args + ["-filter_complex", graph, "-map", "[out]", "-ac", "2", "-ar", "44100", "-b:a", "192k", str(tmp)],
                       capture_output=True, text=True)  # fmt: skip
    if r.returncode != 0:
        tmp.unlink(missing_ok=True)
        raise AudioError(f"dựng nhạc nền thất bại: {r.stderr.strip()[-300:]}")
    tmp.replace(out)
    stamp.write_text(key)
    return out, names
