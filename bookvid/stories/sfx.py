"""Spooky sound effects (hiệu ứng âm thanh ma mị) — strictly for `stories` with `kind == "ghost"`.

Non-ghost kinds (folk, literature, history) and other modes/tracks (reads, facts, us/jp/kr) never load or
trigger anything here. Assets live in `music/sfx/ghost/*.wav` and are synthesized locally on demand using
stdlib DSP + ffmpeg so no external download is needed.
"""

from __future__ import annotations

import logging
import math
import random
import re
import shutil
import struct
import subprocess
import wave
from pathlib import Path

from .. import audio
from .schema import GHOST_SFX as _SCHEMA_GHOST_SFX, GHOST_SFX_ALIASES, Beat, StoryScript

log = logging.getLogger("bookvid.story")
ROOT = Path(__file__).resolve().parents[2]
GHOST_SFX_DIR = ROOT / "music" / "sfx" / "ghost"
SR = 44_100
AMBIENT_KEY = "ambient-night"

GHOST_SFX: dict[str, dict[str, str]] = {
    "eerie-swell": {"label": "Âm u dâng lên", "desc": "tiếng rờn rợn dâng lên trước/sau khoảnh khắc căng thẳng"},
    "door-creak": {"label": "Cửa kẽo kẹt", "desc": "cánh cửa gỗ kẽo kẹt mở ra trong đêm"},
    "knock": {"label": "Tiếng gõ cửa", "desc": "ba tiếng gõ cửa cốc cốc vang trong im lặng"},
    "footsteps": {"label": "Tiếng bước chân", "desc": "tiếng bước chân chậm rãi vang trong hành lang / ngõ tối"},
    "wind-howl": {"label": "Gió rít đêm khuya", "desc": "tiếng gió lạnh rít qua mái nhà / rặng tre"},
    "ghost-whisper": {"label": "Tiếng thì thầm ma mị", "desc": "hơi thở / tiếng thì thầm văng vẳng rờn rợn"},
    "bell-toll": {"label": "Tiếng chuông âm u", "desc": "tiếng chuông đồng / chuông chùa ngân trầm trong đêm"},
    "heartbeat": {"label": "Tim đập thình thịch", "desc": "nhịp tim dồn dập khi hoảng sợ, nín thở"},
    "thunder": {"label": "Sấm rền", "desc": "tiếng sấm sét rền vang đêm giông bão"},
    "jumpscare": {"label": "Giật mình / Hù", "desc": "tiếng chói gắt + trầm nặng khi bóng ma bất ngờ xuất hiện"},
}
assert tuple(GHOST_SFX) == _SCHEMA_GHOST_SFX

_STORM_RE = re.compile(r"\b(storm|thunder|lightning)\b|sấm|chớp|giông|bão", re.I)
_KW_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"gõ cửa|cộc cộc|cốc cốc|tiếng gõ|\bknock", re.I), "knock"),
    (re.compile(r"kẽo kẹt|cọt kẹt|mở cửa|cánh cửa|then cửa|\bcreak", re.I), "door-creak"),
    (re.compile(r"bước chân|tiếng bước|lộp cộp|dấu chân|\bfootstep", re.I), "footsteps"),
    (re.compile(r"tiếng chuông|chuông chùa|chuông đồng|hồi chuông|\bbell\b", re.I), "bell-toll"),
    (re.compile(r"sấm|chớp|giông|sét|\bthunder|\blightning", re.I), "thunder"),
    (re.compile(r"thì thầm|văng vẳng|tiếng khóc|tiếng cười|ai gọi|gọi tên|\bwhisper", re.I), "ghost-whisper"),
    (re.compile(r"gió rít|gió lùa|gió thổi|rặng tre|lạnh sống lưng|rùng mình|\bwind", re.I), "wind-howl"),
    (re.compile(r"tim đập|thình thịch|nín thở|hoảng hốt|run rẩy|\bheartbeat", re.I), "heartbeat"),
]


def normalize_sfx(value: str) -> str:
    """Normalize a beat `sfx` value to '', 'none', or a canonical GHOST_SFX key."""
    v = re.sub(r"[\s_]+", "-", str(value or "").strip().lower()).strip("-")
    if not v:
        return ""
    v = GHOST_SFX_ALIASES.get(v, v)
    return v if (v == "none" or v in GHOST_SFX) else ""


def is_ghost_sfx_enabled(cfg: dict, track: str = "") -> bool:
    """Strictly true ONLY for Vietnamese `stories` with kind == 'ghost' and [sfx] enabled = true."""
    return not track and str(cfg.get("kind") or "") == "ghost" and bool(cfg.get("sfx", {}).get("enabled", False))


# ── synthesis ───────────────────────────────────────────────────────────────
def _write_wav_f32(path: Path, samples: list[float], peak_db: float = -3.0) -> None:
    peak = max((abs(x) for x in samples), default=0.0)
    target = 10 ** (peak_db / 20.0)
    scale = (target / peak) if peak > 1e-6 else 1.0
    fade = min(int(0.015 * SR), len(samples) // 6)
    pcm = bytearray(len(samples) * 2)
    for i, x in enumerate(samples):
        env = 1.0
        if i < fade:
            env = i / max(1, fade)
        elif i >= len(samples) - fade:
            env = (len(samples) - 1 - i) / max(1, fade)
        v = max(-1.0, min(1.0, x * scale * env))
        struct.pack_into("<h", pcm, i * 2, int(v * 32767))
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(pcm))


