"""Audio helpers shared by the voice step (stdlib + ffmpeg only)."""

from __future__ import annotations

import shutil
import subprocess
import wave
from pathlib import Path

SR = 48_000
WIDTH = 2  # s16
CH = 1


class AudioError(RuntimeError):
    pass


def ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        raise AudioError("ffmpeg not found (brew install ffmpeg)")
    return exe


_TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"


def normalise(src: Path, dst: Path, speed: float = 1.0) -> None:
    """Any input → 48 kHz mono s16 WAV, leading/trailing silence trimmed (pauses are ours to control).

    speed != 1 time-stretches without changing pitch (ffmpeg atempo; clean for 0.8–1.2)."""
    if not 0.5 <= speed <= 2.0:
        raise AudioError(f"speed {speed} out of range 0.5–2.0")
    tempo = f",atempo={speed:.3f}" if abs(speed - 1.0) > 1e-3 else ""
    r = subprocess.run(
        [ffmpeg(), "-y", "-v", "error", "-i", str(src), "-af", f"{_TRIM},areverse,{_TRIM},areverse{tempo}",
         "-ac", str(CH), "-ar", str(SR), "-sample_fmt", "s16", str(dst)],
        capture_output=True, text=True,
    )  # fmt: skip
    if r.returncode != 0:
        raise AudioError(f"ffmpeg failed on {src.name}: {r.stderr.strip()}")
    if samples(dst) < SR // 10:
        raise AudioError(f"{src.name}: (almost) silent after trimming — TTS likely failed")


def samples(path: Path) -> int:
    with wave.open(str(path), "rb") as w:
        return w.getnframes()


def seconds(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        return w.getnframes() / w.getframerate()


def read_pcm(path: Path) -> bytes:
    with wave.open(str(path), "rb") as w:
        if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (CH, WIDTH, SR):
            raise AudioError(f"{path.name}: expected {SR} Hz mono s16")
        return w.readframes(w.getnframes())


def silence(sec: float) -> bytes:
    return b"\x00" * (WIDTH * CH * int(round(sec * SR)))


def write_pcm(path: Path, pcm: bytes) -> None:
    tmp = path.with_suffix(".tmp.wav")
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(CH)
        w.setsampwidth(WIDTH)
        w.setframerate(SR)
        w.writeframes(pcm)
    tmp.replace(path)


def loudnorm(src: Path, dst: Path, lufs: float = -15.0) -> None:
    """Platform-friendly loudness (TikTok/YouTube normalise near -14 LUFS). Keeps exact length."""
    n = samples(src)
    tmp = dst.with_suffix(".ln.wav")
    r = subprocess.run(
        [ffmpeg(), "-y", "-v", "error", "-i", str(src),
         "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11", "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", str(tmp)],
        capture_output=True, text=True,
    )  # fmt: skip
    if r.returncode != 0:
        raise AudioError(f"loudnorm failed: {r.stderr.strip()}")
    pcm = read_pcm(tmp)
    want = n * WIDTH
    pcm = pcm[:want] + b"\x00" * max(0, want - len(pcm))  # keep timeline sample-exact
    write_pcm(dst, pcm)
    tmp.unlink(missing_ok=True)


def media_seconds(path: Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True,
    )  # fmt: skip
    try:
        return float(r.stdout.strip())
    except ValueError as e:
        raise AudioError(f"cannot read duration of {path.name}: {r.stderr.strip()}") from e


def build_music_bed(src: Path, seconds: float, dst: Path, crossfade: float = 3.0) -> Path:
    """Loop `src` to exactly `seconds`, joining repeats with a crossfade so the loop point is inaudible.
    Cached: rebuilt only when the source track or the video length changes."""
    import hashlib
    import math

    st = src.stat()
    key = hashlib.sha1(f"{src.resolve()}|{st.st_size}|{st.st_mtime}|{seconds:.2f}|{crossfade}".encode()).hexdigest()
    stamp = dst.with_suffix(".key")
    if dst.exists() and stamp.exists() and stamp.read_text() == key:
        return dst
    length = media_seconds(src)
    xf = min(crossfade, max(0.3, length / 4))
    copies = 1 if length >= seconds else math.ceil((seconds - xf) / (length - xf))
    if copies > 200:
        raise AudioError(f"{src.name} is too short ({length:.1f}s) to loop for {seconds:.0f}s")
    args = [ffmpeg(), "-y", "-v", "error"]
    for _ in range(copies):
        args += ["-i", str(src)]
    if copies == 1:
        graph = "[0:a]anull[m]"
    else:
        steps, prev = [], "[0:a]"
        for i in range(1, copies):
            out = "[m]" if i == copies - 1 else f"[x{i}]"
            steps.append(f"{prev}[{i}:a]acrossfade=d={xf:.2f}:c1=tri:c2=tri{out}")
            prev = out
        graph = ";".join(steps)
    graph += f";[m]atrim=0:{seconds:.3f},asetpts=N/SR/TB,afade=t=in:d=1.5[out]"
    tmp = dst.with_suffix(".part.mp3")
    r = subprocess.run(args + ["-filter_complex", graph, "-map", "[out]", "-ac", "2", "-ar", "44100", "-b:a", "192k", str(tmp)],
                       capture_output=True, text=True)  # fmt: skip
    if r.returncode != 0:
        tmp.unlink(missing_ok=True)
        raise AudioError(f"music bed failed: {r.stderr.strip()[-300:]}")
    tmp.replace(dst)
    stamp.write_text(key)
    return dst
