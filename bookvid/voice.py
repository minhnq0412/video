"""Voice step: script.json → per-beat clips (VieNeu, cached) → voice.wav + timeline.json.

Runs in .venv (VieNeu). Beat boundaries come from sample offsets of the concatenation, so
illustrations switch exactly when a beat's speech starts — no estimation involved.
"""

from __future__ import annotations

import hashlib
import json
import logging
import time
from pathlib import Path

from . import audio
from .schema import Script

log = logging.getLogger(__name__)


class VoiceError(RuntimeError):
    pass


class VieneuVoice:
    def __init__(self, ref_audio: str, preset: str, temperature: float):
        self.ref_audio = ref_audio.strip()
        self.preset = preset
        self.temperature = temperature
        if self.ref_audio and not Path(self.ref_audio).exists():
            raise VoiceError(f"voice clip not found: {self.ref_audio}")

    @property
    def identity(self) -> str:
        if self.ref_audio:
            digest = hashlib.sha1(Path(self.ref_audio).read_bytes()).hexdigest()[:12]
            return f"clone:{digest}"
        return f"preset:{self.preset}"

    _shared = None  # one model per process, shared by every voice/preset

    def _load(self):
        if VieneuVoice._shared is None:
            try:
                from vieneu import Vieneu
            except ImportError as e:
                raise VoiceError("vieneu not installed in this venv (.venv/bin/pip install vieneu)") from e
            t = time.monotonic()
            VieneuVoice._shared = Vieneu()
            log.info("VieNeu loaded in %.0fs", time.monotonic() - t)
        return VieneuVoice._shared

    def synth(self, text: str, out: Path) -> None:
        tts = self._load()
        kwargs = {"temperature": self.temperature}
        if self.ref_audio:
            kwargs["ref_audio"] = self.ref_audio
        else:
            kwargs["voice"] = self.preset
        try:
            wav = tts.infer(text, **kwargs)
            tts.save(wav, str(out))
        except Exception as e:  # VieNeu raises assorted runtime errors
            raise VoiceError(f"VieNeu failed on {text[:50]!r}: {type(e).__name__}: {e}") from e