def _ff_post(raw: Path, dst: Path, af: str, peak_db: float = -3.0) -> None:
    tmp = dst.with_suffix(".tmp.wav")
    r = subprocess.run(
        [audio.ffmpeg(), "-y", "-v", "error", "-i", str(raw), "-af", af, "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", str(tmp)],
        capture_output=True, text=True,
    )
    if r.returncode != 0:
        tmp.unlink(missing_ok=True)
        raise RuntimeError(f"sfx ffmpeg failed for {dst.name}: {r.stderr.strip()[:200]}")
    # Peak normalize cleanly to target dBFS
    with wave.open(str(tmp), "rb") as w:
        raw_bytes = w.readframes(w.getnframes())
    vals = [s[0] / 32768.0 for s in struct.iter_unpack("<h", raw_bytes)]
    _write_wav_f32(dst, vals, peak_db=peak_db)
    tmp.unlink(missing_ok=True)
    raw.unlink(missing_ok=True)


def _synth_eerie_swell(dst: Path) -> None:
    dur = 2.8
    n = int(dur * SR)
    rng = random.Random(101)
    buf = [0.0] * n
    lp = 0.0
    freqs = (98.0, 103.8, 146.8, 196.0, 207.6, 293.7)
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * min(1.0, u / 0.72)) ** 1.6 if u < 0.72 else math.exp(-(u - 0.72) * 8.5)
        tone = sum(math.sin(2 * math.pi * f * t + 0.4 * math.sin(2 * math.pi * 0.45 * t)) / (k + 1) for k, f in enumerate(freqs))
        lp = 0.96 * lp + 0.04 * rng.uniform(-1.0, 1.0)
        buf[i] = env * (0.65 * tone + 0.9 * lp)
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=45,lowpass=f=1800,aecho=0.8:0.88:55|110:0.45|0.3,afade=t=in:d=0.25,afade=t=out:st=2.0:d=0.8", peak_db=-4.0)


def _synth_jumpscare(dst: Path) -> None:
    dur = 1.35
    n = int(dur * SR)
    rng = random.Random(202)
    buf = [0.0] * n
    ph_sub = 0.0
    for i in range(n):
        t = i / SR
        sub_f = 38.0 + 95.0 * math.exp(-t * 14.0)
        ph_sub += 2 * math.pi * sub_f / SR
        sub = math.sin(ph_sub) * math.exp(-t * 4.5)
        screech = (
            math.sin(2 * math.pi * 698.5 * t + 2.2 * math.sin(2 * math.pi * 31.0 * t))
            + 0.85 * math.sin(2 * math.pi * 740.0 * t + 1.8 * math.sin(2 * math.pi * 43.0 * t))
            + 0.65 * math.sin(2 * math.pi * 1046.5 * t)
            + 0.50 * math.sin(2 * math.pi * 1480.0 * t)
        ) * math.exp(-t * 5.8)
        burst = rng.uniform(-1.0, 1.0) * math.exp(-t * 11.0)
        att = min(1.0, t / 0.008)
        buf[i] = att * (0.95 * sub + 0.36 * screech + 0.45 * burst)
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=35,lowpass=f=4200,aecho=0.8:0.85:45|95:0.42|0.25,afade=t=out:st=0.75:d=0.6", peak_db=-2.0)


def _synth_heartbeat(dst: Path) -> None:
    dur = 2.2
    n = int(dur * SR)
    buf = [0.0] * n
    pulses = ((0.06, 1.0, 62.0), (0.28, 0.72, 54.0), (1.06, 0.95, 62.0), (1.28, 0.68, 54.0))
    for i in range(n):
        t = i / SR
        s = 0.0
        for t0, amp, f0 in pulses:
            dt = t - t0
            if 0.0 <= dt < 0.28:
                f = 34.0 + (f0 - 34.0) * math.exp(-dt * 24.0)
                env = min(1.0, dt / 0.012) * math.exp(-dt * 15.0)
                s += amp * env * (math.sin(2 * math.pi * f * dt) + 0.35 * math.sin(2 * math.pi * f * 2.0 * dt))
        buf[i] = s
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "lowpass=f=210,aecho=0.8:0.8:35:0.25,afade=t=out:st=1.7:d=0.5", peak_db=-2.5)


