"""A large library of everyday story sounds, synthesized locally with numpy (no downloads).

Each entry: key → (Vietnamese words that name the sound, builder). `stories/sfx.py` plays a sound only where a line
names it, on that word (user 2026-12-14: "thêm thật nhiều hiệu ứng âm thanh để dùng cho sau này").
Files go to music/sfx/story/<key>.wav and are built once, on first use.
"""

from __future__ import annotations

import re
import wave
from pathlib import Path

import numpy as np

SR = 44_100


# ── building blocks ──────────────────────────────────────────────────────────
def _t(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def _noise(d: float, seed: int = 0) -> np.ndarray:
    return np.random.default_rng(seed).uniform(-1, 1, int(d * SR))


def _lp(x: np.ndarray, f: float) -> np.ndarray:
    """one-pole low-pass (run twice for a softer slope)"""
    a = np.exp(-2 * np.pi * f / SR)
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], lfilter([1 - a], [1, -a], x))


def _hp(x: np.ndarray, f: float) -> np.ndarray:
    return x - _lp(x, f)


def _bp(x: np.ndarray, f: float, q: float = 2.0) -> np.ndarray:
    from scipy.signal import butter, lfilter
    lo, hi = max(20.0, f / (1 + 1 / q)), min(SR / 2 - 100, f * (1 + 1 / q))
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def _env(d: float, att: float, dec: float) -> np.ndarray:
    t = _t(d)
    return np.minimum(1.0, t / max(att, 1e-4)) * np.exp(-t * dec)


def _tone(freq, d: float, harm=(1.0,), phase_mod: np.ndarray | None = None) -> np.ndarray:
    """a tone whose frequency may glide (freq: number or array the length of d)"""
    n = int(d * SR)
    f = np.full(n, float(freq)) if np.isscalar(freq) else np.asarray(freq)[:n]
    ph = 2 * np.pi * np.cumsum(f) / SR
    if phase_mod is not None:
        ph = ph + phase_mod[:n]
    return sum(a * np.sin((k + 1) * ph) for k, a in enumerate(harm))


def _glide(points: list[tuple[float, float]], d: float) -> np.ndarray:
    t = _t(d)
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)


def _place(d: float, parts: list[tuple[float, np.ndarray]]) -> np.ndarray:
    out = np.zeros(int(d * SR))
    for at, x in parts:
        a = int(at * SR)
        m = min(len(x), len(out) - a)
        if m > 0:
            out[a:a + m] += x[:m]
    return out


def _echo(x: np.ndarray, delay: float, gain: float, n: int = 3) -> np.ndarray:
    out = x.copy()
    for k in range(1, n + 1):
        s = int(delay * k * SR)
        if s < len(x):
            out[s:] += x[:-s] * gain ** k
    return out


def _write(path: Path, x: np.ndarray, peak_db: float = -4.0) -> None:
    x = np.nan_to_num(x)
    fade = min(int(0.012 * SR), len(x) // 6)
    if fade:
        x[:fade] *= np.linspace(0, 1, fade)
        x[-fade:] *= np.linspace(1, 0, fade)
    # even to the ear: every sound to the same loudness (RMS of its loud part), peaks kept under -1 dBFS
    a = np.abs(x)
    loud = a[a > 0.1 * (a.max() or 1)]
    rms = float(np.sqrt(np.mean(loud ** 2))) if loud.size else 1.0
    x = x * (10 ** (-18 / 20) / (rms or 1.0))
    pk = float(np.max(np.abs(x))) or 1.0
    if pk > 10 ** (-1 / 20):
        x = x * (10 ** (-1 / 20) / pk)
    y = (x * 32767).astype("<i2")
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(y.tobytes())


# ── animals ──────────────────────────────────────────────────────────────────
def dog_bark(_):
    def bark(seed):
        d = 0.22
        f = _glide([(0, 520), (0.05, 620), (0.22, 380)], d)
        v = _tone(f, d, (1, 0.7, 0.5, 0.35, 0.2)) * 0.6 + _noise(d, seed) * 0.5
        return _bp(v, 900, 1.2) * _env(d, 0.008, 14)
    return _place(1.1, [(0.02, bark(1)), (0.36, bark(2) * 0.85), (0.7, bark(3) * 0.7)])


def rooster(_):
    d = 1.7
    f = _glide([(0, 480), (0.15, 700), (0.45, 760), (0.8, 900), (1.3, 820), (1.7, 560)], d)
    vib = 6 * np.sin(2 * np.pi * 7 * _t(d))
    v = _tone(f + vib, d, (1, 0.8, 0.6, 0.4, 0.25, 0.15)) + _noise(d, 4) * 0.15
    seg = np.ones(int(d * SR)); seg[int(0.14 * SR):int(0.2 * SR)] *= 0.2; seg[int(0.42 * SR):int(0.47 * SR)] *= 0.3
    return _bp(v, 1400, 0.9) * seg * _env(d, 0.03, 0.6)


def hen_cluck(_):
    def cl(seed, f0):
        d = 0.09
        return _bp(_tone(_glide([(0, f0), (0.09, f0 * 0.8)], d), d, (1, 0.6, 0.4)) + _noise(d, seed) * 0.3, 1000, 1.5) * _env(d, 0.004, 30)
    return _place(1.2, [(0.02 + i * 0.16 + (0.15 if i == 4 else 0), cl(i, 420 if i < 4 else 700)) for i in range(5)])


def cow_moo(_):
    d = 1.9
    f = _glide([(0, 110), (0.4, 135), (1.4, 128), (1.9, 95)], d)
    v = _tone(f, d, (1, 0.9, 0.8, 0.6, 0.45, 0.35, 0.25, 0.15))
    return _bp(v, 520, 0.8) * _env(d, 0.15, 0.9)


def cat_meow(_):
    d = 0.8
    f = _glide([(0, 480), (0.25, 820), (0.55, 760), (0.8, 430)], d)
    v = _tone(f, d, (1, 0.6, 0.45, 0.3, 0.2))
    return _bp(v, 1300, 1.0) * _env(d, 0.04, 2.5)


def duck(_):
    def q(seed):
        d = 0.16
        v = np.sign(np.sin(2 * np.pi * np.cumsum(_glide([(0, 380), (0.16, 300)], d)) / SR)) * 0.6 + _noise(d, seed) * 0.4
        return _bp(v, 1100, 1.6) * _env(d, 0.006, 12)
    return _place(0.75, [(0.02, q(1)), (0.25, q(2)), (0.46, q(3) * 0.8)])


def frog(_):
    def r(at):
        d = 0.14
        pulse = (np.sin(2 * np.pi * 40 * _t(d)) > 0.3).astype(float)
        return at, _tone(220, d, (1, 0.5, 0.3)) * pulse * _env(d, 0.01, 10)
    return _lp(_place(1.0, [r(0.02), r(0.3), r(0.62)]), 1500)


def crickets(_):
    d = 2.4
    t = _t(d)
    chirp = (np.sin(2 * np.pi * 30 * t) > 0) * (np.sin(2 * np.pi * 2.2 * t) > -0.2)
    v = _tone(4600, d) * chirp + _tone(5100, d) * np.roll(chirp, 9000) * 0.6
    return _lp(v.astype(float), 7000) * _env(d, 0.2, 0.2)


def birds(_):
    parts, rng = [], np.random.default_rng(9)
    for i in range(9):
        d = rng.uniform(0.06, 0.14)
        f0 = rng.uniform(2800, 4600)
        parts.append((0.05 + i * 0.2 + rng.uniform(0, 0.06), _tone(_glide([(0, f0), (d, f0 * rng.uniform(1.15, 1.4))], d), d, (1, 0.2)) * _env(d, 0.005, 18)))
    return _place(2.1, parts)


def owl(_):
    def h(at, dd):
        f = _glide([(0, 410), (dd, 370)], dd)
        return at, _lp(_tone(f, dd, (1, 0.15)) + _noise(dd, 3) * 0.05, 900) * np.sin(np.pi * _t(dd) / dd)
    return _echo(_place(1.6, [h(0.02, 0.35), h(0.55, 0.22), h(0.85, 0.5)]), 0.18, 0.25)


def wolf_howl(_):
    d = 2.6
    f = _glide([(0, 380), (0.5, 620), (1.8, 600), (2.6, 360)], d)
    v = _tone(f + 5 * np.sin(2 * np.pi * 5 * _t(d)), d, (1, 0.35, 0.15)) + _noise(d, 2) * 0.06
    return _echo(_lp(v, 2000) * np.sin(np.pi * _t(d) / d) ** 0.7, 0.25, 0.3)


def buzz(_):
    d = 1.6
    t = _t(d)
    f = 560 + 40 * np.sin(2 * np.pi * 1.3 * t) + 25 * np.sin(2 * np.pi * 3.7 * t)
    v = _tone(f, d, (1, 0.8, 0.6, 0.5, 0.4))
    amp = 0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t)
    return _bp(v, 1300, 0.8) * amp * np.sin(np.pi * t / d) ** 0.5


def pig(_):
    d = 0.7
    f = _glide([(0, 700), (0.2, 1300), (0.7, 900)], d)
    v = _tone(f, d, (1, 0.6, 0.4)) * (0.7 + 0.3 * np.sin(2 * np.pi * 35 * _t(d))) + _noise(d, 5) * 0.35
    return _bp(v, 1600, 0.9) * _env(d, 0.02, 3.5)


def horse_gallop(_):
    def clop(seed):
        d = 0.08
        return _bp(_noise(d, seed) * 0.6 + _tone(420, d), 900, 1.2) * _env(d, 0.002, 45)
    parts = []
    for i in range(5):
        b = 0.02 + i * 0.36
        parts += [(b, clop(i * 3)), (b + 0.08, clop(i * 3 + 1) * 0.8), (b + 0.15, clop(i * 3 + 2) * 0.9)]
    return _place(1.95, parts)


# ── home, village, people ────────────────────────────────────────────────────
def door_slam(_):
    d = 0.9
    body = _lp(_noise(d, 1), 300) * _env(d, 0.002, 9) * 3 + _tone(_glide([(0, 90), (0.3, 55)], d), d) * _env(d, 0.002, 12)
    rattle = _bp(_noise(d, 2), 2200, 2) * _env(d, 0.05, 16) * 0.4
    return body + np.roll(rattle, int(0.03 * SR))


def glass_break(_):
    d = 1.3
    hit = _hp(_noise(d, 1), 2000) * _env(d, 0.001, 18)
    rng = np.random.default_rng(3)
    tinkles = _place(d, [(rng.uniform(0.05, 0.9), _tone(rng.uniform(3000, 7000), 0.12, (1, 0.3)) * _env(0.12, 0.001, 40) * rng.uniform(0.2, 0.6)) for _ in range(22)])
    return hit + tinkles


def slap(_):
    d = 0.3
    return _bp(_noise(d, 7), 1800, 0.7) * _env(d, 0.001, 40) + _lp(_noise(d, 8), 400) * _env(d, 0.001, 30) * 1.5


def punch(_):
    d = 0.4
    return _tone(_glide([(0, 120), (0.15, 50)], d), d) * _env(d, 0.002, 14) * 1.2 + _bp(_noise(d, 4), 1200, 0.8) * _env(d, 0.001, 50)


def applause(_):
    d = 3.0
    rng = np.random.default_rng(11)
    clap = lambda s: _bp(_noise(0.03, s), 1500, 0.8) * _env(0.03, 0.001, 120)
    parts = [(rng.uniform(0, 2.6), clap(i) * rng.uniform(0.3, 1)) for i in range(260)]
    return _place(d, parts) * np.minimum(1, (3.0 - _t(d)) / 0.8) * np.minimum(1, _t(d) / 0.3)


def whistle(_):
    d = 0.9
    t = _t(d)
    trill = 1 + 0.06 * np.sign(np.sin(2 * np.pi * 28 * t))
    return (_tone(2600 * trill, d) + _noise(d, 2) * 0.08) * _env(d, 0.02, 1.5)


def phone_ring(_):
    def ring():
        d = 0.9
        t = _t(d)
        return (_tone(440, d) + _tone(480, d)) * (np.sin(2 * np.pi * 20 * t) > 0) * 0.5
    return _place(2.4, [(0.02, ring()), (1.4, ring())])