class KokoroVoice:
    """English (and other Kokoro languages) through bookvid/workers/tts_kokoro.py in .venv-tts-en — one worker process per run."""

    _proc = None
    VENV = Path(__file__).resolve().parent.parent / ".venv-tts-en" / "bin" / "python"

    def __init__(self, preset: str, lang: str = "a", temperature: float = 0.0):
        self.preset, self.lang, self.temperature = preset, lang, temperature
        self.ref_audio = ""

    @property
    def identity(self) -> str:
        return f"kokoro:{self.lang}:{self.preset}"

    def _worker(self):
        import subprocess

        if KokoroVoice._proc is None or KokoroVoice._proc.poll() is not None:
            if not self.VENV.exists():
                raise VoiceError(".venv-tts-en chưa có: python3.11 -m venv .venv-tts-en && .venv-tts-en/bin/pip install mlx-audio 'misaki[en]' soundfile")
            KokoroVoice._proc = subprocess.Popen([str(self.VENV), "-m", "bookvid.workers.tts_kokoro"], cwd=self.VENV.parent.parent.parent,
                                                 stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
            if KokoroVoice._proc.stdout.readline().strip() != "ready":
                raise VoiceError("Kokoro worker không khởi động được")
        return KokoroVoice._proc

    def synth(self, text: str, out: Path) -> None:
        p = self._worker()
        p.stdin.write(json.dumps({"text": text, "voice": self.preset, "lang": self.lang, "out": str(out)}) + "\n")
        p.stdin.flush()
        ans = p.stdout.readline().strip()
        if ans != "ok":
            raise VoiceError(f"Kokoro failed on {text[:50]!r}: {ans}")


class VoicevoxVoice:
    """Japanese through a local VOICEVOX engine (HTTP, default http://127.0.0.1:50021), started on demand.
    preset = speaker style id (int) or "Character:Style" (e.g. "青山龍星:ノーマル"). Most characters allow commercial use
    with a credit line ("VOICEVOX:<name>") in the video description: check each character's terms."""

    URL = "http://127.0.0.1:50021"
    _proc = None

    def __init__(self, preset: str, engine_dir: str = "", temperature: float = 0.0, speed: float = 1.0):
        self.preset, self.engine_dir, self.temperature, self.speed = str(preset), engine_dir, temperature, speed
        self.ref_audio = ""
        self._id: int | None = None

    @property
    def identity(self) -> str:
        return f"voicevox:{self.preset}:{self.speed}"

    def _get(self, path: str, data: bytes | None = None, json_body: dict | None = None):
        import urllib.request

        body = json.dumps(json_body).encode() if json_body is not None else data
        req = urllib.request.Request(self.URL + path, data=body if body is not None else (b"" if data is not None else None),
                                     headers={"Content-Type": "application/json"} if json_body is not None else {}, method="POST" if body is not None or data is not None else "GET")
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()

    def _ensure(self) -> int:
        import subprocess
        import urllib.error

        try:
            self._get("/version")
        except (urllib.error.URLError, ConnectionError):
            run = Path(self.engine_dir or Path.home() / "voicevox" / "engine") / "run"
            if not run.exists():
                raise VoiceError(f"VOICEVOX engine chưa có ở {run.parent} (tải bản macos-arm64 .vvpp, giải nén)") from None
            VoicevoxVoice._proc = subprocess.Popen([str(run)], cwd=run.parent, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            for _ in range(120):
                time.sleep(1)
                try:
                    self._get("/version")
                    break
                except (urllib.error.URLError, ConnectionError):
                    continue
            else:
                raise VoiceError("VOICEVOX engine không khởi động được") from None
        if self._id is None:
            if self.preset.isdigit():
                self._id = int(self.preset)
            else:
                name, _, style = self.preset.partition(":")
                for sp in json.loads(self._get("/speakers")):
                    if sp["name"] == name:
                        self._id = next((st["id"] for st in sp["styles"] if not style or st["name"] == style), None)
                if self._id is None:
                    raise VoiceError(f"VOICEVOX không có giọng {self.preset!r}")
        return self._id

    def synth(self, text: str, out: Path) -> None:
        import urllib.parse

        sid = self._ensure()
        try:
            q = json.loads(self._get(f"/audio_query?speaker={sid}&text={urllib.parse.quote(text)}", data=b""))
            q["speedScale"] = self.speed
            out.write_bytes(self._get(f"/synthesis?speaker={sid}", json_body=q))
        except Exception as e:
            raise VoiceError(f"VOICEVOX failed on {text[:30]!r}: {type(e).__name__}: {e}") from e


def make_voice(vcfg: dict):
    """The TTS engine named in [voice] engine: "vieneu" (default, Vietnamese) or "kokoro" (English, Japanese…)."""
    engine = str(vcfg.get("engine") or "vieneu").lower()
    temperature = float(vcfg.get("temperature", 0.7))
    if engine == "kokoro":
        return KokoroVoice(vcfg["preset"], str(vcfg.get("lang_code") or "a"), temperature)
    if engine == "voicevox":
        return VoicevoxVoice(vcfg["preset"], str(vcfg.get("engine_dir") or ""), temperature, float(vcfg.get("engine_speed", 1.0)))
    if engine != "vieneu":
        raise VoiceError(f"[voice] engine '{engine}' chưa hỗ trợ (vieneu, kokoro, voicevox)")
    return VieneuVoice(vcfg.get("ref_audio", ""), vcfg["preset"], temperature)


def clip_path(book_dir: Path, cfg: dict, text: str) -> Path:
    """Where the clip for `text` with the current voice settings lives (exists ⇔ already spoken).
    Shared with the web UI so it can tell which edited lines still need re-voicing."""
    vcfg = cfg["voice"]
    voice = make_voice(vcfg)
    speed = float(vcfg.get("speed", 1.0))
    key = hashlib.sha1(f"{voice.identity}|{voice.temperature}|{speed}|{text}".encode()).hexdigest()[:16]
    return book_dir / "cache" / "tts" / f"{key}.wav"


def build_voice(script: Script, book_dir: Path, cfg: dict) -> dict:
    vcfg, pace = cfg["voice"], cfg["pacing"]
    voice = make_voice(vcfg)
    speed = float(vcfg.get("speed", 1.0))

    cache = book_dir / "cache" / "tts"
    cache.mkdir(parents=True, exist_ok=True)
    pub_audio = book_dir / "public" / "audio"
    pub_audio.mkdir(parents=True, exist_ok=True)

    # 1) Synthesize (cache hit = same text + same voice + same temperature).
    clips: dict[str, Path] = {}
    todo = script.beats()
    t0 = time.monotonic()
    for n, (_, beat) in enumerate(todo, 1):
        clip = clip_path(book_dir, cfg, beat.narration)  # content-addressed: reordering never re-synthesizes
        if not clip.exists():
            raw = clip.with_suffix(".raw.wav")
            voice.synth(beat.narration, raw)
            audio.normalise(raw, clip, speed=speed)
            raw.unlink(missing_ok=True)
            log.info("  [%d/%d] %s %.1fs  (%.0fs elapsed)", n, len(todo), beat.id, audio.seconds(clip), time.monotonic() - t0)
        clips[beat.id] = clip

    # 2) Concatenate with controlled pauses; record exact speech spans.
    pcm = bytearray(audio.silence(pace["lead_in"]))
    pos = lambda: len(pcm) / (audio.WIDTH * audio.SR)  # noqa: E731
    beats_out, sections_out = [], []
    for si, section in enumerate(script.sections):
        if si > 0:
            pcm += audio.silence(pace["section_gap"] - pace["beat_gap"])
        s_start = pos()
        for bi, beat in enumerate(section.beats):
            if bi > 0 or si > 0:
                pcm += audio.silence(pace["beat_gap"])
            start = pos()
            pcm += audio.read_pcm(clips[beat.id])
            beats_out.append({"id": beat.id, "start": round(start, 4), "end": round(pos(), 4), "clip": str(clips[beat.id])})
        sections_out.append({"id": section.id, "start": round(s_start, 4), "end": round(pos(), 4)})
    pcm += audio.silence(pace["tail"])

    raw_voice = book_dir / "cache" / "voice.raw.wav"
    audio.write_pcm(raw_voice, bytes(pcm))
    final = pub_audio / "voice.wav"
    audio.loudnorm(raw_voice, final)
    duration = audio.seconds(final)

    # Visual spans: each beat stays on screen until the next beat starts (no blank gaps);
    # each section title stays until the next section starts.
    for i, b in enumerate(beats_out):
        b["visual_end"] = beats_out[i + 1]["start"] if i + 1 < len(beats_out) else duration
    for i, s in enumerate(sections_out):
        s["visual_start"] = 0.0 if i == 0 else s["start"]
        s["visual_end"] = sections_out[i + 1]["start"] if i + 1 < len(sections_out) else duration

    timeline = {"duration": round(duration, 4), "voice": voice.identity, "beats": beats_out, "sections": sections_out}
    (book_dir / "work").mkdir(exist_ok=True)
    (book_dir / "work" / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    words = script.word_count()
    log.info("voice.wav: %.1fs (%.1f min) · %d words → %.0f words/min", duration, duration / 60, words, words / (duration / 60))
    return timeline