def _synth_door_creak(dst: Path) -> None:
    dur = 1.85
    n = int(dur * SR)
    rng = random.Random(303)
    buf = [0.0] * n
    # Resonant wood formants excited by irregular stick-slip impulses
    modes = ((360.0, 0.016), (695.0, 0.012), (1180.0, 0.009), (1920.0, 0.006))
    st = [0.0] * len(modes)
    st_prev = [0.0] * len(modes)
    next_imp = 0.02
    for i in range(n):
        t = i / SR
        imp = 0.0
        if t >= next_imp and t < 1.35:
            imp = rng.uniform(0.6, 1.0) * math.sin(math.pi * min(1.0, t / 1.35))
            # Creak pulse rate shifts organically from slow -> faster -> slow
            rate = 20.0 + 26.0 * math.sin(math.pi * (t / 1.35)) ** 2 + rng.uniform(-5.0, 5.0)
            next_imp = t + 1.0 / max(10.0, rate)
        s = 0.0
        for m_idx, (mf, bw) in enumerate(modes):
            r = math.exp(-math.pi * bw * 1500.0 / SR)
            c1 = 2.0 * r * math.cos(2.0 * math.pi * mf / SR)
            c2 = r * r
            y = imp + c1 * st[m_idx] - c2 * st_prev[m_idx]
            st_prev[m_idx] = st[m_idx]
            st[m_idx] = y
            s += y / (m_idx + 1)
        buf[i] = s
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=180,lowpass=f=2800,aecho=0.8:0.85:60|120:0.4|0.25,afade=t=in:d=0.05,afade=t=out:st=1.25:d=0.6", peak_db=-4.0)


def _synth_footsteps(dst: Path) -> None:
    dur = 2.25
    n = int(dur * SR)
    rng = random.Random(404)
    buf = [0.0] * n
    steps = (0.06, 0.60, 1.16, 1.70)
    for i in range(n):
        t = i / SR
        s = 0.0
        for k, t0 in enumerate(steps):
            dt = t - t0
            if 0.0 <= dt < 0.22:
                amp = 1.0 - 0.1 * k
                thud = math.sin(2 * math.pi * (95.0 - 35.0 * min(1.0, dt * 10)) * dt) * math.exp(-dt * 26.0)
                grit = rng.uniform(-1.0, 1.0) * math.exp(-dt * 38.0) * 0.45
                s += amp * min(1.0, dt / 0.004) * (thud + grit)
        buf[i] = s
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=55,lowpass=f=1900,aecho=0.8:0.82:85|175:0.45|0.25,afade=t=out:st=1.75:d=0.5", peak_db=-3.5)


def _synth_knock(dst: Path) -> None:
    dur = 1.55
    n = int(dur * SR)
    rng = random.Random(505)
    buf = [0.0] * n
    knocks = (0.06, 0.48, 0.90)
    for i in range(n):
        t = i / SR
        s = 0.0
        for k, t0 in enumerate(knocks):
            dt = t - t0
            if 0.0 <= dt < 0.22:
                amp = 0.92 + 0.08 * (k == 2)
                wood = (
                    math.sin(2 * math.pi * 195.0 * dt) * math.exp(-dt * 22.0)
                    + 0.7 * math.sin(2 * math.pi * 318.0 * dt) * math.exp(-dt * 30.0)
                    + 0.35 * math.sin(2 * math.pi * 540.0 * dt) * math.exp(-dt * 42.0)
                )
                click = rng.uniform(-1.0, 1.0) * math.exp(-dt * 85.0) * 0.5
                s += amp * (wood + click)
        buf[i] = s
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=90,lowpass=f=2400,aecho=0.8:0.86:70|145:0.48|0.28,afade=t=out:st=1.05:d=0.5", peak_db=-3.0)


def _synth_wind_howl(dst: Path) -> None:
    dur = 3.2
    n = int(dur * SR)
    rng = random.Random(606)
    buf = [0.0] * n
    y1 = y2 = lp = 0.0
    for i in range(n):
        t = i / SR
        u = t / dur
        env = math.sin(math.pi * u) ** 1.15
        fc = 260.0 + 380.0 * math.sin(math.pi * u) ** 1.5 + 45.0 * math.sin(2 * math.pi * 1.1 * t)
        q = 7.5
        w0 = 2.0 * math.pi * fc / SR
        alpha = math.sin(w0) / (2.0 * q)
        x = rng.uniform(-1.0, 1.0)
        # Simple resonant 2-pole filter
        r = 1.0 - alpha
        c1 = 2.0 * r * math.cos(w0)
        c2 = r * r
        y = alpha * x + c1 * y1 - c2 * y2
        y2, y1 = y1, y
        lp = 0.97 * lp + 0.03 * x
        buf[i] = env * (y * 2.2 + lp * 0.9)
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=80,lowpass=f=1800,aecho=0.8:0.88:90|180:0.45|0.3,afade=t=in:d=0.35,afade=t=out:st=2.3:d=0.9", peak_db=-4.5)


def _synth_ghost_whisper(dst: Path) -> None:
    dur = 2.15
    n = int(dur * SR)
    rng = random.Random(707)
    buf = [0.0] * n
    sylls = ((0.12, 0.42, 680.0), (0.68, 0.44, 920.0), (1.24, 0.52, 580.0))
    y1 = y2 = 0.0
    for i in range(n):
        t = i / SR
        env = 0.0
        fc = 720.0
        for t0, w, f0 in sylls:
            dt = t - t0
            if 0.0 <= dt <= w:
                e = math.sin(math.pi * dt / w) ** 1.4
                if e > env:
                    env, fc = e, f0
        x = rng.uniform(-1.0, 1.0)
        w0 = 2.0 * math.pi * fc / SR
        r = 0.965
        y = 0.04 * x + 2.0 * r * math.cos(w0) * y1 - (r * r) * y2
        y2, y1 = y1, y
        shimmer = (math.sin(2 * math.pi * 440.0 * t) + 0.7 * math.sin(2 * math.pi * 466.16 * t)) * 0.08
        buf[i] = env * (y * 3.5 + shimmer)
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=280,lowpass=f=3200,aecho=0.8:0.9:75|155|240:0.55|0.4|0.25,afade=t=in:d=0.12,afade=t=out:st=1.45:d=0.7", peak_db=-4.5)