def doorbell(_):
    def ding(f, d=1.2):
        return _tone(f, d, (1, 0.3, 0.12)) * _env(d, 0.002, 3)
    return _place(1.8, [(0.02, ding(784)), (0.5, ding(622))])


def bicycle_bell(_):
    def ding():
        d = 0.5
        return (_tone(2350, d, (1, 0.4)) + _tone(3410, d) * 0.4) * _env(d, 0.001, 7)
    return _place(0.75, [(0.02, ding()), (0.16, ding() * 0.8)])


def clock_tick(_):
    tick = lambda f: _bp(_noise(0.02, int(f)), f, 3) * _env(0.02, 0.0005, 200)
    return _place(2.1, [(0.02 + i * 0.5, tick(3200 if i % 2 else 2600)) for i in range(4)])


def gong(_):
    d = 3.2
    parts = ((110, 1), (164, 0.6), (231, 0.5), (297, 0.4), (402, 0.25))
    t = _t(d)
    swell = np.minimum(1, t / 0.05) * np.exp(-t * 0.9)
    return sum(a * np.sin(2 * np.pi * f * t * (1 + 0.004 * np.sin(2 * np.pi * 0.7 * t))) for f, a in parts) * swell


def car_horn(_):
    def beep(dd):
        t = _t(dd)
        return (np.sign(np.sin(2 * np.pi * 400 * t)) + np.sign(np.sin(2 * np.pi * 500 * t))) * 0.5
    return _lp(_place(0.85, [(0.02, beep(0.18)), (0.32, beep(0.42))]), 2500)


def engine(_):
    d = 2.2
    t = _t(d)
    f = _glide([(0, 38), (0.6, 70), (1.4, 62), (2.2, 66)], d)
    v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.6 + _noise(d, 3) * 0.3
    return _lp(v, 900) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.4)


def water_drip(_):
    drop = lambda f: _tone(_glide([(0, f), (0.08, f * 1.6)], 0.08), 0.08) * _env(0.08, 0.001, 40)
    return _echo(_place(1.6, [(0.02, drop(900)), (0.5, drop(1100)), (1.05, drop(980))]), 0.09, 0.3)


def pour(_):
    d = 1.8
    t = _t(d)
    v = _bp(_noise(d, 6), 1200, 1.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
    v += _bp(_noise(d, 7), _glide([(0, 600), (1.8, 1100)], d).mean(), 4) * 0.5
    return v * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.3)


def fire(_):
    d = 2.4
    rng = np.random.default_rng(8)
    bed = _lp(_noise(d, 1), 500) * 0.5
    crack = _place(d, [(rng.uniform(0, 2.3), _hp(_noise(0.012, i), 1500) * rng.uniform(0.3, 1)) for i in range(40)])
    return (bed + crack) * np.minimum(1, _t(d) / 0.3) * np.minimum(1, (d - _t(d)) / 0.5)


def rain(_):
    d = 3.0
    rng = np.random.default_rng(5)
    hiss = _bp(_noise(d, 3), 3000, 0.6) * 0.5
    drops = _place(d, [(rng.uniform(0, 2.9), _hp(_noise(0.008, i), 2500) * rng.uniform(0.2, 0.8)) for i in range(120)])
    return (hiss + drops) * np.minimum(1, _t(d) / 0.5) * np.minimum(1, (d - _t(d)) / 0.6)


def waves(_):
    d = 4.0
    t = _t(d)
    swell = np.sin(np.pi * np.clip(t / 3.6, 0, 1)) ** 2
    return _lp(_noise(d, 2), 900) * swell + _bp(_noise(d, 9), 2500, 0.7) * swell ** 3 * 0.4


def stream(_):
    d = 2.5
    rng = np.random.default_rng(12)
    bub = _place(d, [(rng.uniform(0, 2.4), _tone(_glide([(0, f := rng.uniform(500, 1400)), (0.05, f * 1.5)], 0.05), 0.05) * _env(0.05, 0.002, 50) * rng.uniform(0.2, 0.7)) for _ in range(70)])
    return (bub + _bp(_noise(d, 4), 1500, 0.8) * 0.25) * np.minimum(1, _t(d) / 0.3) * np.minimum(1, (d - _t(d)) / 0.5)


def explosion(_):
    d = 2.6
    t = _t(d)
    boom = _lp(_noise(d, 1), 200) * np.exp(-t * 1.8) * 4
    blast = _lp(_noise(d, 2), 2500) * np.exp(-t * 6)
    return (boom + blast) * np.minimum(1, t / 0.005)


def crash(_):
    d = 1.6
    t = _t(d)
    rng = np.random.default_rng(4)
    bits = _place(d, [(rng.uniform(0.0, 0.9), _bp(_noise(0.1, i), rng.uniform(600, 3000), 2) * _env(0.1, 0.002, 30)) for i in range(25)])
    return _lp(_noise(d, 3), 300) * np.exp(-t * 3) * 2.5 + bits


def rumble(_):
    d = 3.0
    t = _t(d)
    return _lp(_noise(d, 5), 90) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)) * np.sin(np.pi * t / d) * 6


def crunch(_):
    d = 0.5
    rng = np.random.default_rng(6)
    return _place(d, [(rng.uniform(0, 0.25), _bp(_noise(0.04, i), rng.uniform(1500, 4000), 1.5) * _env(0.04, 0.001, 70)) for i in range(18)])


def sneeze(_):
    d = 0.9
    inh = _bp(_noise(0.45, 1), 1200, 1.5) * np.linspace(0.1, 0.6, int(0.45 * SR))
    out = _bp(_noise(0.4, 2), 2600, 0.8) * _env(0.4, 0.005, 9) * 2.5
    return _place(d, [(0.0, inh), (0.48, out)])


def cough(_):
    c = lambda s: (_bp(_noise(0.2, s), 700, 0.9) + _tone(180, 0.2) * 0.3) * _env(0.2, 0.004, 16)
    return _place(1.0, [(0.02, c(1)), (0.33, c(2) * 0.8), (0.6, c(3) * 0.6)])


def snore(_):
    d = 2.6
    t = _t(d)
    inh = np.clip(np.sin(2 * np.pi * t / 2.6), 0, 1)
    v = np.sign(np.sin(2 * np.pi * 70 * t)) * 0.5 + _noise(d, 3) * 0.5
    return _lp(v, 700) * inh ** 1.5


def stomach(_):
    d = 1.4
    f = 90 + 60 * np.sin(2 * np.pi * 1.6 * _t(d)) ** 2
    return _lp(_tone(f, d, (1, 0.5)) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * _t(d))), 400) * np.sin(np.pi * _t(d) / d)


def paper(_):
    d = 0.7
    t = _t(d)
    return _bp(_noise(d, 3), 4000, 0.7) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 6 * t))) * np.sin(np.pi * t / d)


def coins(_):
    rng = np.random.default_rng(14)
    return _place(1.3, [(0.02 + i * 0.07 + rng.uniform(0, 0.04), (_tone(rng.uniform(3500, 6000), 0.25, (1, 0.4)) * _env(0.25, 0.001, 22)) * rng.uniform(0.3, 1)) for i in range(12)])


def shutter(_):
    c = lambda s: _bp(_noise(0.03, s), 3000, 1) * _env(0.03, 0.0005, 150)
    return _place(0.3, [(0.01, c(1)), (0.09, c(2) * 0.8)])


def typing(_):
    rng = np.random.default_rng(15)
    return _place(1.6, [(0.02 + i * 0.11 + rng.uniform(0, 0.04), _bp(_noise(0.025, i), rng.uniform(2000, 3500), 2) * _env(0.025, 0.0005, 160)) for i in range(13)])


# ── old times, battle, ceremony ──────────────────────────────────────────────
def sword(_):
    d = 1.4
    scrape = _bp(_noise(0.35, 1), 5000, 1.5) * np.linspace(0.2, 1, int(0.35 * SR))
    ring = (_tone(1850, 1.0, (1, 0.5)) + _tone(2770, 1.0) * 0.4) * _env(1.0, 0.002, 3.5)
    return _place(d, [(0.0, scrape), (0.33, ring)])


def arrow(_):
    d = 0.8
    swish = _bp(_noise(0.35, 2), 2500, 1) * np.sin(np.pi * _t(0.35) / 0.35) ** 2
    thunk = _tone(_glide([(0, 220), (0.15, 120)], 0.2), 0.2) * _env(0.2, 0.001, 25) + _bp(_noise(0.2, 3), 900, 1) * _env(0.2, 0.001, 40)
    return _place(d, [(0.0, swish), (0.36, thunk * 1.3)])


def horn(_):
    d = 2.2
    f = _glide([(0, 170), (0.25, 196), (2.2, 190)], d)
    v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + _tone(f, d, (1, 0.6, 0.4))
    return _echo(_lp(v, 1400) * np.minimum(1, _t(d) / 0.25) * np.minimum(1, (d - _t(d)) / 0.5), 0.3, 0.3)


def footsteps_sneak(_):
    st = lambda s: _lp(_noise(0.1, s), 700) * _env(0.1, 0.01, 30)
    return _place(2.0, [(0.05 + i * 0.45, st(i) * (0.8 if i % 2 else 1)) for i in range(4)])


# ── comedy, magic, moments ───────────────────────────────────────────────────
def slide_down(_):
    d = 0.8
    return _tone(_glide([(0, 1400), (0.8, 300)], d), d, (1, 0.2)) * _env(d, 0.01, 1.5)


def slide_up(_):
    d = 0.6
    return _tone(_glide([(0, 350), (0.6, 1500)], d), d, (1, 0.2)) * _env(d, 0.01, 1.5)


def boing(_):
    d = 0.7
    f = 180 + 90 * np.sin(2 * np.pi * 9 * _t(d)) * np.exp(-_t(d) * 4)
    return _tone(f, d, (1, 0.4)) * _env(d, 0.004, 4)


def sparkle(_):
    rng = np.random.default_rng(21)
    notes = [1568, 1976, 2349, 2637, 3136, 3951]
    return _echo(_place(1.6, [(0.02 + i * 0.09, _tone(notes[i % 6] * (1 + rng.uniform(-0.01, 0.01)), 0.5, (1, 0.3)) * _env(0.5, 0.002, 7) * (1 - i * 0.05)) for i in range(10)]), 0.12, 0.3)


def ding(_):
    d = 1.4
    return (_tone(1318, d, (1, 0.35, 0.15)) + _tone(1976, d) * 0.25) * _env(d, 0.002, 3.2)


def tension(_):
    d = 2.4
    t = _t(d)
    return (_tone(_glide([(0, 220), (2.4, 330)], d), d, (1, 0.5, 0.3)) + _tone(233, d) * 0.6) * np.minimum(1, t / 1.8) * np.minimum(1, (d - t) / 0.15) * 0.6


def sad_trombone(_):
    def nt(f0, dd):
        f = _glide([(0, f0), (dd, f0 * 0.96)], dd)
        return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * _env(dd, 0.02, 1.5)
    v = _place(2.2, [(0.02, nt(294, 0.4)), (0.45, nt(277, 0.4)), (0.9, nt(262, 0.4)), (1.35, nt(247, 0.8) * (1 + 0.2 * np.sin(2 * np.pi * 6 * _t(0.8))))])
    return _lp(v, 1500)


def pop(_):
    d = 0.12
    return _tone(_glide([(0, 900), (0.12, 300)], d), d) * _env(d, 0.001, 40)


def heart_soft(_):
    beat = lambda: _lp(_tone(55, 0.15), 200) * _env(0.15, 0.005, 25)
    return _place(1.7, [(0.02, beat()), (0.22, beat() * 0.7), (0.9, beat()), (1.1, beat() * 0.7)])


