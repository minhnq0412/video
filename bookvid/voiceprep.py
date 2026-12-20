"""Clean a voice clip before VieNeu clones it: trim the silences, match its tone to a reference voice, denoise, set the level.

    .venv/bin/python -m bookvid.voiceprep "voices/Bản ghi mới 12.wav" voices/giong-cua-toi-clean.wav

The tone is matched automatically: the clip's energy in four bands (boom, clarity, "s", hiss) is measured and pulled
towards the Hải Đăng reference clip (the narrator the user chose by ear), so every new home recording gets its own
correction. Gentle EQ only, each band moved at most 12 dB — no compression, no tempo / pitch change (those sounded
processed). VieNeu copies the clip's tone, so a cleaner clip gives a clearer clone.
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from .audio import ffmpeg

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "voices" / "haidang-ke-chuyen.wav"
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.1"
# band (Hz) → the EQ that moves it: peaking filters in the middle, a shelf for the top
BANDS = [((80, 250), "equalizer=f=170:t=q:w=0.9:g={g}"), ((2000, 5000), "equalizer=f=3200:t=q:w=1.0:g={g}"),
         ((5000, 8000), "equalizer=f=6500:t=q:w=1.0:g={g}"), ((8000, 20000), "highshelf=f=9000:g={g}")]
MAX_CUT, MAX_BOOST = 12.0, 5.0


def band_levels(path: Path) -> list[float]:
    """Share of the energy (dB) in each band, relative to 80 Hz–20 kHz."""
    import librosa
    import numpy as np

    y, sr = librosa.load(str(path), sr=None, mono=True)
    p = (np.abs(librosa.stft(y, n_fft=4096)) ** 2).mean(axis=1)
    f = librosa.fft_frequencies(sr=sr, n_fft=4096)
    total = p[(f >= 80) & (f < 20000)].sum()
    return [float(10 * np.log10(p[(f >= a) & (f < b)].sum() / total)) for (a, b), _ in BANDS]


def noise_db(path: Path) -> float:
    """Level of the quietest 10 % of 50 ms windows ≈ the room noise between words."""
    import librosa
    import numpy as np

    y, sr = librosa.load(str(path), sr=None, mono=True)
    rms = librosa.feature.rms(y=y, frame_length=int(0.05 * sr), hop_length=int(0.025 * sr))[0]
    return float(20 * np.log10(np.percentile(rms, 10) + 1e-9))


def chain_for(src: Path) -> tuple[str, list[float], float]:
    mine, ref = band_levels(src), band_levels(TARGET)
    gains = [max(-MAX_CUT, min(MAX_BOOST, r - m)) for m, r in zip(mine, ref)]
    eq = [tpl.format(g=round(g, 1)) for (_, tpl), g in zip(BANDS, gains) if abs(g) >= 1.0]
    nz = noise_db(src)
    nr = 6 if nz < -64 else 10 if nz < -54 else 14  # stronger only for a noisier room
    parts = [TRIM, "areverse", TRIM, "areverse", "highpass=f=75:poles=2", *eq, f"afftdn=nf=-70:nr={nr}", "loudnorm=I=-19:TP=-2:LRA=7"]
    return ",".join(parts), gains, nz


def clean(src: Path, dst: Path) -> str:
    chain, gains, nz = chain_for(src)
    r = subprocess.run([ffmpeg(), "-y", "-v", "error", "-i", str(src), "-af", chain, "-ar", "48000", "-ac", "1",
                        "-sample_fmt", "s16", str(dst)], capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"ffmpeg: {r.stderr.strip()[:300]}")
    names = ["ù (80–250 Hz)", "rõ (2–5 kHz)", "xì (5–8 kHz)", "rít (8 kHz+)"]
    return f"nhiễu nền {nz:.0f} dB · chỉnh " + ", ".join(f"{n} {g:+.1f} dB" for n, g in zip(names, gains))


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    print(clean(Path(sys.argv[1]), Path(sys.argv[2])))
    print("→", sys.argv[2])