def _synth_bell_toll(dst: Path) -> None:
    dur = 3.4
    n = int(dur * SR)
    buf = [0.0] * n
    f0 = 146.83  # D3
    partials = ((0.5, 0.55, 1.0), (1.0, 1.0, 1.2), (1.003, 0.6, 1.3), (1.98, 0.5, 1.8), (2.76, 0.35, 2.4), (3.91, 0.22, 3.2))
    for i in range(n):
        t = i / SR
        att = min(1.0, t / 0.012)
        s = sum(amp * math.sin(2 * math.pi * f0 * ratio * t) * math.exp(-t * dec) for ratio, amp, dec in partials)
        buf[i] = att * s
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=50,lowpass=f=2400,aecho=0.8:0.88:90|190:0.42|0.28,afade=t=out:st=2.4:d=1.0", peak_db=-3.5)


def _synth_thunder(dst: Path) -> None:
    dur = 3.0
    n = int(dur * SR)
    rng = random.Random(808)
    buf = [0.0] * n
    brown = 0.0
    for i in range(n):
        t = i / SR
        w = rng.uniform(-1.0, 1.0)
        brown = max(-1.0, min(1.0, 0.985 * brown + 0.06 * w))
        crack = w * math.exp(-t * 22.0) * (0.8 if t < 0.12 else 0.2)
        roll = brown * math.exp(-t * 1.15) * (0.65 + 0.35 * math.sin(2 * math.pi * 2.3 * t + 0.9 * math.sin(2 * math.pi * 0.7 * t)))
        att = min(1.0, t / 0.015)
        buf[i] = att * (crack + 1.4 * roll)
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=32,lowpass=f=1200,aecho=0.8:0.88:110|230:0.55|0.35,afade=t=out:st=2.1:d=0.9", peak_db=-2.5)


def _synth_ambient_night(dst: Path) -> None:
    dur = 24.0
    n = int(dur * SR)
    rng = random.Random(909)
    buf = [0.0] * n
    lp1 = lp2 = 0.0
    # Integer cycles per 24.0s for seamless looping of harmonic drone
    f1, f2, f3 = 54.0 / dur * dur, 81.0, 108.0  # 54, 81, 108 Hz -> exact integer periods in 24s
    raw_loop = [0.0] * n
    for i in range(n):
        t = i / SR
        w = rng.uniform(-1.0, 1.0)
        lp1 = 0.975 * lp1 + 0.025 * w
        lp2 = 0.992 * lp2 + 0.008 * lp1
        wind_mod = 0.65 + 0.35 * math.sin(2 * math.pi * (2.0 / dur) * t) * math.cos(2 * math.pi * (3.0 / dur) * t)
        drone_mod = 0.55 + 0.45 * math.sin(2 * math.pi * (1.0 / dur) * t + 0.7)
        drone = (
            0.55 * math.sin(2 * math.pi * f1 * t)
            + 0.30 * math.sin(2 * math.pi * f2 * t)
            + 0.15 * math.sin(2 * math.pi * f3 * t)
        ) * drone_mod
        raw_loop[i] = 1.6 * lp2 * wind_mod + 0.38 * drone
    # 2s crossfade overlap at loop seam for seamless repetition
    xf = int(2.0 * SR)
    for i in range(n):
        if i < xf:
            u = i / xf
            buf[i] = u * raw_loop[i] + (1.0 - u) * raw_loop[n - xf + i]
        else:
            buf[i] = raw_loop[i]
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, "highpass=f=38,lowpass=f=680", peak_db=-6.0)


_BUILDERS = {
    "eerie-swell": _synth_eerie_swell,
    "jumpscare": _synth_jumpscare,
    "heartbeat": _synth_heartbeat,
    "door-creak": _synth_door_creak,
    "footsteps": _synth_footsteps,
    "knock": _synth_knock,
    "wind-howl": _synth_wind_howl,
    "ghost-whisper": _synth_ghost_whisper,
    "bell-toll": _synth_bell_toll,
    "thunder": _synth_thunder,
    AMBIENT_KEY: _synth_ambient_night,
}


def ensure_ghost_assets(force: bool = False) -> dict[str, Path]:
    """Ensure all spooky WAV assets exist in `music/sfx/ghost/`."""
    GHOST_SFX_DIR.mkdir(parents=True, exist_ok=True)
    out: dict[str, Path] = {}
    for name, fn in _BUILDERS.items():
        p = GHOST_SFX_DIR / f"{name}.wav"
        if force or not p.exists():
            log.info("tạo hiệu ứng âm thanh ma mị: %s", p.name)
            fn(p)
        out[name] = p
    return out