# ── the library: key → (builder, words that name it) ─────────────────────────
W = r"(?<!\w)(?:{})(?!\w)"
LIB: list[tuple[str, object, str]] = [
    # animals
    ("dog-bark", dog_bark, r"chó sủa|sủa (ầm|inh|vang|lên)|gâu gâu|tiếng chó"),
    ("rooster", rooster, r"gà gáy|gà trống gáy|ò ó o|tiếng gà gáy"),
    ("hen-cluck", hen_cluck, r"cục tác|gà mái kêu|gà kêu|tiếng gà"),
    ("cow-moo", cow_moo, r"bò rống|trâu rống|ụm bò|nghé ọ|tiếng bò|tiếng trâu"),
    ("cat-meow", cat_meow, r"mèo kêu|meo meo|tiếng mèo|mèo gào"),
    ("duck", duck, r"vịt kêu|quạc quạc|cạc cạc|tiếng vịt"),
    ("frog", frog, r"ếch kêu|ộp ộp|ễnh ương|tiếng ếch|ếch nhái"),
    ("crickets", crickets, r"dế kêu|tiếng dế|côn trùng rả rích|rả rích"),
    ("birds", birds, r"chim hót|chim kêu|líu lo|ríu rít|tiếng chim"),
    ("owl", owl, r"cú kêu|cú mèo kêu|tiếng cú|con cú[^.!?]{0,20}kêu"),
    ("wolf-howl", wolf_howl, r"sói hú|chó tru|tru lên|hú lên"),
    ("buzz", buzz, r"vo ve|muỗi|ong bay|ruồi bay|vù vù"),
    ("pig", pig, r"lợn kêu|eng éc|ụt ịt|tiếng lợn|heo kêu"),
    ("horse-gallop", horse_gallop, r"vó ngựa|ngựa phi|phi ngựa|lộc cộc|lốc cốc"),
    # home, village, people
    ("door-slam", door_slam, r"đóng sầm|sập cửa|đóng cửa (đánh )?rầm|đạp cửa"),
    ("glass-break", glass_break, r"vỡ choang|vỡ tan|vỡ toang|vỡ loảng xoảng|bát vỡ|chén vỡ|kính vỡ|đánh vỡ|làm vỡ"),
    ("slap", slap, r"tát|bạt tai|cái bốp|vả (một|cho)|bốp"),
    ("punch", punch, r"đấm (một|cho|vào|thẳng)|thụi (một|cho|vào)|cú đấm|cú đá|đá (một|cho) (cái|phát)"),
    ("applause", applause, r"vỗ tay|tiếng vỗ tay|hoan hô"),
    ("whistle", whistle, r"huýt sáo|thổi còi|tiếng còi|tuýt"),
    ("phone-ring", phone_ring, r"điện thoại reo|chuông điện thoại|reng reng|điện thoại đổ chuông"),
    ("doorbell", doorbell, r"bấm chuông|chuông cửa|kính coong|bính boong"),
    ("bicycle-bell", bicycle_bell, r"chuông xe đạp|leng keng xe đạp|kính cong"),
    ("clock-tick", clock_tick, r"tích tắc|đồng hồ (điểm|kêu|treo tường kêu)"),
    ("gong", gong, r"tiếng cồng|đánh cồng|tiếng chiêng|đánh chiêng|cồng chiêng|gõ mõ"),
    ("car-horn", car_horn, r"bóp còi|còi xe|bim bim|pin pin|bíp bíp"),
    ("engine", engine, r"nổ máy|tiếng xe máy|rồ ga|tiếng máy nổ|xe (máy )?phóng|máy cày"),
    ("water-drip", water_drip, r"nhỏ giọt|tí tách|giọt nước|tong tong"),
    ("pour", pour, r"rót (nước|trà|rượu)|đổ nước|xối nước|dội nước"),
    ("fire", fire, r"lửa cháy|lách tách|bập bùng|đốt lửa|nhóm lửa|cháy rừng|cháy nhà|cháy rực|lửa bùng"),
    ("rain", rain, r"mưa (rơi|rào|xối|tầm tã|như trút|rả rích|to|lớn|ào)|trời (đổ )?mưa|lộp độp|cơn mưa"),
    ("waves", waves, r"sóng (vỗ|biển|ào|đánh)|biển động|rì rào|sóng to"),
    ("stream", stream, r"suối chảy|róc rách|suối reo"),
    ("explosion", explosion, r"nổ tung|nổ đùng|nổ ầm|nổ tan|tiếng nổ|bùm|đùng một (cái|tiếng)|pháo nổ|đì đùng"),
    ("crash", crash, r"đổ sầm|sập xuống|đổ ầm|đổ sụp|sụp đổ|đổ nhào|ngã đổ|đổ (cả )?xuống"),
    ("rumble", rumble, r"động đất|rung chuyển|ầm ầm|ì ầm|ầm ì|đất rung"),
    ("crunch", crunch, r"rau ráu|rôm rốp|giòn tan|nhai (ngấu nghiến|rộp)|cắn (một|miếng)|cắn rộp"),
    ("sneeze", sneeze, r"hắt xì|hắt hơi|hắt xì hơi"),
    ("cough", cough, r"ho sù sụ|khụ khụ|ho khan|ho sặc|ho lên|lên cơn ho|ho rũ rượi"),
    ("snore", snore, r"ngáy|khò khò|ngáy o o"),
    ("stomach", stomach, r"bụng (sôi|réo|kêu)|ọc ọc|ùng ục"),
    ("paper", paper, r"lật trang|giở sách|giở trang|xé giấy|sột soạt|lật giở"),
    ("coins", coins, r"tiền rơi|đồng xu|xu rơi|leng keng|loảng xoảng tiền"),
    ("shutter", shutter, r"chụp ảnh|bấm máy ảnh|tách một cái|chụp hình"),
    ("typing", typing, r"gõ phím|bàn phím|lạch cạch gõ|gõ lạch cạch"),
    # old times, battle
    ("sword", sword, r"rút gươm|tuốt gươm|tuốt kiếm|rút kiếm|vung gươm|vung kiếm|chém|keng|giáp lá cà"),
    ("arrow", arrow, r"bắn tên|mũi tên|giương cung|bắn cung|phóng lao|lao vút"),
    ("horn", horn, r"tù và|thổi tù và|tiếng kèn|thổi kèn|kèn hiệu"),
    ("sneak", footsteps_sneak, r"rón rén|nhón chân|lén bước|khẽ bước"),
    # comedy, magic, moments
    ("slide-down", slide_down, r"xẹp lép|xìu xuống|tuột dốc không phanh"),
    ("slide-up", slide_up, r"vọt lên|bật dậy|nhảy dựng lên|nhảy dựng"),
    ("boing", boing, r"nảy lên|bật nảy|dội lại|tưng tưng"),
    ("sparkle", sparkle, r"lấp lánh|phép màu|hóa phép|biến hình|phép thuật|lóe sáng|tiên hiện|biến mất tăm|hiện ra từ hư không"),
    ("ding", ding, r"nảy ra (ý|sáng kiến)|chợt nhận ra|chợt hiểu|à thì ra|ting|chợt nhớ ra"),
    ("tension", tension, r"tiếng nhạc dồn dập"),  # never on silence words: a rising tone under "im phăng phắc" says the opposite
    ("sad-trombone", sad_trombone, r"thất bại thảm hại|xôi hỏng bỏng không|công cốc|công toi|hỏng bét|tiu nghỉu"),
    ("pop", pop, r"bụp|lụp bụp|bật nắp|nổ lốp bốp|bép"),
    ("heart-soft", heart_soft, r"tim đập|tim đập thình thịch|thình thịch|tim như ngừng đập"),
]
# ── batch 5 (2026-12-18, user: "số lượng nhạc nền, hiệu ứng âm thanh chưa đủ đa dạng"): childhood games, the village,
# Tết, and the cartoon gags a comedy Short leans on ────────────────────────────────────────────────────────────────
def splash(_):
    """something big into water: a slap, a gush, droplets falling back"""
    d = 1.4
    slap_ = _lp(_noise(0.08, 501), 1800) * _env(0.08, 0.001, 40) * 1.5
    gush = _bp(_noise(0.9, 502), 900, 0.7) * _env(0.9, 0.01, 4)
    rng = np.random.default_rng(503)
    drops = _place(1.2, [(rng.uniform(0.2, 1.1), _tone(_glide([(0, f), (0.03, f * 1.6)], 0.04), 0.04) * _env(0.04, 0.001, 60) * 0.3)
                         for f in rng.uniform(900, 2200, 22)])
    return _place(d, [(0, slap_), (0.01, gush), (0.1, drops)])


def plop(_):
    """a small thing dropped into water: 'tõm'"""
    d = 0.45
    return _place(d, [(0, _tone(_glide([(0, 380), (0.06, 900), (d, 1100)], d), d) * _env(d, 0.002, 14)), (0, _lp(_noise(0.05, 510), 1200) * _env(0.05, 0.001, 60) * 0.4)])


def well_bucket(_):
    """a bucket let down a well: the pulley squeaks, a hollow splash far below"""
    rng = np.random.default_rng(520)
    sq = [(i * 0.28, _tone(_glide([(0, 1300), (0.12, 1700)], 0.14), 0.14, (1, .5, .3)) * _env(0.14, 0.01, 12) * 0.35) for i in range(5)]
    far = _reverb(plop(None) * 0.8, 0.8, 0.5)
    return _place(2.6, sq + [(1.5 + rng.uniform(0, 0.1), far)])


def slingshot(_):
    """a slingshot (ná cao su): the rubber stretched, the twang, the stone whizzing off"""
    stretch = _bp(_noise(0.35, 530), 400, 1.5) * np.linspace(0.1, 0.6, int(0.35 * SR))
    twang = _tone(_glide([(0, 220), (0.3, 140)], 0.3), 0.3, (1, .6, .3)) * _env(0.3, 0.001, 14)
    whiz = _tone(_glide([(0, 2400), (0.35, 1500)], 0.35), 0.35) * np.sin(np.pi * _t(0.35) / 0.35) * 0.25
    return _place(1.0, [(0, stretch), (0.36, twang), (0.4, whiz)])


def marbles(_):
    """glass marbles (bi ve) clicking and rolling"""
    rng = np.random.default_rng(540)
    clk = lambda s: sum(_tone(f, 0.08) * a for f, a in ((3100 + s * 37, 1), (5300, .5), (7900, .25))) * _env(0.08, 0.0005, 70)
    roll = _bp(_noise(1.4, 541), 2500, 1.5) * 0.12 * np.sin(np.pi * _t(1.4) / 1.4)
    return _place(1.6, [(0, roll)] + [(rng.uniform(0, 1.3), clk(i) * rng.uniform(0.3, 1)) for i in range(9)])


def spinning_top(_):
    """a wooden top (con quay) whirring on the ground, wobbling down"""
    d = 2.2
    t = _t(d)
    f = 340 - 60 * t / d + 8 * np.sin(2 * np.pi * (6 + 4 * t) * t)
    return _bp(_tone(f, d, (1, .7, .5, .3)), 700, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t) ** 2) * np.minimum(1, (d - t) / 0.4)


def kite(_):
    """a kite (diều) flapping in the wind, the string humming"""
    d = 2.4
    t = _t(d)
    wind_ = _lp(_noise(d, 550), 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t))
    flap = _bp(_noise(d, 551), 1200, 1.2) * (np.sin(2 * np.pi * 11 * t) > 0.6) * 0.5
    hum = _tone(520 + 20 * np.sin(2 * np.pi * 0.5 * t), d) * 0.08
    return (wind_ + flap + hum) * np.sin(np.pi * t / d) ** 0.4


def cicadas(_):
    """cicadas (ve sầu) of a summer noon: a buzzing shimmer that swells"""
    d = 3.0
    t = _t(d)
    car = _bp(_noise(d, 560), 5200, 3) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 120 * t)))
    return car * (0.4 + 0.6 * np.sin(np.pi * t / d)) * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * t))


def wind(_):
    """a gust of wind: rises and falls, whistles a little"""
    d = 2.6
    t = _t(d)
    g = np.sin(np.pi * t / d) ** 1.5
    return (_bp(_noise(d, 570), 500, 1.2) * (1 - g) + _bp(_noise(d, 572), 950, 1.2) * g) * g + _tone(700 + 300 * g, d) * 0.03 * g


def mosquito(_):
    """a mosquito (muỗi) whining past the ear: thin, Doppler"""
    d = 1.8
    t = _t(d)
    f = 620 + 120 * np.sin(2 * np.pi * 0.6 * t) + 30 * np.sin(2 * np.pi * 7 * t)
    return _hp(_tone(f, d, (1, .8, .6, .4, .3)), 900) * (np.sin(np.pi * t / d) ** 2) * 0.6


