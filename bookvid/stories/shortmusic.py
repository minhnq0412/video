"""The Short's music bed, mixed like a comedy YouTuber's (user 2026-12-16: "thêm nhiều nhạc nền và xử lý cho nó tốt").

- Several tracks a Short: the script's `~ nhạc <mood>` cues change the music where the story turns (vui → lén lút →
  hỗn loạn …); without cues one "vui" track plays. Tracks come from music/stories (free CC-BY, index.json tags each
  with moods), picked per story so two stories rarely sound alike and one Short never repeats a track.
- Each track starts at its first full bar (index.json "start"), not on a quiet intro: the first seconds of a Short count.
- Ducking: the music sits under the voice and swells back in the pauses (from the voice track's own envelope).
- Drops: on a punch sound (boom, tèn tèn, sốc, đĩa rít) the music falls away for a beat and comes back — the gag lands
  in near-silence. `~ tắt nhạc` keeps a whole line silent.
- Changes of mood cross-fade in 0.4 s (cut hard when they fall on a drop); the end fades out under the last line.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
from pathlib import Path

import numpy as np

from .. import audio

SR = 44100
DROP_KEYS = {"vine-boom", "dun-dun", "dramatic-hit", "record-scratch"}
DROP_HOLD, DROP_BACK = 1.0, 0.7  # s of near-silence after a punch sound, then the ramp back up
DUCK = 0.6  # music gain under the voice (pauses: 1.0) — about 4.5 dB of swell between lines
XFADE = 0.4
LEVEL = 0.1  # RMS of each stretch before ducking (-20 dBFS)


def _decode(path: Path) -> np.ndarray:
    r = subprocess.run([audio.ffmpeg(), "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                       capture_output=True, check=True)  # fmt: skip
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).copy()


def _loop(x: np.ndarray, start: float, n: int) -> np.ndarray:
    """n samples of the track from `start` s on, looped (back to `start`) with a short cross-fade at the join."""
    body = x[int(start * SR):] if int(start * SR) < len(x) - SR * 5 else x
    xf = int(1.0 * SR)
    out = body[:n].copy()
    while len(out) < n:
        ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
        tail = out[-xf:] * (1 - ramp) + body[:xf] * ramp
        out = np.concatenate([out[:-xf], tail, body[xf:]])
    return out[:n]


def pick_tracks(lib: Path, slug: str, moods: list[str]) -> dict[str, dict]:
    """One track per mood the Short uses, stable for the story; never the same track for two moods."""
    idx = json.loads((lib / "index.json").read_text(encoding="utf-8"))
    have = {k: v for k, v in idx.items() if (lib / f"{k}.mp3").exists()}
    used: set[str] = set()
    out = {}
    for mood in moods:
        pool = sorted(k for k, v in have.items() if mood in v.get("moods", []) and k not in used) or \
               sorted(k for k in have if k not in used) or sorted(have)  # fmt: skip
        k = pool[int(hashlib.sha1(f"{slug}|{mood}".encode()).hexdigest(), 16) % len(pool)]
        used.add(k)
        out[mood] = {"id": k, **have[k], "path": lib / f"{k}.mp3"}
    return out


def _voice_env(voice: Path, n: int) -> np.ndarray:
    """0..1 per sample: how much the narrator is speaking (fast attack, slow release so the music doesn't pump)."""
    v = _decode(voice).mean(axis=1)
    hop = int(0.02 * SR)
    m = len(v) // hop
    rms = np.sqrt((v[: m * hop].reshape(m, hop) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    on = np.clip((db + 45) / 12, 0, 1)  # -45 dBFS: silence; -33 dBFS and up: speech
    env = np.zeros_like(on)
    a, r = 1 - np.exp(-1 / (0.03 / 0.02)), 1 - np.exp(-1 / (0.45 / 0.02))
    e = 0.0
    for i, x in enumerate(on):
        e += (x - e) * (a if x > e else r)
        env[i] = e
    full = np.interp(np.arange(n) / hop, np.arange(len(env)), env).astype(np.float32)
    return full


def build(d: Path, lib: Path, tl: dict, beats: list, beat_sfx: dict, voice: Path, dst: Path) -> list[dict]:
    """Write the Short's music bed to `dst`; returns the tracks used (for the CC-BY credits)."""
    dur = float(tl["duration"])
    n = int(dur * SR)
    times = {b["id"]: (float(b["start"]), float(b["end"])) for b in tl["beats"]}
    # the mood of each stretch: from the first line on, changed by `~ nhạc …`; "off" holds one line only
    segs: list[tuple[float, str]] = []  # (start s, mood)
    silent: list[tuple[float, float]] = []
    mood = "vui"
    for i, b in enumerate(beats):
        if b.id not in times:
            continue
        cue = getattr(b, "music", "")
        s0 = 0.0 if not segs else times[b.id][0] - 0.15
        if cue == "off":
            nxt = next((times[x.id][0] for x in beats[i + 1:] if x.id in times), dur)
            silent.append((times[b.id][0] - 0.1, nxt - 0.05))
        elif cue and cue != mood:
            mood = cue
            segs.append((s0, mood))
            continue
        if not segs:
            segs.append((0.0, mood))
    moods = list(dict.fromkeys(m for _, m in segs))
    picks = pick_tracks(lib, d.name, moods)
    drops = sorted(at for v in beat_sfx.values() for (k, at) in ([tuple(x) for x in v] if v and isinstance(v[0], (list, tuple)) else [tuple(v)])
                   if k in DROP_KEYS)  # fmt: skip

    key = hashlib.sha1(json.dumps([dur, segs, silent, drops, [str(p["path"]) for p in picks.values()],
                                   voice.stat().st_mtime, Path(__file__).stat().st_mtime]).encode()).hexdigest()  # fmt: skip
    stamp = dst.with_suffix(".key")
    if dst.exists() and stamp.exists() and stamp.read_text() == key:
        return list(picks.values())

    bed = np.zeros((n, 2), dtype=np.float32)
    cache: dict[str, np.ndarray] = {}
    xf = int(XFADE * SR)
    for j, (s0, m) in enumerate(segs):
        p = picks[m]
        if p["id"] not in cache:
            cache[p["id"]] = _decode(p["path"])
        a = int(s0 * SR)
        b = int(segs[j + 1][0] * SR) if j + 1 < len(segs) else n
        # a mood that comes back (the ending calls back the opening) starts its tune again from the top
        piece = _loop(cache[p["id"]], float(p.get("start", 0.0)), b - a + xf)
        # every stretch at one loudness (LUFS-normalized tracks still differ ~7 dB in their busy middle): the music
        # must not jump louder or quieter where the mood changes
        piece *= LEVEL / max(1e-4, float(np.sqrt((piece[: b - a] ** 2).mean())))
        if j > 0:
            on_drop = any(abs(t - s0) < 0.6 for t in drops)
            if on_drop:
                piece[:xf] *= 0.0
            else:
                ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
                bed[a: a + xf] *= (1 - ramp[: len(bed[a: a + xf])])
                piece[:xf] *= ramp
        end = min(n, a + len(piece))
        bed[a:end] += piece[: end - a]

    # slow auto-level: a sparse track's quiet patch (Investigations dips ~9 dB at 0:45) comes up, a loud burst goes down —
    # 1.5 s windows, at most ×2.5 / ×0.5, so the bed stays even under the voice without pumping
    hop = SR // 10
    k = n // hop
    if k > 4:
        e = np.sqrt((bed[: k * hop].mean(axis=1).reshape(k, hop) ** 2).mean(axis=1) + 1e-9)
        e = np.convolve(e, np.ones(15) / 15, mode="same")
        lv = np.clip(LEVEL / np.maximum(e, 1e-4), 0.5, 2.5)
        bed *= np.interp(np.arange(n) / hop, np.arange(k), lv).astype(np.float32)[:, None]
    g = np.ones(n, dtype=np.float32)
    g *= 1 - (1 - DUCK) * _voice_env(voice, n)
    t = np.arange(n, dtype=np.float32) / SR
    for at in drops:
        # down in 60 ms to ~-20 dB, hold, back up
        dg = np.interp(t, [at - 0.06, at, at + DROP_HOLD, at + DROP_HOLD + DROP_BACK], [1, 0.1, 0.1, 1], left=1, right=1)
        g = np.minimum(g, dg.astype(np.float32))
    for a0, a1 in silent:
        sg = np.interp(t, [a0 - 0.15, a0, a1, a1 + 0.3], [1, 0, 0, 1], left=1, right=1)
        g = np.minimum(g, sg.astype(np.float32))
    fade = np.interp(t, [0, 0.25, dur - 2.0, dur], [0.4, 1, 1, 0]).astype(np.float32)
    bed *= (g * fade)[:, None]
    peak = float(np.abs(bed).max() or 1)
    if peak > 0.97:
        bed *= 0.97 / peak

    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_suffix(".part.mp3")
    r = subprocess.run([audio.ffmpeg(), "-y", "-v", "error", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-",
                        "-b:a", "192k", str(tmp)], input=bed.tobytes(), capture_output=True)  # fmt: skip
    if r.returncode != 0:
        tmp.unlink(missing_ok=True)
        raise audio.AudioError(f"music bed failed: {r.stderr.decode()[-300:]}")
    tmp.replace(dst)
    stamp.write_text(key)
    return list(picks.values())