# ── beat matching & staging ─────────────────────────────────────────────────
def pick_beat_sfx(b: Beat, idx: int, last_idx: int, beat_start: float, last_time: float) -> str:
    """Resolve explicit `b.sfx` or infer an atmospheric spooky SFX at key moments (throttled)."""
    explicit = normalize_sfx(getattr(b, "sfx", ""))
    if explicit == "none":
        return ""
    if explicit in GHOST_SFX:
        return explicit

    line = b.line or ""
    is_storm = bool(_STORM_RE.search(line))
    # High-intensity visual/impact beats can trigger slightly closer together
    if b.effect == "flash":
        if idx - last_idx >= 2:
            return "thunder" if is_storm else "jumpscare"
        return ""
    if b.effect == "shake":
        if idx - last_idx >= 2:
            return "thunder" if is_storm else ("jumpscare" if b.mood in ("shock", "dread") and b.camera == "punch" else "heartbeat")
        return ""

    if idx - last_idx < 3 or (beat_start - last_time) < 8.0:
        return ""

    if b.camera == "punch" and b.mood in ("shock", "dread"):
        return "jumpscare"

    spooky_context = b.mood in ("night", "dread", "shock", "sad") or b.pause or b.emotion in ("scared", "whisper", "dramatic")
    if spooky_context:
        for pat, key in _KW_RULES:
            if pat.search(line):
                return key
    if b.pause and (b.mood in ("dread", "night", "shock") or b.emotion in ("dramatic", "whisper", "scared")):
        return "eerie-swell"
    return ""


def prepare_story_sfx(d: Path, cfg: dict, script: StoryScript, which: str, tl: dict, alignment: dict,
                      beats: list[Beat], track: str = "") -> dict:
    """Copy needed ghost SFX into `<story>/public/sfx/` and compute per-beat timings.

    Returns empty/disabled payload for non-ghost kinds so other story kinds remain completely untouched.
    """
    if is_story_sfx_enabled(cfg, track):
        return _prepare_everyday(d, cfg, tl, alignment, beats, which)
    if not is_ghost_sfx_enabled(cfg, track):
        return {"sfx": None, "sfxVolume": 0.0, "sfxAmbient": None, "sfxAmbientVolume": 0.0, "beatSfx": {}}

    assets = ensure_ghost_assets()
    from ..props import find_anchor_time

    by_id = {b["id"]: b for b in tl["beats"]}
    pub_sfx = d / "public" / "sfx"
    pub_sfx.mkdir(parents=True, exist_ok=True)

    used: set[str] = set()
    beat_sfx: dict[str, tuple[str, float]] = {}
    last_idx, last_time = -10, -30.0
    for idx, b in enumerate(beats):
        t = by_id.get(b.id)
        if not t:
            continue
        off = float(t["start"])
        key = pick_beat_sfx(b, idx, last_idx, off, last_time)
        if not key or key not in assets:
            continue
        words = [{"text": w["text"], "start": round(off + w["start"], 3), "end": round(off + w["end"], 3)}
                 for w in alignment.get(b.id, {}).get("words", [])]
        if b.hit and words:
            at = find_anchor_time(words, b.hit, off)
        elif b.pause and idx > 0:
            at = max(0.0, off - 0.35)
        else:
            at = off
        beat_sfx[b.id] = (key, round(at, 3))
        used.add(key)
        last_idx, last_time = idx, off

    sfx_map: dict[str, str] = {}
    for key in sorted(used):
        src = assets[key]
        dst = pub_sfx / f"{key}.wav"
        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
            shutil.copy2(src, dst)
        sfx_map[key] = f"sfx/{key}.wav"

    scfg = cfg.get("sfx", {})
    ambient_src = None
    ambient_vol = 0.0
    if scfg.get("ambient_enabled", True):
        amb_dst = pub_sfx / f"ambient-{which}.mp3"
        audio.build_music_bed(assets[AMBIENT_KEY], float(tl["duration"]), amb_dst, crossfade=3.0)
        ambient_src = f"sfx/{amb_dst.name}"
        ambient_vol = float(scfg.get("short_ambient_volume", scfg.get("ambient_volume", 0.08))
                            if which == "short" else scfg.get("ambient_volume", 0.08))

    return {
        "sfx": sfx_map or None,
        "sfxVolume": float(scfg.get("volume", 0.35)),
        "sfxAmbient": ambient_src,
        "sfxAmbientVolume": ambient_vol,
        "beatSfx": beat_sfx,
    }


# ── everyday story sounds (all kinds, 2026-12-14) ────────────────────────────
# The user asked for sound effects "where needed": only a sound the words actually name (the bell rings, someone
# falls in the paddy with a splash, the kite string snaps, the whole village runs), played on that word, spaced
# well apart. No ambient bed, no stingers on mood alone. Synthesized locally like the ghost set.
STORY_SFX_DIR = ROOT / "music" / "sfx" / "story"