def bee(_):
    """a bee (ong) buzzing round, lower and rougher than a fly"""
    d = 1.6
    t = _t(d)
    f = 220 + 25 * np.sin(2 * np.pi * 1.1 * t)
    return _lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 1800) * (0.5 + 0.5 * np.sin(np.pi * t / d)) * 0.5


def goose(_):
    """geese (ngỗng) honking: two nasal 'quác'"""
    hk = lambda f: _bp(_lp(np.sign(np.sin(2 * np.pi * np.cumsum(_glide([(0, f), (0.08, f * 1.25), (0.22, f)], 0.22)) / SR)), 3000), 1100, 1.2) * _env(0.22, 0.01, 8)
    return _place(0.9, [(0, hk(330)), (0.38, hk(300))])


def dove(_):
    """a dove (chim cu) cooing: 'cúc cù cu'"""
    co = lambda d, f: _lp(_tone(_glide([(0, f), (d, f * 0.85)], d), d, (1, .3)), 900) * np.sin(np.pi * _t(d) / d)
    return _place(1.6, [(0, co(0.25, 520)), (0.35, co(0.2, 480)), (0.65, co(0.55, 500))])


def motorbike(_):
    """a motorbike (xe máy) passing: putter of the engine, louder then away"""
    d = 3.2
    t = _t(d)
    rpm = 32 + 10 * np.sin(np.pi * t / d)
    pulses = (np.sin(2 * np.pi * np.cumsum(rpm) / SR) > 0.7).astype(float)
    body = _lp(pulses * _noise(d, 580) * 0.5 + pulses, 900)
    return body * np.exp(-((t - d / 2) / (d / 3.2)) ** 2) * 1.2


def motorbike_start(_):
    """a motorbike kick-started: two dead kicks, then the engine catches"""
    kick = lambda s: _lp(_noise(0.25, s), 400) * _env(0.25, 0.01, 10)
    run_ = motorbike(None)[int(1.0 * SR):int(2.6 * SR)]
    return _place(2.8, [(0, kick(590)), (0.55, kick(591)), (1.1, run_ * np.linspace(0.3, 1, len(run_)))])


def pot_lid(_):
    """a pot lid (vung nồi) dropped: it clangs and spins down on the floor"""
    d = 1.6
    t = _t(d)
    ring = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((820, 1), (1730, .5), (2900, .3)))
    rate = 6 + 40 * t / d
    return ring * (0.4 + 0.6 * (np.sin(2 * np.pi * np.cumsum(rate) / SR) > 0)) * np.exp(-t * 1.8) * 0.6


def dishes(_):
    """bowls and plates (bát đĩa) clattering down: 'loảng xoảng'"""
    rng = np.random.default_rng(600)
    hit = lambda s: _place(0.25, [(0, sum(_tone(f, 0.25) * a for f, a in ((rng.uniform(1800, 3200), 1), (rng.uniform(4000, 6000), .5))) * _env(0.25, 0.0005, 18)), (0, _hp(_noise(0.05, s), 3000) * _env(0.05, 0.0005, 70))])
    return _place(1.5, [(rng.uniform(0, 1.0), hit(601 + i) * rng.uniform(0.4, 1)) for i in range(10)])


def glass_clink(_):
    """two glasses touching: 'cụng ly' (Tết toast)"""
    return sum(_tone(f, 1.2) * a for f, a in ((2793, 1), (4186, .5), (5587, .3))) * _env(1.2, 0.0005, 4.5)


def slipper_slap(_):
    """a flip-flop (dép tông) smacked down — or thrown at someone"""
    return _place(0.09, [(0, _lp(_noise(0.09, 610), 2500) * _env(0.09, 0.0005, 45) * 1.4), (0, _tone(_glide([(0, 300), (0.05, 160)], 0.06), 0.06) * _env(0.06, 0.001, 40))])


def wooden_fish(_):
    """the temple wooden fish (mõ): hollow knocks, steady"""
    k = lambda: _tone(_glide([(0, 760), (0.08, 700)], 0.12), 0.12, (1, .25)) * _env(0.12, 0.001, 30)
    return _place(2.0, [(i * 0.45, k()) for i in range(4)])


def temple_bell(_):
    """a big pagoda bell (chuông chùa): one deep stroke, long hum"""
    d = 4.0
    t = _t(d)
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * dc) for f, a, dc in ((98, 1, .6), (196, .6, .9), (262, .5, 1.2), (414, .3, 1.8), (590, .2, 2.5))) \
        * (1 + 0.08 * np.sin(2 * np.pi * 2.2 * t))


def knock(_):
    """knocking on a wooden door: 'cộc cộc cộc'"""
    k = lambda s: (_lp(_noise(0.06, s), 900) + _tone(180, 0.06) * 0.6) * _env(0.06, 0.0005, 50)
    return _place(0.9, [(i * 0.2, k(620 + i)) for i in range(3)])


def door_creak(_):
    """a door or old gate creaking open: 'kẽo kẹt'"""
    d = 1.8
    t = _t(d)
    f = 180 + 140 * np.sin(np.pi * t / d) + 30 * np.sin(2 * np.pi * 3 * t)
    return _bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(2 * np.pi * 23 * t) > 0), 1400, 1.5) * np.sin(np.pi * t / d) * 0.8


def bed_creak(_):
    """a bamboo bed / plank bed creaking as someone turns over: 'cót két'"""
    c = lambda s, f: _bp(_noise(0.18, s), f, 6) * _env(0.18, 0.02, 14) * 2
    return _place(1.0, [(0, c(630, 900)), (0.32, c(631, 1150)), (0.6, c(632, 980))])


def heartbeat(_):
    """a heartbeat: 'thình thịch', getting a little faster"""
    b = lambda: _lp(_tone(_glide([(0, 70), (0.1, 45)], 0.12), 0.12), 200) * _env(0.12, 0.004, 25) * 1.6
    parts, at = [], 0.0
    for i in range(4):
        parts += [(at, b()), (at + 0.18, b() * 0.7)]
        at += 0.75 - i * 0.08
    return _place(at + 0.3, parts)


def burp(_):
    """a burp (ợ): low, rough, bending down"""
    d = 0.55
    f = _glide([(0, 140), (d, 95)], d)
    return _lp(np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.15 * _noise(d, 640))) / SR)), 700) * np.sin(np.pi * _t(d) / d) ** 0.5 * 0.7


def fart(_):
    """a fart (xì hơi / đánh rắm): the oldest joke in the village"""
    d = 0.8
    t = _t(d)
    f = 95 + 25 * np.sin(2 * np.pi * 3 * t) + 20 * _lp(_noise(d, 650), 30)
    v = _lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 900) + _bp(_noise(d, 651), 300, 1) * 0.4
    return v * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.15) * 0.7


def munch(_):
    """chewing with the mouth full (nhai nhồm nhoàm)"""
    return _place(1.6, [(i * 0.27, _lp(_noise(0.16, 660 + i), 1400) * np.sin(np.pi * _t(0.16) / 0.16) * 0.8) for i in range(6)])


def spit_take(_):
    """a mouthful sprayed out in surprise: 'phụt'"""
    d = 0.5
    return _place(d, [(0, _hp(_noise(d, 670), 1500) * _env(d, 0.005, 9)), (0, _lp(_noise(0.05, 671), 500) * _env(0.05, 0.001, 50))])


def dizzy(_):
    """dizzy after a knock: little birds tweeting round the head"""
    d = 1.8
    parts = [(i * 0.22, _tone(_glide([(0, 2600), (0.08, 3400), (0.12, 2800)], 0.12), 0.12) * _env(0.12, 0.005, 14) * 0.6) for i in range(8)]
    t = _t(d)
    return _place(d, parts) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.2 * t))


def cuckoo(_):
    """a cuckoo clock call — 'cúc cu', for someone acting crazy"""
    c = lambda f: _tone(f, 0.22, (1, .2)) * _env(0.22, 0.01, 8)
    return _place(1.2, [(0, c(784)), (0.28, c(622)), (0.6, c(784)), (0.88, c(622))])


def clock_chime(_):
    """a wall clock striking the hour"""
    s = lambda: sum(_tone(f, 1.4) * a for f, a in ((523, 1), (1046, .4), (1568, .2))) * _env(1.4, 0.002, 3)
    return _place(4.0, [(i * 0.9, s()) for i in range(3)])


def phone_vibrate(_):
    """a phone buzzing on a table"""
    b = lambda s: _bp(_noise(0.35, s), 180, 2) * 3 + _tone(170, 0.35) * 0.3
    return _place(1.3, [(0, b(680) * _env(0.35, 0.01, 2)), (0.6, b(681) * _env(0.35, 0.01, 2))])


def ball_bounce(_):
    """a rubber ball bouncing, each bounce lower and quicker"""
    parts, at, g = [], 0.0, 1.0
    for i in range(7):
        parts.append((at, _tone(_glide([(0, 260), (0.05, 180)], 0.08), 0.08) * _env(0.08, 0.001, 35) * g))
        at += 0.45 * g
        g *= 0.72
    return _place(at + 0.2, parts)


def coin_drop(_):
    """a single coin dropped, spinning out on the floor"""
    d = 1.4
    t = _t(d)
    ring = sum(_tone(f, d) * a for f, a in ((4200, 1), (6100, .5)))
    rate = 8 + 60 * (t / d) ** 2
    return ring * (np.sin(2 * np.pi * np.cumsum(rate) / SR) > 0.3) * np.exp(-t * 2.4) * 0.6


def piggy_bank(_):
    """smashing the clay piggy bank (đập lợn đất): a crack, shards, coins spilling"""
    crack = _lp(_noise(0.12, 690), 2500) * _env(0.12, 0.0005, 30) * 1.6
    rng = np.random.default_rng(691)
    shards = [(rng.uniform(0.03, 0.4), _bp(_noise(0.06, 700 + i), rng.uniform(1500, 3500), 2) * _env(0.06, 0.0005, 50) * 0.8) for i in range(12)]
    coins = [(rng.uniform(0.1, 1.2), sum(_tone(f, 0.25) * a for f, a in ((rng.uniform(3500, 5200), 1), (rng.uniform(6000, 8000), .4))) * _env(0.25, 0.0005, 16) * 0.4) for _ in range(20)]
    return _place(1.6, [(0, crack)] + shards + coins)


def tear(_):
    """cloth ripping — the trousers split: 'roạc'"""
    d = 0.6
    t = _t(d)
    return _bp(_noise(d, 710), 1800, 1) * (0.5 + 0.5 * (np.sin(2 * np.pi * 70 * t) > 0)) * np.minimum(1, t / 0.03) * np.exp(-t * 3)


def thunder(_):
    """thunder (sấm): a crack and a long rolling rumble"""
    d = 3.5
    t = _t(d)
    crack = _hp(_noise(0.25, 720), 1200) * _env(0.25, 0.001, 12)
    roll = _lp(_noise(d, 721), 160) * (np.exp(-t * 0.8)) * (1 + 0.5 * np.sin(2 * np.pi * 1.3 * t)) * 3
    return _place(d, [(0, crack), (0.05, roll)])


def crowd_boo(_):
    """a crowd booing (la ó)"""
    d = 2.2
    t = _t(d)
    voices = sum(_lp(_tone(f * (1 + 0.02 * np.sin(2 * np.pi * (0.7 + i * 0.2) * t)), d, (1, .5, .3)), 600) for i, f in enumerate((120, 135, 150, 98, 170)))
    return voices * np.sin(np.pi * t / d) ** 0.6 * 0.4 + _bp(_noise(d, 730), 400, 1) * 0.2


def fanfare(_):
    """a little brass 'tèn ten ten tèn!' for a triumph (often a fake one)"""
    note = lambda f, dd: _lp(np.sign(np.sin(2 * np.pi * f * _t(dd))) * 0.5 + _tone(f, dd, (1, .5)), 2500) * _env(dd, 0.01, 2.5)
    return _place(1.6, [(0, note(523, 0.18)), (0.2, note(523, 0.18)), (0.4, note(523, 0.18)), (0.62, note(784, 0.9))])