def _lavfi(dst: Path, graph: str, dur: float, af: str, peak_db: float = -4.0) -> None:
    raw = dst.with_suffix(".raw.wav")
    r = subprocess.run([audio.ffmpeg(), "-y", "-v", "error", "-f", "lavfi", "-i", graph, "-t", f"{dur}", "-ac", "1", "-ar", str(SR), str(raw)],
                       capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"sfx lavfi failed for {dst.name}: {r.stderr.strip()[:200]}")
    _ff_post(raw, dst, af, peak_db=peak_db)


def _hits(dst: Path, dur: float, times: tuple[float, ...], voice, af: str, peak_db: float = -4.0, seed: int = 1) -> None:
    n = int(dur * SR)
    rng = random.Random(seed)
    buf = [0.0] * n
    for k, t0 in enumerate(times):
        a = int(t0 * SR)
        for j in range(min(n - a, int(1.2 * SR))):
            buf[a + j] += voice(j / SR, k, rng)
    raw = dst.with_suffix(".raw.wav")
    _write_wav_f32(raw, buf)
    _ff_post(raw, dst, af, peak_db=peak_db)


def _synth_splash(dst: Path) -> None:
    # a body into a flooded paddy: a low plop, then water spray thinning out
    _lavfi(dst, "anoisesrc=color=white:amplitude=0.9:seed=7", 1.3,
           "lowpass=f=2600,highpass=f=120,afade=t=in:d=0.02,afade=t=out:st=0.08:d=1.2:curve=exp,"
           "aecho=0.6:0.5:40|90:0.35|0.2", peak_db=-5.0)


def _synth_thud(dst: Path) -> None:
    _hits(dst, 0.6, (0.02,), lambda t, k, r: math.sin(2 * math.pi * (70 - 30 * min(1, t * 6)) * t) * math.exp(-t * 14) + r.uniform(-1, 1) * math.exp(-t * 60) * 0.5,
          "lowpass=f=900,highpass=f=35", peak_db=-3.5, seed=11)


def _synth_pot_bang(dst: Path) -> None:
    # a ladle on a copper pot, three times: inharmonic metal partials
    parts = ((620, 1.0), (1385, 0.6), (2210, 0.45), (3120, 0.3))
    _hits(dst, 1.6, (0.02, 0.42, 0.82), lambda t, k, r: sum(a * math.sin(2 * math.pi * f * (1 + 0.01 * k) * t) * math.exp(-t * (7 + i * 2)) for i, (f, a) in enumerate(parts)) + r.uniform(-1, 1) * math.exp(-t * 200) * 0.6,
          "highpass=f=200,lowpass=f=6000", peak_db=-6.0, seed=12)


def _synth_drum(dst: Path) -> None:
    _hits(dst, 1.4, (0.02, 0.5), lambda t, k, r: math.sin(2 * math.pi * (150 - 70 * min(1, t * 5)) * t) * math.exp(-t * 7) + r.uniform(-1, 1) * math.exp(-t * 80) * 0.3,
          "lowpass=f=1200,highpass=f=40,aecho=0.7:0.6:120:0.3", peak_db=-3.5, seed=13)


def _synth_snap(dst: Path) -> None:
    _hits(dst, 0.35, (0.01,), lambda t, k, r: r.uniform(-1, 1) * math.exp(-t * 90) + math.sin(2 * math.pi * 1800 * t) * math.exp(-t * 120) * 0.4,
          "highpass=f=900", peak_db=-6.0, seed=14)


def _synth_run(dst: Path) -> None:
    # many feet on a dirt field, quick and uneven
    rng0 = random.Random(15)
    times = tuple(sorted(round(rng0.uniform(0.0, 1.9), 3) for _ in range(16)))
    _hits(dst, 2.3, times, lambda t, k, r: (math.sin(2 * math.pi * 85 * t) * math.exp(-t * 30) + r.uniform(-1, 1) * math.exp(-t * 45) * 0.6) * (0.6 + 0.4 * ((k * 7) % 5) / 4),
          "highpass=f=60,lowpass=f=2200,afade=t=out:st=1.8:d=0.5", peak_db=-5.0, seed=16)


def _synth_swoosh(dst: Path) -> None:
    _lavfi(dst, "anoisesrc=color=pink:amplitude=0.8:seed=3", 0.7,
           "bandpass=f=900:w=600,afade=t=in:d=0.3:curve=exp,afade=t=out:st=0.35:d=0.35", peak_db=-6.0)


_STORY_BUILDERS = {"splash": _synth_splash, "thud": _synth_thud, "pot-bang": _synth_pot_bang, "drum": _synth_drum,
                   "snap": _synth_snap, "run": _synth_run, "swoosh": _synth_swoosh}