def tiptoe(_):
    """tiptoeing past (rón rén): plucked strings, one step at a time"""
    pl = lambda f: _tone(f, 0.25, (1, .4, .2)) * _env(0.25, 0.001, 18)
    return _place(2.0, [(i * 0.25, pl(f)) for i, f in enumerate((392, 440, 392, 349, 392, 440, 494, 523))])


def kick(_):
    """a kick (đá) landing on something soft — or someone's bum"""
    return _place(0.12, [(0, _lp(_noise(0.12, 740), 900) * _env(0.12, 0.001, 28) * 1.5), (0, _tone(_glide([(0, 140), (0.08, 70)], 0.1), 0.1) * _env(0.1, 0.001, 30))])


def can_kick(_):
    """an empty tin can kicked down the lane, clattering"""
    hit = lambda s, g: (_bp(_noise(0.15, s), 2600, 2) + sum(_tone(f, 0.15) * .3 for f in (1900, 3100))) * _env(0.15, 0.0005, 22) * g
    return _place(1.4, [(0, hit(750, 1)), (0.35, hit(751, .6)), (0.6, hit(752, .45)), (0.8, hit(753, .3)), (0.95, hit(754, .2))])


def squeak_toy(_):
    """a squeaky rubber toy / a mouse (chuột) squeak"""
    s = lambda: _tone(_glide([(0, 1800), (0.06, 2400), (0.12, 1900)], 0.12), 0.12, (1, .5)) * _env(0.12, 0.005, 14)
    return _place(0.5, [(0, s()), (0.2, s())])


def balloon_deflate(_):
    """air rushing out — a balloon, or a plan going flat"""
    d = 1.4
    t = _t(d)
    f = 700 - 400 * t / d + 60 * np.sin(2 * np.pi * 18 * t)
    return _bp(_tone(f, d, (1, .6, .4)), 900, 0.8) * np.minimum(1, (d - t) / 0.1) * 0.6 + _hp(_noise(d, 760), 2000) * 0.1


def bicycle_rattle(_):
    """an old bicycle rattling over a bumpy lane"""
    d = 2.2
    t = _t(d)
    chain = _bp(_noise(d, 770), 3000, 3) * (np.sin(2 * np.pi * 9 * t) > 0.5) * 0.4
    rng = np.random.default_rng(771)
    bumps = [(rng.uniform(0, 2.0), _bp(_noise(0.06, 780 + i), 1400, 2) * _env(0.06, 0.001, 40)) for i in range(10)]
    return chain + _place(d, bumps)


LIB += [
    ("splash", splash, r"tùm một cái|ùm một cái|nhảy (ùm|tùm)|ngã (xuống|tòm xuống) (ao|sông|mương)|té nước|bắn nước tung tóe"),
    ("plop", plop, r"rơi tõm|tõm một cái|rơi xuống nước|thả (xuống|vào) (ao|giếng|nước)"),
    ("well-bucket", well_bucket, r"múc nước giếng|thả gầu|gầu nước|kéo gầu|ròng rọc"),
    ("slingshot", slingshot, r"ná cao su|bắn ná|cái ná|súng cao su"),
    ("marbles", marbles, r"bắn bi|hòn bi|viên bi|bi ve"),
    ("spinning-top", spinning_top, r"con quay|đánh quay|quay tít"),
    ("kite", kite, r"thả diều|con diều|cánh diều"),
    ("cicadas", cicadas, r"ve sầu|ve kêu|tiếng ve"),
    ("wind", wind, r"gió (thổi|rít|lùa|ào|mạnh|to)|cơn gió|gió hun hút"),
    ("mosquito", mosquito, r"con muỗi|muỗi vo ve|muỗi đốt|tiếng muỗi"),
    ("bee", bee, r"con ong|ong đốt|ong bay|tổ ong vò vẽ|ong vò vẽ"),
    ("goose", goose, r"con ngỗng|ngỗng kêu|đàn ngỗng|ngỗng đuổi"),
    ("dove", dove, r"chim cu|cu gáy|bồ câu gù"),
    ("motorbike", motorbike, r"xe máy|xe cub|xe dream|tiếng xe nổ|phóng xe"),
    ("motorbike-start", motorbike_start, r"đạp nổ|đề xe|nổ máy"),
    ("pot-lid", pot_lid, r"vung nồi|nắp nồi|cái vung"),
    ("dishes", dishes, r"bát đĩa|loảng xoảng|vỡ bát|đổ cả mâm|đánh vỡ (bát|đĩa)"),
    ("glass-clink", glass_clink, r"cụng ly|chạm cốc|nâng ly|zô zô"),
    ("slipper-slap", slipper_slap, r"dép tông|chiếc dép|ném dép|vụt dép|dép lê"),
    ("wooden-fish", wooden_fish, r"tiếng mõ|gõ mõ|cái mõ"),
    ("temple-bell", temple_bell, r"chuông chùa|tiếng chuông chùa|đánh chuông"),
    ("knock", knock, r"gõ cửa|cộc cộc|đập cửa"),
    ("door-creak", door_creak, r"kẽo kẹt|cót két cửa|cửa kêu|cổng kêu|hé cửa"),
    ("bed-creak", bed_creak, r"cót két|giường kêu|phản kêu|chõng kêu|trở mình"),
    ("heartbeat", heartbeat, r"tim đập|thình thịch|tim (tôi )?đập thình thịch|đập như trống"),
    ("burp", burp, r"ợ một cái|ợ hơi|ợ to|ợ lên"),
    ("fart", fart, r"xì hơi|đánh rắm|đánh địt|rắm thối|bủm"),
    ("munch", munch, r"nhai nhồm nhoàm|nhồm nhoàm|nhai rau ráu|ăn lấy ăn để|nhai tóp tép"),
    ("spit-take", spit_take, r"phun (cả )?(nước|ra)|phụt ra|sặc nước"),
    ("dizzy", dizzy, r"chóng mặt|hoa mắt|đom đóm mắt|choáng váng đầu|xây xẩm"),
    ("cuckoo", cuckoo, r"cúc cu|dở hơi|hâm hấp|điên mất rồi"),
    ("clock-chime", clock_chime, r"đồng hồ điểm|đồng hồ đánh|boong boong"),
    ("phone-vibrate", phone_vibrate, r"điện thoại rung|rung bần bật"),
    ("ball-bounce", ball_bounce, r"quả bóng nảy|bóng nảy|đá bóng|quả bóng"),
    ("coin-drop", coin_drop, r"đồng xu|rơi xu|xu rơi|leng keng xu"),
    ("piggy-bank", piggy_bank, r"đập lợn|lợn đất|con lợn đất|ống heo"),
    ("tear", tear, r"rách (toạc|quần|áo)|toạc (quần|áo|ra)|roạc|xé toạc"),
    ("thunder", thunder, r"sấm|sét đánh|trời gầm"),
    ("crowd-boo", crowd_boo, r"la ó|ồ lên chê|cả làng chê|huýt sáo chê"),
    ("fanfare", fanfare, r"tèn ten|chiến thắng|thắng to|vinh quang|ăn mừng"),
    ("tiptoe", tiptoe, r"rón rén|nhón chân|lén lút đi|khẽ khàng đi"),
    ("kick", kick, r"đá (một )?(cái|phát|vào đít|vào mông)|sút (một )?(cái|phát)|đạp cho một cái"),
    ("can-kick", can_kick, r"vỏ lon|cái lon|lon bia|lon sữa bò"),
    ("squeak-toy", squeak_toy, r"chít chít|con chuột|chuột kêu|đồ chơi kêu"),
    ("balloon-deflate", balloon_deflate, r"xì hết hơi|bóng bay xì|xẹp lép|xì xì"),
    ("bicycle-rattle", bicycle_rattle, r"xe đạp cũ|lọc cọc|lạch cạch xe đạp|xe đạp lạch cạch|đạp xe"),
]


RULES = [(re.compile(W.format(rx), re.I), key) for key, _, rx in LIB]
BUILDERS = {key: fn for key, fn, _ in LIB}


# ── batch 2 (2026-12-14): kitchen, crafts, vehicles, sci-fi, festival, more animals, tools ──
def sizzle(_):
    d = 2.2
    rng = np.random.default_rng(31)
    pops = _place(d, [(rng.uniform(0, 2.1), _hp(_noise(0.006, i), 3000) * rng.uniform(0.2, 0.9)) for i in range(90)])
    return (_hp(_noise(d, 2), 4000) * 0.35 + pops) * np.minimum(1, _t(d) / 0.08) * np.minimum(1, (d - _t(d)) / 0.4)


def chop(_):
    c = lambda s: (_tone(_glide([(0, 300), (0.06, 160)], 0.06), 0.06) + _bp(_noise(0.06, s), 2500, 1.2)) * _env(0.06, 0.001, 70)
    return _place(1.3, [(0.02 + i * 0.22, c(i)) for i in range(6)])


def kettle(_):
    d = 2.4
    t = _t(d)
    return (_tone(_glide([(0, 1500), (1.2, 2300), (2.4, 2350)], d), d, (1, 0.15)) * np.minimum(1, t / 1.2) + _hp(_noise(d, 3), 3000) * 0.15) * np.minimum(1, (d - t) / 0.2)


def boil(_):
    d = 2.2
    rng = np.random.default_rng(33)
    return _lp(_place(d, [(rng.uniform(0, 2.1), _tone(_glide([(0, f := rng.uniform(150, 450)), (0.06, f * 1.8)], 0.06), 0.06) * _env(0.06, 0.003, 40)) for _ in range(80)]), 1800)


def pan_clang(_):
    d = 1.5
    t = _t(d)
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * (4 + i * 2)) for i, (f, a) in enumerate(((480, 1), (1150, .6), (1990, .4), (2870, .3)))) + _hp(_noise(d, 3), 2000) * np.exp(-t * 60)


def pound(_):
    # giã gạo / giã cối: a heavy pestle on wood, steady
    h = lambda s: (_tone(_glide([(0, 110), (0.1, 60)], 0.15), 0.15) * 1.5 + _lp(_noise(0.15, s), 800)) * _env(0.15, 0.002, 22)
    return _place(2.4, [(0.02 + i * 0.6, h(i)) for i in range(4)])


def wood_block(_):
    k = lambda: (_tone(820, 0.18, (1, 0.25)) + _tone(1650, 0.18) * 0.3) * _env(0.18, 0.001, 30)
    return _place(1.9, [(0.02 + i * 0.45, k()) for i in range(4)])


def bamboo(_):
    rng = np.random.default_rng(35)
    return _place(1.4, [(rng.uniform(0, 1.1), (_tone(rng.uniform(500, 1100), 0.1, (1, 0.3)) + _bp(_noise(0.1, i), 1500, 1) * 0.5) * _env(0.1, 0.001, 40)) for i in range(14)])


def oars(_):
    st = lambda s: _bp(_noise(0.5, s), 800, 0.8) * np.sin(np.pi * _t(0.5) / 0.5) ** 2
    return _place(2.6, [(0.05, st(1)), (1.3, st(2))])


def saw(_):
    d = 2.0
    t = _t(d)
    stroke = np.abs(np.sin(2 * np.pi * 1.5 * t))
    return _bp(_noise(d, 4), 2200, 1.5) * stroke * (0.7 + 0.3 * np.sin(2 * np.pi * 90 * t))


def hammer(_):
    h = lambda s: (_tone(1800, 0.12, (1, 0.4)) * 0.6 + _bp(_noise(0.12, s), 3000, 1)) * _env(0.12, 0.0008, 45)
    return _place(1.5, [(0.02 + i * 0.32, h(i)) for i in range(4)])


def axe(_):
    a = lambda s: (_tone(_glide([(0, 260), (0.1, 140)], 0.2), 0.2) + _bp(_noise(0.2, s), 1400, 1) * 0.8) * _env(0.2, 0.001, 22)
    return _place(1.9, [(0.02, a(1)), (0.85, a(2))])


def tree_fall(_):
    d = 3.2
    t = _t(d)
    creak = _bp(_noise(1.6, 2) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 25 * _t(1.6)))), 600, 2) * np.linspace(0.2, 1, int(1.6 * SR))
    crash_ = _lp(_noise(1.6, 3), 400) * np.exp(-_t(1.6) * 2.5) * 3 + _bp(_noise(1.6, 4), 2500, 0.8) * np.exp(-_t(1.6) * 4)
    return _place(d, [(0, creak), (1.55, crash_)])