# a sound the words name → its effect; the match is where it plays (first one wins, most specific first)
_STORY_RULES: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"ngã ùm|rơi tõm|nhảy tùm|tùm một cái|ùm xuống|tõm xuống|bì bõm", re.I), "splash"),
    (re.compile(r"chuông[^.!?]{0,25}(kêu|ngân|vang|boong)|boong boong|hồi chuông|tiếng chuông|đánh chuông|gióng chuông", re.I), "bell-toll"),
    (re.compile(r"đánh trống|tiếng trống|trống (đình|làng)[^.!?]{0,12}(nổi|vang|dồn)|thùng thùng", re.I), "drum"),
    (re.compile(r"gõ (nồi|xoong|mâm|kẻng|thau|chậu)|đánh kẻng|tiếng kẻng|loảng xoảng|choang", re.I), "pot-bang"),
    (re.compile(r"gõ cửa|cộc cộc|cốc cốc", re.I), "knock"),
    (re.compile(r"kẽo kẹt|cọt kẹt|ken két", re.I), "door-creak"),
    (re.compile(r"sấm|sét đánh|giông nổi", re.I), "thunder"),
    (re.compile(r"đứt phựt|gãy rắc|bật tung|rắc một cái|phựt", re.I), "snap"),
    (re.compile(r"(bỏ|quay đầu|cắm cổ|ù té|co giò) chạy|chạy (toán loạn|thục mạng|tán loạn|biến)|chạy cùng một lúc", re.I), "run"),
    (re.compile(r"ngã (sóng soài|lăn|bổ nhào|chổng)|ngã xuống|rơi bịch|đánh rầm|cái rầm|rơi xuống[^.!?]{0,20}trúng|trúng đầu|đổ rầm|ngã lăn", re.I), "thud"),
    (re.compile(r"gió (rít|hú|gào|đổi chiều|nổi|thổi mạnh)", re.I), "wind-howl"),
    (re.compile(r"bay vút|vụt qua|lao vút|vèo", re.I), "swoosh"),
]
# + the big library (sfxlib.py: animals, home, weather, battle, comedy, magic…), checked after the rules above
from . import sfxlib as _lib  # noqa: E402
_STORY_RULES += _lib.RULES
STORY_SFX_KEYS = tuple(dict.fromkeys(k for _, k in _STORY_RULES))


def is_story_sfx_enabled(cfg: dict, track: str = "") -> bool:
    return not track and str(cfg.get("kind") or "") != "ghost" and bool(cfg.get("sfx", {}).get("story_enabled", False))


def ensure_story_assets(force: bool = False) -> dict[str, Path]:
    STORY_SFX_DIR.mkdir(parents=True, exist_ok=True)
    out = {k: p for k, p in ensure_ghost_assets().items() if k in STORY_SFX_KEYS}
    for name, fn in _STORY_BUILDERS.items():
        p = STORY_SFX_DIR / f"{name}.wav"
        if force or not p.exists():
            log.info("tạo hiệu ứng âm thanh: %s", p.name)
            fn(p)
        out[name] = p
    for name in _lib.BUILDERS:
        p = STORY_SFX_DIR / f"{name}.wav"
        if force or not p.exists():
            log.info("tạo hiệu ứng âm thanh: %s", p.name)
            _lib.build(name, p)
        out[name] = p
    return out


def pick_story_sfx(line: str) -> tuple[str, str, int] | None:
    """(effect, the words that name it, index of the line's word where it sounds) — the last word of the match:
    "ngã ùm" splashes on "ùm", "quay đầu chạy" runs on "chạy", "kêu boong" rings on "boong"."""
    for pat, key in _STORY_RULES:
        for m in pat.finditer(line or ""):
            # "đừng có hắt hơi", "không có tiếng nổ", "chưa kịp chạy": the sound does not happen
            if _NEG.search(line[max(0, m.start() - 24):m.start()]):
                continue
            # "nóng như hơi nồi nước sôi", "nghe như chim kêu": a comparison, not a sound in the scene
            if re.search(r"(?<!\w)(như|tựa|tựa như|giống|giống như)(\s+\w+){0,2}\s*$", line[max(0, m.start() - 20):m.start()], re.I):
                continue
            return key, m.group(0), len(line[:m.end()].split()) - 1
    return None


_NEG = re.compile(r"(?<!\w)(đừng|không|chẳng|chưa|chớ|kẻo|cấm|đâu có)(\s+(có|được|hề|cho|kịp|dám|thấy|nghe))?(\s+\w+)?\s*$", re.I)


# Sounds that fit the scene (user 2026-12-15: "hiệu ứng âm thanh phải phù hợp với cảnh chứ" — the generic ting / bụp /
# slide stings on every punchline were dropped the same day): (1) what the script asks for on a line (`~ gạo đổ @Gạo
# chảy ra`), always; (2) a sound the words name, on that word; and in the Short only (3) a whoosh at EVERY jump to
# another place and (4) the sound of a body visibly falling / jumping / running off when the script named none.
_POSE_SFX = {"falling": "thud", "jumping": "boing", "lying-face-down": "thud"}