def dig(_):
    s_ = lambda s: (_lp(_noise(0.25, s), 1200) + _bp(_noise(0.25, s + 9), 2500, 2) * 0.3) * _env(0.25, 0.01, 14)
    return _place(2.0, [(0.02 + i * 0.65, s_(i)) for i in range(3)])


def sweep(_):
    st = lambda s: _bp(_noise(0.4, s), 3500, 0.6) * np.sin(np.pi * _t(0.4) / 0.4)
    return _place(2.0, [(0.02 + i * 0.5, st(i)) for i in range(4)])


def scissors(_):
    c = lambda s: _bp(_noise(0.05, s), 4500, 2) * _env(0.05, 0.001, 70) + _tone(3200, 0.05) * _env(0.05, 0.001, 90) * 0.3
    return _place(1.0, [(0.02 + i * 0.25, c(i)) for i in range(4)])


def key_lock(_):
    c = lambda s, f: (_bp(_noise(0.04, s), f, 2) + _tone(f, 0.04) * 0.3) * _env(0.04, 0.0005, 90)
    return _place(0.8, [(0.02, c(1, 2500)), (0.18, c(2, 3200)), (0.45, c(3, 1800) * 1.4)])


def chair_scrape(_):
    d = 0.8
    return _bp(_noise(d, 5) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 60 * _t(d)))), 900, 2) * np.sin(np.pi * _t(d) / d)


def stairs(_):
    st = lambda s: (_tone(_glide([(0, 140), (0.08, 90)], 0.1), 0.1) + _lp(_noise(0.1, s), 1000) * 0.6) * _env(0.1, 0.002, 30)
    return _place(2.2, [(0.02 + i * 0.36, st(i)) for i in range(6)])


def gulp(_):
    g = lambda: _lp(_tone(_glide([(0, 220), (0.12, 120)], 0.12), 0.12), 900) * _env(0.12, 0.005, 25)
    return _place(1.0, [(0.02 + i * 0.3, g()) for i in range(3)])


def slurp(_):
    d = 0.9
    return _bp(_noise(d, 6), _glide([(0, 1200), (0.9, 2600)], d).mean(), 1.2) * np.sin(np.pi * _t(d) / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * _t(d)))


def kiss(_):
    d = 0.2
    return _bp(_noise(d, 7), 2000, 1) * _env(d, 0.001, 45) + _tone(_glide([(0, 900), (0.2, 1400)], d), d) * _env(d, 0.001, 40) * 0.4


def bubbles(_):
    rng = np.random.default_rng(37)
    return _place(1.8, [(rng.uniform(0, 1.6), _tone(_glide([(0, f := rng.uniform(300, 900)), (0.07, f * 2)], 0.07), 0.07) * _env(0.07, 0.002, 35)) for _ in range(30)])


def ice_crack(_):
    rng = np.random.default_rng(38)
    return _place(1.2, [(rng.uniform(0, 0.8), _hp(_noise(0.03, i), 2500) * _env(0.03, 0.0005, 80) * rng.uniform(0.4, 1)) for i in range(10)]) + _tone(_glide([(0, 3000), (1.2, 900)], 1.2), 1.2) * _env(1.2, 0.001, 6) * 0.2


def hail(_):
    d = 2.5
    rng = np.random.default_rng(39)
    return _place(d, [(rng.uniform(0, 2.4), _bp(_noise(0.02, i), rng.uniform(1500, 4000), 2) * _env(0.02, 0.0005, 120) * rng.uniform(0.3, 1)) for i in range(160)])


# vehicles & machines
def train(_):
    d = 3.2
    t = _t(d)
    chug = _bp(_noise(d, 3), 700, 1) * (np.sin(2 * np.pi * 3.2 * t) > 0.6)
    clack = _place(d, [(0.1 + i * 0.4, _bp(_noise(0.05, i), 1500, 2) * _env(0.05, 0.001, 60)) for i in range(8)])
    return chug + clack * 0.8


def train_whistle(_):
    d = 1.8
    t = _t(d)
    v = _tone(523, d, (1, .5, .3)) + _tone(659, d, (1, .4)) + _tone(784, d, (1, .3))
    return _lp(v + _noise(d, 2) * 0.2, 2500) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.5)


def siren(_):
    d = 3.0
    t = _t(d)
    f = 700 + 300 * (np.sin(2 * np.pi * 0.7 * t) > 0)
    return _lp(_tone(f, d, (1, .4, .2)), 3000) * np.minimum(1, t / 0.2) * np.minimum(1, (d - t) / 0.3)


def plane(_):
    d = 3.5
    t = _t(d)
    v = _bp(_noise(d, 4), 500, 0.6) + _tone(_glide([(0, 220), (3.5, 160)], d), d, (1, .5)) * 0.2
    return v * np.sin(np.pi * t / d) ** 1.5


def helicopter(_):
    d = 2.8
    t = _t(d)
    return _lp(_noise(d, 5), 500) * (np.sin(2 * np.pi * 14 * t) > 0.4) * np.sin(np.pi * t / d) * 2


def alarm_clock(_):
    d = 2.0
    t = _t(d)
    return _tone(2000, d, (1, .5)) * (np.sin(2 * np.pi * 8 * t) > 0) * (np.sin(2 * np.pi * 1.2 * t) > -0.3)


def radio_static(_):
    d = 1.6
    t = _t(d)
    return _bp(_noise(d, 6), 2500, 0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) + _tone(1000, d) * (np.sin(2 * np.pi * 3 * t) > 0.8) * 0.15


def school_bell(_):
    d = 2.2
    t = _t(d)
    return (_tone(1100, d, (1, .5, .3)) + _tone(1650, d) * .3) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.minimum(1, (d - t) / 0.3)


def beep(_):
    b = lambda: _tone(1500, 0.1) * _env(0.1, 0.002, 6)
    return _place(0.6, [(0.02, b()), (0.25, b())])


# sci-fi
def laser(_):
    d = 0.45
    return _tone(_glide([(0, 2200), (0.45, 300)], d), d, (1, .5)) * _env(d, 0.002, 5)


def ufo_hum(_):
    d = 3.0
    t = _t(d)
    f = 180 + 30 * np.sin(2 * np.pi * 0.6 * t)
    return (_tone(f, d, (1, .5, .3)) + _tone(f * 1.505, d) * .4) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * t)) * np.sin(np.pi * t / d) ** 0.6


def teleport(_):
    d = 1.2
    t = _t(d)
    return _tone(_glide([(0, 300), (1.2, 2600)], d), d, (1, .4)) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / d)


def robot(_):
    rng = np.random.default_rng(41)
    return _place(1.3, [(0.02 + i * 0.13, np.sign(np.sin(2 * np.pi * rng.choice([600, 800, 1000, 1200]) * _t(0.1))) * _env(0.1, 0.002, 12) * 0.5) for i in range(9)])


def power_up(_):
    notes = [523, 659, 784, 1047, 1319]
    return _place(1.2, [(0.02 + i * 0.1, _tone(f, 0.3, (1, .3)) * _env(0.3, 0.002, 8)) for i, f in enumerate(notes)])


def buzzer_wrong(_):
    d = 0.7
    return _lp(np.sign(np.sin(2 * np.pi * 150 * _t(d))), 1500) * np.minimum(1, (d - _t(d)) / 0.05)


def correct(_):
    return _place(0.8, [(0.02, _tone(1047, 0.5, (1, .3)) * _env(0.5, 0.002, 6)), (0.15, _tone(1568, 0.6, (1, .3)) * _env(0.6, 0.002, 5))])


# festival
def firecrackers(_):
    d = 3.0
    rng = np.random.default_rng(43)
    return _place(d, [(rng.uniform(0, 2.8), (_hp(_noise(0.04, i), 800) * 1.0 + _lp(_noise(0.04, i + 500), 300)) * _env(0.04, 0.0005, 70) * rng.uniform(0.4, 1)) for i in range(110)])


def fireworks(_):
    d = 3.2
    whistle_ = _tone(_glide([(0, 900), (1.0, 2200)], 1.0), 1.0) * 0.3
    pop_ = _lp(_noise(2.0, 3), 600) * np.exp(-_t(2.0) * 3) * 3
    rng = np.random.default_rng(44)
    crackle = _place(2.0, [(rng.uniform(0.2, 1.8), _hp(_noise(0.01, i), 2000) * rng.uniform(0.1, 0.5)) for i in range(60)])
    return _place(d, [(0, whistle_), (1.05, pop_ + crackle)])


def lion_drum(_):
    rng = np.random.default_rng(45)
    hit = lambda f, s: (_tone(_glide([(0, f), (0.12, f * 0.6)], 0.2), 0.2) + _lp(_noise(0.2, s), 900) * 0.3) * _env(0.2, 0.002, 16)
    cym = lambda s: _hp(_noise(0.4, s), 4000) * _env(0.4, 0.001, 8) * 0.5
    pat = [0, .2, .35, .6, .8, .95, 1.2, 1.4, 1.55, 1.8]
    return _place(2.3, [(t0, hit(140 if i % 3 else 110, i)) for i, t0 in enumerate(pat)] + [(t0, cym(i + 50)) for i, t0 in enumerate(pat[::2])])


def cymbal(_):
    d = 2.0
    return _hp(_noise(d, 8), 3500) * _env(d, 0.001, 2.5) + _bp(_noise(d, 9), 6000, 2) * _env(d, 0.001, 3) * 0.5


def crowd_cheer(_):
    d = 2.8
    t = _t(d)
    rng = np.random.default_rng(46)
    voices = sum(_bp(_tone(_glide([(0, f := rng.uniform(250, 700)), (1.4, f * 1.25), (2.8, f)], d), d, (1, .6, .4)), 1200, 0.7) * rng.uniform(0.3, 1) for _ in range(14))
    return (voices + _bp(_noise(d, 3), 1500, 0.5) * 0.8) * np.sin(np.pi * t / d) ** 0.8


def crowd_murmur(_):
    d = 3.0
    t = _t(d)
    v = _bp(_noise(d, 4), 600, 0.7) * (0.6 + 0.4 * np.sin(2 * np.pi * 4.5 * t) * np.sin(2 * np.pi * 1.1 * t))
    return v * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.6)


def gasp(_):
    d = 0.5
    return _bp(_noise(d, 5), 1800, 0.8) * np.minimum(1, _t(d) / 0.06) * np.exp(-_t(d) * 6)


def baby_cry(_):
    d = 1.8
    f = _glide([(0, 420), (0.2, 520), (0.8, 480), (0.9, 300), (1.0, 450), (1.6, 500), (1.8, 380)], d)
    v = _tone(f + 15 * np.sin(2 * np.pi * 8 * _t(d)), d, (1, .8, .6, .5, .3))
    seg = np.ones(int(d * SR)); seg[int(0.85 * SR):int(1.0 * SR)] = 0.1
    return _bp(v, 1500, 0.9) * seg * np.minimum(1, (d - _t(d)) / 0.1)


# more animals
def horse_neigh(_):
    d = 1.5
    f = _glide([(0, 900), (0.3, 1300), (1.0, 700), (1.5, 400)], d)
    v = _tone(f * (1 + 0.04 * np.sin(2 * np.pi * 18 * _t(d))), d, (1, .6, .4, .2)) + _noise(d, 3) * 0.3
    return _bp(v, 1500, 0.8) * _env(d, 0.02, 1.8)


def elephant(_):
    d = 1.6
    f = _glide([(0, 500), (0.3, 750), (1.6, 600)], d)
    v = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + _noise(d, 4) * 0.3
    return _bp(v, 1100, 0.8) * _env(d, 0.05, 1.5)


def roar(_):
    d = 1.8
    t = _t(d)
    v = _lp(_noise(d, 5), 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)) + _tone(_glide([(0, 90), (0.5, 120), (1.8, 70)], d), d, (1, .7, .5)) * 0.6
    return v * np.minimum(1, t / 0.15) * np.exp(-t * 1.2)


def monkey(_):
    rng = np.random.default_rng(47)
    return _place(1.4, [(0.02 + i * 0.13, _bp(_tone(_glide([(0, f := rng.uniform(900, 1500)), (0.1, f * 1.4)], 0.1), 0.1, (1, .6, .3)), 1600, 1) * _env(0.1, 0.003, 20)) for i in range(9)])


def snake_hiss(_):
    d = 1.4
    return _hp(_noise(d, 6), 4500) * np.minimum(1, _t(d) / 0.1) * np.minimum(1, (d - _t(d)) / 0.3)


def goat(_):
    d = 0.9
    f = 500 * (1 + 0.08 * np.sign(np.sin(2 * np.pi * 9 * _t(d))))
    return _bp(_tone(f, d, (1, .7, .5, .3)), 1300, 0.9) * _env(d, 0.02, 2.5)


def chicks(_):
    rng = np.random.default_rng(48)
    return _place(1.6, [(rng.uniform(0, 1.4), _tone(_glide([(0, f := rng.uniform(3000, 4200)), (0.08, f * 0.8)], 0.08), 0.08) * _env(0.08, 0.003, 25) * rng.uniform(0.4, 1)) for _ in range(12)])


def crow(_):
    c = lambda s: _bp(np.sign(np.sin(2 * np.pi * 330 * _t(0.3))) * 0.5 + _noise(0.3, s) * 0.5, 1200, 1) * _env(0.3, 0.01, 7)
    return _place(1.1, [(0.02, c(1)), (0.45, c(2))])


def gecko(_):
    t_ = lambda: _bp(_tone(_glide([(0, 700), (0.15, 500)], 0.18), 0.18, (1, .7, .5)), 900, 1) * _env(0.18, 0.005, 12)
    return _place(2.4, [(0.02 + i * 0.4, t_()) for i in range(5)])


LIB += [
    ("sizzle", sizzle, r"xèo xèo|chiên xèo|rán (mỡ|trứng|cá)|xào nấu|mỡ sôi|xèo một tiếng"),
    ("chop", chop, r"thái (rau|thịt|hành)|băm (thịt|chặt)|chặt thịt|cộp cộp|lách cách dao thớt|tiếng dao thớt"),
    ("kettle", kettle, r"ấm (nước )?(sôi|reo)|ấm reo|nước sôi reo"),
    ("boil", boil, r"nồi (nước )?sôi|sôi sùng sục|sùng sục|sôi lục bục|lục bục"),
    ("pan-clang", pan_clang, r"rơi (cái )?(nồi|chảo|xoong)|nồi niêu (va|loảng)|chảo rơi|xoong rơi"),
    ("pound", pound, r"giã gạo|giã cối|thình thịch giã|cối giã|giã bánh"),
    ("wood-block", wood_block, r"gõ mõ|tiếng mõ|cốc cốc mõ|mõ (vang|kêu)"),
    ("bamboo", bamboo, r"lạch cạch|tre va|ống tre|lốc cốc tre"),
    ("oars", oars, r"chèo thuyền|khua chèo|bơi chèo|chèo đò|mái chèo (khua|ngoáy|quẫy|đập)"),
    ("saw", saw, r"cưa (gỗ|cây|xẻ)|kéo cưa|xoèn xoẹt cưa|tiếng cưa"),
    ("hammer", hammer, r"đóng đinh|búa gõ|nện búa|đập búa|tiếng búa|cạch cạch búa|rèn sắt|lò rèn"),
    ("axe", axe, r"chặt cây|bổ củi|chẻ củi|vung rìu|nhát rìu|đốn cây"),
    ("tree-fall", tree_fall, r"cây đổ|đổ rạp|cây ngã|cây gãy"),
    ("dig", dig, r"đào đất|đào hố|xúc đất|cuốc đất|đào bới"),
    ("sweep", sweep, r"quét (sân|nhà|lá)|tiếng chổi|chổi quét"),
    ("scissors", scissors, r"cắt kéo|kéo cắt|xoẹt xoẹt kéo|cắt tóc"),
    ("key-lock", key_lock, r"tra chìa|mở khóa|khóa cửa|vặn khóa|lách cách khóa|tiếng khóa"),
    ("chair-scrape", chair_scrape, r"kéo ghế|xô ghế|đẩy ghế|ghế (kêu|cọ)"),
    ("stairs", stairs, r"lên cầu thang|xuống cầu thang|bậc thang (kêu|cót két)|thình thịch cầu thang"),
    ("gulp", gulp, r"nuốt ực|ực một cái|nuốt nước bọt|uống ừng ực|ừng ực"),
    ("slurp", slurp, r"húp (sùm sụp|xì xụp|sồn sột|một hơi)|xì xụp|sùm sụp|sồn sột"),
    ("kiss", kiss, r"thơm (má|một cái|chụt)|hôn (chụt|má)|chụt"),
    ("bubbles", bubbles, r"sủi bọt|bong bóng nước|ùng ục bọt|lục bục bọt|bọt nổi"),
    ("ice-crack", ice_crack, r"băng (nứt|vỡ)|nứt toác|răng rắc"),
    ("hail", hail, r"mưa đá|lộp bộp mái tôn"),
    ("train", train, r"tàu hỏa|xình xịch|tàu chạy|đoàn tàu|tiếng tàu"),
    ("train-whistle", train_whistle, r"còi tàu|tàu (hú|kéo còi)|hú còi"),
    ("siren", siren, r"còi (hú|xe cứu thương|cảnh sát|cứu hỏa)|xe cứu thương|xe cứu hỏa|i o i o|hú inh ỏi"),
    ("plane", plane, r"máy bay (bay|gầm|qua)|tiếng máy bay|phản lực"),
    ("helicopter", helicopter, r"trực thăng|phành phạch"),
    ("alarm-clock", alarm_clock, r"đồng hồ báo thức|chuông báo thức|báo thức reo|reng reng reng"),
    ("radio-static", radio_static, r"rè rè|đài rè|sóng (đài|radio) rè|vô tuyến rè|tivi rè|nhiễu sóng"),
    ("school-bell", school_bell, r"trống trường|chuông (vào|ra) lớp|chuông (tan|ra) chơi"),
    ("beep", beep, r"bíp|tít tít|tít một tiếng|kêu bíp"),
    ("laser", laser, r"(tia laser|tia la-de|tia sáng)[^.!?]{0,15}(bắn|phóng|quét|lóe|xẹt)|súng laser|bắn laser"),
    ("ufo-hum", ufo_hum, r"(đĩa bay|phi thuyền|tàu vũ trụ|vật thể lạ|tàu ngoài hành tinh)[^.!?]{0,20}(hạ xuống|đáp xuống|lơ lửng|kêu|ù ù|vù vù|rít)|kêu u u"),
    ("teleport", teleport, r"dịch chuyển|biến đi trong chớp mắt|xuyên không|hút lên|cổng không gian"),
    ("robot", robot, r"rô-bốt (kêu|nói)|robot (kêu|nói)|tít tít rè|tiếng máy móc"),
    ("power-up", power_up, r"sức mạnh (tăng|bùng nổ)|mạnh lên gấp|lên cấp|biến thân"),
    ("buzzer-wrong", buzzer_wrong, r"trả lời sai|bấm chuông sai|tò te tò te"),
    ("correct", correct, r"trả lời đúng|trúng thưởng|trúng giải"),
    ("firecrackers", firecrackers, r"đốt pháo|pháo nổ|tiếng pháo|pháo (đì đùng|tép|giao thừa)"),
    ("fireworks", fireworks, r"pháo hoa|bắn pháo hoa"),
    ("lion-drum", lion_drum, r"múa lân|trống lân|múa sư tử|tùng tùng cắc"),
    ("cymbal", cymbal, r"chũm chọe|não bạt|xèng xèng"),
    ("crowd-cheer", crowd_cheer, r"reo hò|hò reo|reo lên|hô vang|cổ vũ|hú hét|ồ lên"),
    ("crowd-murmur", crowd_murmur, r"xì xào|bàn tán|nhao nhao|xôn xao|rì rầm"),
    ("gasp", gasp, r"há hốc|thở hắt|giật thót|hốt hoảng kêu|hít một hơi (giật mình|kinh hãi)"),
    ("baby-cry", baby_cry, r"(em bé|đứa bé|trẻ con|đứa trẻ|thằng bé|con bé) (khóc|oa oa)|oa oa|khóc ré|khóc thét|tiếng khóc trẻ"),
    ("horse-neigh", horse_neigh, r"ngựa hí|hí vang|tiếng ngựa hí|hí lên"),
    ("elephant", elephant, r"voi rống|voi gầm|tiếng voi|rống lên"),
    ("roar", roar, r"hổ gầm|cọp gầm|sư tử gầm|gầm (lên|gừ)|gầm rú|gừ gừ|tiếng gầm"),
    ("monkey", monkey, r"khỉ kêu|chí chóe|khọt khẹt|tiếng khỉ"),
    ("snake-hiss", snake_hiss, r"rắn (rít|phì|khè)|phì phì|khè khè|xì một tiếng"),
    ("goat", goat, r"dê kêu|be be|tiếng dê|cừu kêu"),
    ("chicks", chicks, r"gà con|chiêm chiếp|chíp chíp"),
    ("crow", crow, r"quạ kêu|tiếng quạ|quạ quạ"),
    ("gecko", gecko, r"tắc kè|thạch sùng|chặc lưỡi"),
]
RULES = [(re.compile(W.format(rx), re.I), key) for key, _, rx in LIB]
BUILDERS = {key: fn for key, fn, _ in LIB}


# ── batch 3 (2026-12-15): sounds a scene asks for by name (`~ …` lines in a plain script): grains, arcade, chalk… ──
def rice_pour(_):
    """gạo đổ ào ào: thousands of grains — dense high crackle under a soft hiss, swelling then thinning"""
    d = 1.8
    rng = np.random.default_rng(51)
    grains = np.zeros(int(d * SR))
    for _ in range(2600):
        i = int(rng.uniform(0, d - 0.01) * SR)
        g = _noise(0.004, int(rng.integers(1 << 30))) * np.exp(-np.arange(int(0.004 * SR)) / 25)
        grains[i:i + g.size] += g[: grains.size - i] * rng.uniform(0.2, 1)
    hiss = _bp(_noise(d, 52), 3500, 0.8) * 0.35
    shape = np.minimum(1, _t(d) / 0.15) * np.minimum(1, (d - _t(d)) / 0.6)
    return (_hp(grains, 1500) + hiss) * shape


def arcade(_):
    """máy điện tử thùng: 8-bit blips, a laser shot and a little tune"""
    sq = lambda f, d: np.sign(np.sin(2 * np.pi * np.cumsum(np.full(int(d * SR), f) if np.isscalar(f) else f) / SR)) * 0.5
    shot = lambda: sq(_glide([(0, 1800), (0.12, 300)], 0.12), 0.12) * _env(0.12, 0.001, 18)
    notes = [(0.30, 660), (0.40, 880), (0.50, 990), (0.60, 1320)]
    return _lp(_place(1.3, [(0.0, shot()), (0.15, shot())] + [(t0, sq(f, 0.09) * _env(0.09, 0.002, 12)) for t0, f in notes]
                      + [(0.85, shot()), (1.0, sq(_glide([(0, 200), (0.25, 1200)], 0.25), 0.25) * 0.6)]), 6000)


def chalk(_):
    """phấn viết bảng: short scratchy strokes with a squeak"""
    rng = np.random.default_rng(53)
    parts = []
    for k, t0 in enumerate([0.0, 0.22, 0.42, 0.7, 0.95]):
        d = rng.uniform(0.12, 0.2)
        s = _bp(_noise(d, 60 + k), rng.uniform(2500, 4000), 3) * np.sin(np.pi * _t(d) / d)
        if k == 3:
            s = s + _tone(_glide([(0, 2600), (d, 3100)], d), d) * 0.25 * np.sin(np.pi * _t(d) / d)
        parts.append((t0, s))
    return _place(1.25, parts)


def whip(_):
    """roi mây vụt: a fast swish through the air, ending in a crack"""
    d = 0.35
    sw = _bp(_noise(d, 61), _glide([(0, 700), (0.3, 3000)], d).mean(), 1.0) * (_t(d) / d) ** 2
    crack = _hp(_noise(0.03, 62), 2000) * _env(0.03, 0.0005, 120)
    return _place(0.45, [(0.0, sw), (0.3, crack * 1.6)])