def _prepare_everyday(d: Path, cfg: dict, tl: dict, alignment: dict, beats: list[Beat], which: str = "long") -> dict:
    from ..props import find_anchor_time
    assets = ensure_story_assets()
    by_id = {b["id"]: b for b in tl["beats"]}
    pub = d / "public" / "sfx"
    pub.mkdir(parents=True, exist_ok=True)
    scfg = cfg.get("sfx", {})
    gap = float(scfg.get("story_gap", 6.0))
    short = which == "short" and bool(scfg.get("short_accents", True))
    used: set[str] = set()
    beat_sfx: dict[str, list[tuple[str, float]]] = {}
    busy: list[tuple[float, float]] = []  # sounds already placed: (start, end)
    last_at: dict[str, float] = {}

    def length(key: str) -> float:
        with wave.open(str(assets[key]), "rb") as w:
            return w.getnframes() / w.getframerate()

    def place(bid: str, key: str, at: float, overlap: float | None = 0.3) -> bool:
        """overlap None = always (the script asked for it); else it must not cover another sound"""
        end = at + min(length(key), 1.6)
        if overlap is not None and any(at < e + overlap and end > s - 0.05 for s, e in busy):
            return False
        busy.append((at, end))
        beat_sfx.setdefault(bid, []).append((key, round(at, 3)))
        used.add(key)
        last_at[key] = at
        return True

    timing: dict[str, tuple[float, list[dict]]] = {}
    for b in beats:
        if t := by_id.get(b.id):
            off = float(t["start"])
            timing[b.id] = (off, [{"text": w["text"], "start": round(off + w["start"], 3), "end": round(off + w["end"], 3)}
                                  for w in alignment.get(b.id, {}).get("words", [])])
    # a scene = the lines from one `@place` to the next. User 2026-12-16: "đừng có chèn 1 lúc cả đống hiệu ứng âm thanh vào
    # 1 phân cảnh" — at most `max_per_scene` sounds a scene (1), the script's own `~` first, never closer than `min_gap` s
    per_scene = int(scfg.get("short_max_per_scene" if which == "short" else "max_per_scene", 1))
    min_gap = float(scfg.get("short_min_gap" if which == "short" else "story_gap", 5.0))
    whoosh = short and bool(scfg.get("short_whoosh", False))
    scene_of: dict[str, int] = {}
    sc, prev_place = 0, None
    for b in beats:
        if prev_place is not None and (b.place != prev_place or b.new_scene):
            sc += 1
        scene_of[b.id] = sc
        prev_place = b.place
    # spread, not piled (user 2026-12-16, after "1 phút 46 mà cả video chỉ có 5 hiệu ứng"): a scene gets one sound per
    # `per_sound` seconds of its length (at least 1, at most `per_scene`), never two closer than `min_gap`
    per_sound = float(scfg.get("short_seconds_per_sound" if which == "short" else "seconds_per_sound", 8.0))
    span: dict[int, list[float]] = {}
    for b in beats:
        if (tb := by_id.get(b.id)):
            s = span.setdefault(scene_of[b.id], [float(tb["start"]), float(tb["end"])])
            s[0], s[1] = min(s[0], float(tb["start"])), max(s[1], float(tb["end"]))
    cap = {k: max(1, min(per_scene, round((e - s) / per_sound))) for k, (s, e) in span.items()}
    count: dict[int, int] = {}
    last_any = -99.0

    def room(bid: str, at: float) -> bool:
        return count.get(scene_of[bid], 0) < cap.get(scene_of[bid], 1) and at - last_any >= min_gap

    def take(bid: str, key: str, at: float) -> None:
        nonlocal last_any
        if place(bid, key, at, overlap=0.1):
            count[scene_of[bid]] = count.get(scene_of[bid], 0) + 1
            last_any = at

    prev_place = None
    for b in beats:
        if b.id not in timing:
            continue
        off, words = timing[b.id]
        speech0 = words[0]["start"] if words else off
        if whoosh and prev_place is not None and b.place != prev_place:
            place(b.id, "swoosh", max(0.0, off - 0.3), overlap=None)
        prev_place = b.place
        # 1. what the script asked for (`~`), in order, while the scene has room
        for snd in b.sounds:
            if snd["key"] not in assets:
                log.warning("%s: không có âm thanh '%s'", b.id, snd["key"])
                continue
            phrase = snd["at"] or b.hit
            at = find_anchor_time(words, phrase, speech0) if (phrase and words) else speech0
            if room(b.id, at):
                take(b.id, snd["key"], at)
        # 2. a sound the words name, if the scene is still silent
        hit = pick_story_sfx(b.line or "")
        if hit and not b.sounds:
            key, said, wi = hit
            if words and len(words) == len((b.line or "").split()):
                at = words[wi]["start"]
            else:
                at = find_anchor_time(words, said.split()[-1], find_anchor_time(words, said, off)) if words else off
            if at - last_at.get(key, -99.0) >= gap * 3 and room(b.id, at):
                take(b.id, key, at)
    for ks in beat_sfx.values():
        ks.sort(key=lambda x: x[1])
    sfx_map: dict[str, str] = {}
    for key in sorted(used):
        dst = pub / f"{key}.wav"
        if not dst.exists() or dst.stat().st_mtime < assets[key].stat().st_mtime:
            shutil.copy2(assets[key], dst)
        sfx_map[key] = f"sfx/{key}.wav"
    if beat_sfx:
        log.info("hiệu ứng âm thanh: %s", ", ".join(f"{i}:{k}@{a:.1f}s" for i, ks in beat_sfx.items() for k, a in ks))
    vol = float(scfg.get("short_volume", 0.55)) if which == "short" else float(scfg.get("story_volume", 0.3))
    return {"sfx": sfx_map or None, "sfxVolume": vol, "sfxAmbient": None,
            "sfxAmbientVolume": 0.0, "beatSfx": beat_sfx}