def roll(_):
    """quả lăn trên sàn gỗ / qua dãy bàn: a low rumble with little bumps, slowing down"""
    d = 1.8
    rng = np.random.default_rng(63)
    body = _lp(_noise(d, 64), 260) * (0.6 + 0.4 * np.sin(2 * np.pi * _glide([(0, 9), (d, 3)], d).cumsum() / SR))
    bumps = _place(d, [(t0, _lp(_noise(0.05, 70 + i), 400) * _env(0.05, 0.001, 50)) for i, t0 in
                       enumerate(sorted(rng.uniform(0, d - 0.1, 7)))])
    return (body + bumps * 1.5) * np.minimum(1, (d - _t(d)) / 0.5)


def rustle(_):
    """rơm / bao tải sột soạt"""
    d = 1.2
    rng = np.random.default_rng(65)
    return _place(d, [(rng.uniform(0, d - 0.1), _bp(_noise(0.08, 80 + i), rng.uniform(1500, 4500), 1.5) * _env(0.08, 0.003, 30))
                      for i in range(40)])


def sack_pat(_):
    """vỗ lên bao gạo: two dull, muffled thumps"""
    thump = lambda s: (_lp(_noise(0.12, s), 220) + _lp(_hp(_noise(0.12, s + 1), 800), 2500) * 0.3) * _env(0.12, 0.002, 30)
    return _place(0.6, [(0.02, thump(90)), (0.32, thump(92))])


def rope_tie(_):
    """buộc miệng bao: a rope pulled tight — a creak and a squeeze"""
    d = 0.7
    return _bp(_noise(d, 95), _glide([(0, 500), (d, 900)], d).mean(), 4) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * _t(d)))) * np.minimum(1, (d - _t(d)) / 0.1)


def cork(_):
    """bật ra như nút chai: the hollow POP of a cork"""
    d = 0.25
    return (_tone(_glide([(0, 420), (0.04, 900), (0.25, 600)], d), d) * _env(d, 0.001, 22) + _hp(_noise(d, 96), 1500) * _env(d, 0.0005, 70) * 0.6)


LIB += [
    ("rice-pour", rice_pour, r"gạo (đổ|chảy)( ào)?( ra)?|đổ gạo|dốc (bao )?gạo|ào ào gạo|gạo rơi"),
    ("arcade", arcade, r"máy điện tử|điện tử thùng|chơi điện tử|tít tít điện tử"),
    ("chalk", chalk, r"phấn viết|viết phấn|viết (lên )?bảng|bảng phấn|tiếng phấn"),
    ("whip", whip, r"roi (vụt|quất|mây vụt)|vụt roi|quất roi|vun vút roi"),
    ("roll", roll, r"lăn (lông lốc|qua|lên|xuống|đi)|lăn lóc|quả (bưởi )?lăn"),
    ("rustle", rustle, r"sột soạt rơm|nhồi rơm|rơm sột soạt|bao tải sột soạt"),
    ("sack-pat", sack_pat, r"vỗ (hai cái )?(lên|vào) bao|vỗ bao"),
    ("rope-tie", rope_tie, r"buộc (miệng|chặt)|thắt dây|buộc dây"),
    ("cork", cork, r"nút chai|bật ra như"),
]
RULES = [(re.compile(W.format(rx), re.I), key) for key, _, rx in LIB]
BUILDERS = {key: fn for key, fn, _ in LIB}


# ── batch 4 (2026-12-16): the comedy sounds YouTubers use on a punchline, synthesized here (no meme clips: those are
# someone's recording, a Content ID risk). Used where a script asks for them with `~ vine boom @…` — never automatically ──
def _reverb(x: np.ndarray, size: float = 0.9, mix: float = 0.35) -> np.ndarray:
    ir_n = int(size * SR)
    ir = _noise(size, 400) * np.exp(-np.arange(ir_n) / (0.22 * SR))
    from scipy.signal import fftconvolve
    dry = np.concatenate([x, np.zeros(ir_n)])
    wet = fftconvolve(x, ir)[: dry.size]
    wet = np.pad(wet, (0, dry.size - wet.size))
    return dry * (1 - mix) + wet / (np.abs(wet).max() or 1) * np.abs(x).max() * mix


def vine_boom(_):
    """the 'vine boom': a deep pitched-down bass hit with a long dark tail"""
    d = 1.6
    body = _tone(_glide([(0, 95), (0.08, 62), (d, 48)], d), d, (1, .5, .25)) * _env(d, 0.004, 2.6)
    click = _lp(_noise(0.03, 401), 1200) * _env(0.03, 0.0005, 90)
    return _lp(_reverb(_place(d, [(0, body), (0, click * 0.8)]), 1.0, 0.3), 900)


def record_scratch(_):
    """a DJ record scratch: noisy back-and-forth pitch sweeps, then dead stop"""
    parts = []
    for i, (t0, f0, f1, dd) in enumerate([(0, 300, 1400, 0.12), (0.12, 1400, 250, 0.16), (0.3, 250, 900, 0.1)]):
        sw = _glide([(0, f0), (dd, f1)], dd)
        parts.append((t0, _bp(_noise(dd, 410 + i), float(np.mean(sw)), 1.5) * 0.8 + _tone(sw, dd, (1, .4)) * 0.25))
    return _place(0.45, parts)


def dun_dun(_):
    """'dun dun DUNNN': three low brass-like stabs, the last one long"""
    stab = lambda f, dd: _lp(np.sign(np.sin(2 * np.pi * f * _t(dd))) * 0.5 + _tone(f, dd, (1, .6, .4, .3)), 1400) * _env(dd, 0.01, 2 if dd > 1 else 6)
    return _reverb(_place(2.2, [(0, stab(147, 0.28)), (0.32, stab(139, 0.28)), (0.68, stab(131, 1.5))]), 0.8, 0.25)


def rimshot(_):
    """'ba dum tss': two tom hits and a cymbal"""
    tom = lambda f, s: _place(0.25, [(0, _tone(_glide([(0, f * 1.6), (0.15, f)], 0.25), 0.25) * _env(0.25, 0.002, 14)),
                                     (0, _lp(_noise(0.04, s), 2000) * _env(0.04, 0.001, 60) * 0.4)])
    cym = _hp(_noise(0.9, 420), 5000) * _env(0.9, 0.002, 4.5)
    kick = _lp(_noise(0.05, 423), 300) * _env(0.05, 0.001, 50) * 0.5
    return _place(1.3, [(0, tom(180, 421)), (0.18, tom(120, 422)), (0.38, cym * 0.9), (0.38, kick)])


def airhorn(_):
    """the MLG airhorn: three blasts of a buzzy chord"""
    blast = lambda dd: _lp(sum(np.sign(np.sin(2 * np.pi * f * _t(dd) + k)) for k, f in enumerate((440, 554, 660))) / 3, 3500) * np.minimum(1, _t(dd) / 0.02) * np.minimum(1, (dd - _t(dd)) / 0.05)
    return _place(1.6, [(0, blast(0.18)), (0.22, blast(0.18)), (0.46, blast(0.9))])


def bonk(_):
    """cartoon 'bonk' on a head: a hollow wooden knock with a little ring"""
    d = 0.5
    return _place(d, [(0, _tone(_glide([(0, 900), (0.05, 520), (d, 500)], d), d, (1, .3, .2)) * _env(d, 0.001, 12)),
                      (0, _bp(_noise(0.05, 430), 1500, 2) * _env(0.05, 0.0005, 80))])


def zip_run(_):
    """cartoon 'zip' of someone shooting out of frame"""
    d = 0.45
    return _tone(_glide([(0, 600), (d, 2600)], d), d, (1, .3)) * np.sin(np.pi * _t(d) / d) * 0.6 + _bp(_noise(d, 431), 3000, 1) * np.sin(np.pi * _t(d) / d) * 0.5


def angel_choir(_):
    """the heavenly 'aaah' (when something is too perfect): a bright soft chord, swelling"""
    d = 2.0
    vib = 0.006 * np.sin(2 * np.pi * 5 * _t(d))
    ch = sum(_tone(f * (1 + vib), d, (1, .5, .3, .15)) for f in (523, 659, 784, 1047)) / 4
    return _reverb(ch * np.minimum(1, _t(d) / 0.5) * np.minimum(1, (d - _t(d)) / 0.6), 1.2, 0.4)


def ka_ching(_):
    """cash register 'ka-ching'"""
    ka = _bp(_noise(0.06, 440), 2500, 3) * _env(0.06, 0.001, 50)
    ching = sum(_tone(f, 1.0) * a for f, a in ((2637, 1), (3520, .6), (5274, .3))) * _env(1.0, 0.001, 4)
    return _place(1.2, [(0, ka), (0.09, ching * 0.7)])


def drumroll(_):
    """snare drum roll building up, ending in a crash"""
    d = 1.8
    hits = [(i * 0.045, _hp(_noise(0.05, 450 + i), 1200) * _env(0.05, 0.001, 45) * (0.3 + 0.7 * i * 0.045 / 1.4)) for i in range(31)]
    return _place(d, hits + [(1.42, _hp(_noise(0.38, 499), 3000) * _env(0.38, 0.002, 6) * 1.2)])


def dramatic_hit(_):
    """a cinematic 'BRAAM' / suspense hit: low brass swell with a boom"""
    d = 1.8
    br = _lp(sum(np.sign(np.sin(2 * np.pi * f * _t(d))) for f in (55, 82.5, 110)) / 3, 700) * _env(d, 0.02, 1.8)
    return _reverb(br + vine_boom(None)[: int(d * SR)] * 0.5, 1.0, 0.3)


def fail_horn(_):
    """'wah wah wah waaah' (the price-is-wrong trombone), slower and sadder than sad-trombone"""
    notes = [(0, 233, 0.35), (0.4, 220, 0.35), (0.8, 208, 0.35), (1.2, 196, 1.0)]
    parts = [(t0, _lp(_tone(f * (1 + 0.012 * np.sin(2 * np.pi * 6 * _t(dd))), dd, (1, .7, .5, .3, .2)), 1500) * _env(dd, 0.03, 3 if dd > .5 else 5)) for t0, f, dd in notes]
    return _place(2.3, parts)


def glint(_):
    """the 'ting!' sparkle of a smug grin / a brilliant idea"""
    d = 0.6
    return sum(_tone(f, d) * a for f, a in ((3136, 1), (4186, .6), (6272, .3))) * _env(d, 0.001, 9)


LIB += [
    ("vine-boom", vine_boom, r"vine boom|boom trầm|bùm trầm"),
    ("record-scratch", record_scratch, r"đĩa rít|đĩa xước|khựng lại|record scratch"),
    ("dun-dun", dun_dun, r"dun dun|tèn tèn ten|nhạc kịch tính"),
    ("rimshot", rimshot, r"ba dum tss|bùm chát|trống chốt"),
    ("airhorn", airhorn, r"còi hơi|airhorn|kèn hơi"),
    ("bonk", bonk, r"cốp vào đầu|cốc đầu|bonk|gõ đầu"),
    ("zip", zip_run, r"vọt mất|chạy vèo|biến mất (dạng|tăm)"),
    ("angel-choir", angel_choir, r"thiên thần hát|hào quang|ánh sáng thiêng|ông trời (đang )?sắp xếp"),
    ("ka-ching", ka_ching, r"ka ching|tiền vào|kiếm được tiền|trả tiền"),
    ("drumroll", drumroll, r"trống dồn|hồi trống|drumroll"),
    ("dramatic-hit", dramatic_hit, r"braam|cú sốc|choáng váng"),
    ("fail-horn", fail_horn, r"wah wah|thất bại toàn tập|hỏng (hết|cả) rồi"),
    ("glint", glint, r"lóe sáng ý|cười đắc ý|ting ting"),
]
RULES = [(re.compile(W.format(rx), re.I), key) for key, _, rx in LIB]
BUILDERS = {key: fn for key, fn, _ in LIB}


def build(key: str, path: Path) -> None:
    _write(path, np.asarray(BUILDERS[key](None), dtype=float))
