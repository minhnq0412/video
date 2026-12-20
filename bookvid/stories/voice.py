"""Multi-voice step: every line is spoken by its speaker's voice (narrator = your voice/preset, characters =
VieNeu presets by gender/age), with per-line tempo from `emotion` and pauses from the dialogue rhythm.

Clips are content-addressed (voice + pitch + speed + text), so the Short reuses identical lines and any
edit re-speaks only that line. Runs in .venv (VieNeu).
"""

from __future__ import annotations

import hashlib
import json
import logging
import re
import subprocess
import time
from pathlib import Path

from .. import audio
from ..voice import VieneuVoice, make_voice
from . import StoryError
from . import schema
from .schema import NARRATOR, Beat, StoryScript, ascii_fold, spoken_len

log = logging.getLogger("bookvid.story")
ROOT_DIR = Path(__file__).resolve().parents[2]

# emotion → (tempo multiplier, gain). Gain is applied before the final loudness normalisation, so it
# is relative to the other lines (a whisper stays quieter than a shout).
# Tempo stays close to 1.0 on purpose: time-stretching (atempo) makes VieNeu sound robotic. Emotion is
# carried mostly by gain and by pauses ([pacing] mood_pause before dramatic/sad lines) — chosen 2026-11-30.
# 2026-12-10: every tempo 1.0 — even ±5% atempo per line made the reading speed up and slow down (user).
EMOTION = {
    "normal": (1.0, 1.0),
    "excited": (1.0, 1.05),
    "angry": (1.0, 1.1),
    "scared": (1.0, 0.95),
    "sad": (1.0, 0.9),
    "whisper": (1.0, 0.55),
    "shout": (1.08, 1.45),
    "dramatic": (1.0, 1.0),
}
# 2026-12-19 (user: "khi nói tôi hét: … thì nó hét thật"): VieNeu copies the prosody of its reference clip and has no
# shout control, so a shouted / excited line is faked after synthesis: a higher voice, a little faster (those lines only),
# a harsher presence band and a squashed dynamic range, like a voice pushed to the top of its range.
EMO_FX: dict[str, tuple[float, str]] = {
    "shout": (1.07, "equalizer=f=2600:t=q:w=1.1:g=7,equalizer=f=180:t=q:w=1:g=-3,acompressor=threshold=-20dB:ratio=5:attack=4:release=80:makeup=2"),
    "angry": (1.03, "equalizer=f=2400:t=q:w=1.2:g=4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80"),
    "excited": (1.04, "equalizer=f=3000:t=q:w=1.4:g=3"),
    "scared": (1.03, ""),
    "sad": (0.98, ""),
}
# non-verbal cues VieNeu v3 Turbo really voices (tested 2026-12-19): kept in Beat.vocal, stripped from the written line
VOCAL_TAGS = re.compile(r"\s*\[(cười|thở dài|hắng giọng)\]\s*", re.I)
SLOW = {"dramatic", "sad"}  # get [pacing] mood_pause of extra silence before them


def sentences(line: str) -> list[str]:
    """Split a line at sentence ends (. ! ? …). Not used for voicing any more: since 2026-12-10 every line is voiced in
    one go (per-sentence takes each got their own tempo, so the reading sped up and slowed down)."""
    parts = [p.strip() for p in re.split(r"(?<=[.!?…])\s+|(?<=[。！？])", line.strip()) if p.strip()]
    return parts or [line.strip()]


def _engine(cfg: dict, v: dict, temp: float):
    """VieNeu (Vietnamese, per-speaker presets) or the engine named in [voice] engine (Kokoro, VOICEVOX… for the
    foreign-market tracks, which use one teller voice)."""
    vc = cfg["voice"]
    if str(vc.get("engine") or "vieneu").lower() != "vieneu":
        return make_voice({**vc, "preset": v["preset"]})
    return VieneuVoice(v["ref"], v["preset"], temp)


def _preset_regions() -> dict[str, str]:
    """VieNeu preset name → region ("Bắc" / "Trung" / "Nam"), from the package's own preset list; {} if unreadable"""
    try:
        import vieneu

        f = Path(vieneu.__file__).parent / "assets" / "voices_v3_turbo.json"
        return {k: str(v.get("region") or "") for k, v in json.loads(f.read_text(encoding="utf-8"))["presets"].items()}
    except Exception:  # noqa: BLE001 — another engine / older package: no filter
        return {}


def voices(cfg: dict, script: StoryScript) -> dict[str, dict]:
    """speaker id → {"ref": path|"", "preset": str, "pitch": float}. Deterministic: same script → same casting.

    Every character gets its OWN preset: the narrator's voice and presets set by hand (character.voice) are taken
    first, then each character draws the next unused preset of its gender (northern voices first). The POV
    character (villain-narrated stories) IS the storyteller and speaks with the narrator voice (Hải Đăng);
    a woman telling the story gets voice.female_narrator."""
    vc = cfg["voice"]
    # voice.regions = ["Bắc"] (user 2026-12-18: no Southern voices): a preset of another region is never cast, not even
    # one set by hand on a character; presets the package does not know (other engines) pass
    allowed = set(vc.get("regions") or [])
    region = _preset_regions() if allowed else {}
    ok = (lambda p: region.get(p, "") in allowed or p not in region) if region else (lambda p: True)
    narrator = {"ref": vc.get("ref_audio", ""), "preset": vc["preset"], "pitch": 1.0}
    out = {NARRATOR: narrator}
    pitch_by_age = vc.get("pitch", {})
    pov = ascii_fold(str(cfg.get("pov") or ""))
    is_ghost = str(cfg.get("kind") or "") == "ghost"
    taken = {vc["preset"]}  # the narrator's timbre (even when cloned from a ref clip) is never given to a character
    taken |= {c.voice for c in script.characters if c.voice and ok(c.voice)}
    for c in script.characters:
        if c.voice and ok(c.voice):
            continue
        cf = ascii_fold(c.name)
        is_self = is_ghost and cf in ("toi", "nhan vat toi")
        if is_self or (pov and cf == pov):
            if is_self or is_ghost or c.gender == vc.get("narrator_gender", "male"):
                out[c.name] = dict(narrator)
                continue
            fem = vc.get("female_narrator") or next((p for p in vc.get("female", []) if p not in taken and ok(p)), vc["preset"])
            taken.add(fem)
            out[c.name] = {"ref": "", "preset": fem, "pitch": 1.0}
    for c in script.characters:
        if c.name in out:
            continue
        if c.voice and ok(c.voice):
            preset = c.voice
        else:
            # age first (an old woman never gets a young woman's voice, a child never a grown man's), then the gender pool
            age = {"child": "child", "kid": "child", "teen": "young", "young": "young", "old": "old", "elder": "old"}.get(str(c.age or ""), "")
            by_age = vc.get("by_age", {}).get(f"{c.gender}_{age}", []) if age else []
            pool = [p for p in by_age if p != vc["preset"]] + [p for p in (vc.get(c.gender) or [vc["preset"]]) if p not in by_age]
            pool = [p for p in pool if ok(p)] or [vc["preset"]]
            preset = next((p for p in pool if p not in taken), None)
            if preset is None:  # more characters than presets: reuse, but say so
                preset = pool[len(out) % len(pool)]
                log.warning("hết giọng %s riêng — %s dùng chung giọng %s", c.gender, c.name, preset)
            taken.add(preset)
        out[c.name] = {"ref": "", "preset": preset, "pitch": c.pitch or float(pitch_by_age.get(c.age, 1.0))}
    return out


# Foreign names in phiên âm ("Anh Xtanh", "Prin Xtơn", "Grốt Man") start with consonant clusters Vietnamese has not; VieNeu then
# SPELLS the first letter ("ách tanh", user 2026-12-11). Read them the way a Vietnamese speaker does: "Xờ tanh", "Pờ rin", "Gờ rốt".
# Only the voice text changes; captions keep the written name.
_ONSETS = ("ch", "gh", "gi", "kh", "ng", "nh", "ph", "qu", "th", "tr")
_CONS = "bcdđfghjklmnpqrstvwxz"
_LETTER = {"b": "bờ", "c": "cờ", "d": "đờ", "đ": "đờ", "f": "phờ", "g": "gờ", "h": "hờ", "j": "giờ", "k": "cờ", "l": "lờ", "m": "mờ", "n": "nờ",
           "p": "pờ", "q": "quờ", "r": "rờ", "s": "xờ", "t": "tờ", "v": "vờ", "w": "uờ", "x": "xờ", "z": "dờ"}
_CLUSTER = re.compile(r"\b([" + _CONS + _CONS.upper() + r"])(?=[" + _CONS + r"])(\w+)")


def _say(cfg: dict, line: str) -> str:
    """The text keyed into the clip cache: changes only for lines whose spoken form changes, so other clips are kept."""
    return say_as(line) if str(cfg["voice"].get("engine") or "vieneu").lower() == "vieneu" else line


# the rest after the extra consonant must itself read as ONE Vietnamese syllable ("tanh", "tơn", "rốt", "rin"): only then is
# the word a phiên âm. English as written (Shakespeare, Christmas), units (km, kg) and acronyms (KFC, WHO) are left alone:
# spelling them "Xờ hakespeare", "cờ m" was worse than VieNeu's own reading (test 2026-12-14).
_SYL = re.compile(r"^(ch|gh|gi|kh|ngh|ng|nh|ph|qu|th|tr|[bcdđghklmnpqrstvx])?[aăâeêioôơuưyáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]{1,3}(ch|ng|nh|[cmnpt])?$")


# what VieNeu (Hải Đăng) gets wrong as written, tested by Whisper 2026-12-14: "OK" came out "cuộc à", "Albert Einstein"
# "Amber Aston", units read as letters. Most foreign words are fine as written (Facebook, TikTok, pizza, KFC, NASA, WHO,
# COVID-19, Newton, Tokyo, Seoul, New York, London, Paris, ChatGPT…) and stay untouched. Captions keep the written form.
_SAY = [
    (r"\bOK\b|\bOk\b|\bokay\b|\bOkay\b", "ô kê"),
    (r"(?<=\d)\s*km\b", " ki lô mét"), (r"(?<=\d)\s*kg\b", " ki lô gam"), (r"(?<=\d)\s*cm\b", " xen ti mét"),
    (r"(?<=\d)\s*mm\b", " mi li mét"), (r"(?<=\d)\s*m\b", " mét"), (r"(?<=\d)\s*%", " phần trăm"), (r"(?<=\d)\s*°C\b", " độ C"),
    (r"\bkm/h\b", "ki lô mét một giờ"),
    # A/B by Whisper 2026-12-14 — as written reads right: Einstein, Shakespeare, Napoleon, Edison, Marie Curie, Christmas;
    # as written comes out garbled, phiên âm reads right: the four below. "Albert" in front of Einstein broke the name.
    (r"\bAlbert Einstein\b", "Einstein"),
    (r"\bMozart\b", "Mô-da"), (r"\bBeethoven\b", "Bét-tô-ven"), (r"\bDarwin\b", "Đác-uyn"), (r"\bGalileo\b", "Ga-li-lê"),
    (r"\bHappy Birthday( to you)?\b", "Háp-pi Bớt-đây"),
]


def say_as(line: str) -> str:
    for pat, rep in _SAY:
        line = re.sub(pat, rep, line)
    return _cluster(line)


def _cluster(line: str) -> str:
    def fix(m: re.Match) -> str:
        first, rest = m.group(1), m.group(2)
        if (first + rest[:1]).lower() in _ONSETS or (first + rest[:2]).lower() == "ngh":
            return m.group(0)
        if not rest.islower() or not _SYL.match(rest):
            return m.group(0)
        sound = _LETTER.get(first.lower(), first)
        return (sound.capitalize() if first.isupper() else sound) + " " + rest
    return _CLUSTER.sub(fix, line)


def clip_path(d: Path, cfg: dict, script: StoryScript, beat: Beat, cast: dict | None = None) -> Path:
    v = (cast or voices(cfg, script))[beat.speaker]
    tempo, gain = EMOTION.get(beat.emotion, (1.0, 1.0))
    speed = float(cfg["voice"].get("speed", 1.0)) * tempo
    ident = _engine(cfg, v, float(cfg["voice"].get("temperature", 0.7))).identity
    pol = _polish(cfg, v)
    pm, fx = EMO_FX.get(beat.emotion, (1.0, ""))
    key = hashlib.sha1(f"{ident}|{cfg['voice'].get('temperature', 0.7)}|{v['pitch'] * pm:.3f}|{speed:.3f}|{gain}|tr55|whole|"
                       f"{_say(cfg, beat.vocal or beat.line)}{'|pol:' + pol if pol else ''}{'|fx:' + fx if fx else ''}".encode()).hexdigest()[:16]
    return d / "cache" / "tts" / f"{key}.wav"


# Gentler than audio._TRIM (-45 dB, keep 30 ms): that clipped soft Vietnamese onsets/finals (s-, h-, -nh fading out).
_TRIM = "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.08"


def _polish(cfg: dict, v: dict) -> str:
    """[voice] polish: an ffmpeg EQ chain applied to the CLONED narrator voice only (a clone comes out a bit duller than
    the person; presets are left alone). Empty = untouched."""
    return str(cfg["voice"].get("polish", "")).strip() if v.get("ref") else ""


def _post(raw: Path, dst: Path, speed: float, pitch: float, gain: float, polish: str = "") -> None:
    """Trim silences, polish (EQ), then pitch-shift (resample trick), tempo, gain → 48 kHz mono."""
    trim = _TRIM
    sr = audio.SR
    chain = [f"aresample={sr}", trim, "areverse", trim, "areverse"] + ([polish] if polish else [])
    if abs(pitch - 1.0) > 1e-3:  # higher/lower voice at the same speed: resample, then undo the tempo change
        chain += [f"asetrate={int(sr * pitch)}", f"aresample={sr}"]
        speed = speed / pitch
    while speed > 2.0 or speed < 0.5:  # atempo range; split if needed
        step = 2.0 if speed > 2.0 else 0.5
        chain.append(f"atempo={step}")
        speed /= step
    if abs(speed - 1.0) > 1e-3:
        chain.append(f"atempo={speed:.4f}")
    if abs(gain - 1.0) > 1e-3:
        chain.append(f"volume={gain}")
    r = subprocess.run([audio.ffmpeg(), "-y", "-v", "error", "-i", str(raw), "-af", ",".join(chain),
                        "-ac", str(audio.CH), "-ar", str(sr), "-sample_fmt", "s16", str(dst)],
                       capture_output=True, text=True)  # fmt: skip
    if r.returncode != 0:
        raise StoryError(f"ffmpeg lỗi ở {raw.name}: {r.stderr.strip()[:300]}")
    if audio.samples(dst) < sr // 10:
        raise StoryError(f"{raw.name}: gần như im lặng sau khi cắt — TTS có thể đã lỗi")


def _synth_line(eng, b: Beat, v: dict, cfg: dict, dst: Path) -> None:
    """One beat → dst: the WHOLE line in one TTS call, read through at the voice's own pace (user 2026-12-10: "đọc cho
    hết câu như bình thường thôi, đâu cần cắt câu cắt chữ" — per-sentence takes made the pace jump around)."""
    tempo, gain = EMOTION.get(b.emotion, (1.0, 1.0))
    speed = float(cfg["voice"].get("speed", 1.0)) * tempo
    pm, fx = EMO_FX.get(b.emotion, (1.0, ""))
    raw = dst.with_suffix(".raw.wav")
    if isinstance(eng, VieneuVoice):
        eng.synth(say_as(b.vocal or b.line), raw)
    else:
        eng.synth(VOCAL_TAGS.sub(" ", b.line).strip(), raw)
    _post(raw, dst, speed, v["pitch"] * pm, gain, ",".join(x for x in (_polish(cfg, v), fx) if x))
    raw.unlink(missing_ok=True)


def _jobs(d: Path, items: list[dict]) -> Path:
    jp = d / "work" / f"verify_jobs.{time.monotonic_ns()}.json"
    jp.parent.mkdir(parents=True, exist_ok=True)
    jp.write_text(json.dumps(items, ensure_ascii=False), encoding="utf-8")
    return jp


def _verify_cmd(jp: Path) -> list[str]:
    from ..clips.cli import VENV_ALIGN

    return [str(VENV_ALIGN), "-m", "bookvid.workers.verify_worker", str(jp), str(jp.with_suffix(".out.json"))]


def _read_verify(jp: Path, code: int) -> dict:
    op = jp.with_suffix(".out.json")
    out = json.loads(op.read_text(encoding="utf-8")) if code == 0 and op.exists() else {}
    if not out:
        log.warning("kiểm tra giọng bằng Whisper lỗi — bỏ qua bước này")
    jp.unlink(missing_ok=True)
    op.unlink(missing_ok=True)
    return out


def _verify(d: Path, jobs: list[dict]) -> dict:
    """Whisper (in .venv-align) listens to each clip → {id: {recall, missing, heard}}. {} if unavailable."""
    from ..clips.cli import VENV_ALIGN

    if not jobs or not VENV_ALIGN.exists():
        return {}
    jp = _jobs(d, jobs)
    r = subprocess.run(_verify_cmd(jp), cwd=ROOT_DIR, stderr=subprocess.DEVNULL)
    return _read_verify(jp, r.returncode)


def start_check(d: Path):
    """Start Whisper on the lines voiced since the last check, in the BACKGROUND (CPU): it runs while the
    images are drawn (GPU), so the check costs almost no wall time. Pair with finish_check()."""
    from ..clips.cli import VENV_ALIGN

    up = d / "work" / "unchecked.json"
    items = list(json.loads(up.read_text(encoding="utf-8")).values()) if up.exists() else []
    if not items or not VENV_ALIGN.exists():
        return None
    jp = _jobs(d, items)
    log.info("Whisper nghe lại %d câu (chạy song song với bước vẽ)…", len(items))
    return subprocess.Popen(_verify_cmd(jp), cwd=ROOT_DIR, stderr=subprocess.DEVNULL), jp


def _pace_for(cfg: dict, which: str) -> dict:
    """Apply `short_*` pacing overrides when building the 9:16 Short so Shorts hit fast without slowing down."""
    if which != "short":
        return cfg
    pace = dict(cfg.get("pacing", {}))
    defaults = {
        "lead_in": 0.08,
        "sentence_gap": 0.16,
        "same_speaker_gap": 0.12,
        "turn_gap": 0.12,
        "punch_pause": 0.55,
        "mood_pause": 0.15,
        "tail": 0.45,
        # the story moves to another place: a short breath (+ the whoosh, stories/sfx.py), not one breathless run
        # (user 2026-12-15: "không thấy có điểm nhấn nào… cứ một lèo mà nói")
        "scene_gap": 0.35,
    }
    for k, dflt in defaults.items():
        pace[k] = float(pace.get(f"short_{k}", dflt))
    return {**cfg, "pacing": pace}


def _core(r: dict) -> float:
    """Share of ORDINARY words Whisper heard (names left out, Northern tr/ch d/gi/r s/x merged) — see verify_worker."""
    return float(r.get("core", r["recall"]))


def finish_check(d: Path, cfg: dict, script: StoryScript, started) -> set[str]:
    """Wait for start_check, re-voice the lines where words were swallowed (best of N takes).
    Returns the ids of beats whose clip changed (their alignment must be redone)."""
    if not started:
        return set()
    proc, jp = started
    res = _read_verify(jp, proc.wait())
    if not res:
        return set()
    cast = voices(cfg, script)
    beats = {b.id: b for b in script.all_beats()}
    short_ids = {b.id for b in script.short.beats} if script.short else set()
    short_cfg = _pace_for(cfg, "short")
    temp = float(cfg["voice"].get("temperature", 0.7))
    engines: dict[str, VieneuVoice] = {}
    min_core = float(cfg["voice"].get("min_core", 0.95))
    bad = [beats[i] for i, r in res.items() if i in beats and _core(r) < min_core]
    changed: set[str] = set()
    for attempt in range(1, int(cfg["voice"].get("retries", 3)) + 1):
        if not bad:
            break
        log.info("  đọc lại %d câu bị nuốt/méo chữ (lần %d): %s", len(bad), attempt, ", ".join(f"{b.id} {_core(res[b.id]):.2f}" for b in bad))
        takes = {}
        for b in bad:
            bcfg = short_cfg if b.id in short_ids else cfg
            eng = engines.setdefault(b.speaker, _engine(bcfg, cast[b.speaker], temp))
            takes[b.id] = clip_path(d, bcfg, script, b, cast).with_suffix(f".take{attempt}.wav")
            _synth_line(eng, b, cast[b.speaker], bcfg, takes[b.id])
        again = _verify(d, [{"id": b.id, "wav": str(takes[b.id]), "text": b.line, "language": schema.LANG} for b in bad])
        still = []
        for b in bad:
            bcfg = short_cfg if b.id in short_ids else cfg
            new = again.get(b.id)
            if new and (_core(new), new["recall"]) > (_core(res[b.id]), res[b.id]["recall"]):
                takes[b.id].replace(clip_path(d, bcfg, script, b, cast))
                res[b.id] = new
                changed.add(b.id)
            else:
                takes[b.id].unlink(missing_ok=True)
            if _core(res[b.id]) < min_core:
                still.append(b)
        bad = still
    for b in bad:
        log.warning("  ⚠ %s vẫn có thể thiếu chữ (%.2f): %s", b.id, _core(res[b.id]), " ".join(res[b.id].get("core_missing", res[b.id]["missing"])[:8]))
    vp = d / "work" / "verify.json"
    old = json.loads(vp.read_text(encoding="utf-8")) if vp.exists() else {}
    vp.write_text(json.dumps(old | res, ensure_ascii=False, indent=1), encoding="utf-8")
    (d / "work" / "unchecked.json").unlink(missing_ok=True)
    return changed


def synth_all(d: Path, cfg: dict, script: StoryScript, beats: list[Beat]) -> dict[str, Path]:
    """TTS every beat (cached). New clips go to work/unchecked.json for start_check/finish_check."""
    cast = voices(cfg, script)
    engines: dict[str, VieneuVoice] = {}
    temp = float(cfg["voice"].get("temperature", 0.7))
    (d / "cache" / "tts").mkdir(parents=True, exist_ok=True)
    out: dict[str, Path] = {}
    todo = [b for b in beats if not clip_path(d, cfg, script, b, cast).exists()]
    t0 = time.monotonic()
    for n, b in enumerate(todo, 1):
        eng = engines.setdefault(b.speaker, _engine(cfg, cast[b.speaker], temp))
        dst = clip_path(d, cfg, script, b, cast)
        _synth_line(eng, b, cast[b.speaker], cfg, dst)
        log.info("  [%d/%d] %s %s: %.1fs  (%.0fs)", n, len(todo), b.id, b.speaker, audio.seconds(dst), time.monotonic() - t0)
    if todo:
        up = d / "work" / "unchecked.json"
        up.parent.mkdir(parents=True, exist_ok=True)
        pend = json.loads(up.read_text(encoding="utf-8")) if up.exists() else {}
        pend |= {b.id: {"id": b.id, "wav": str(clip_path(d, cfg, script, b, cast)), "text": b.line, "language": schema.LANG} for b in todo}
        up.write_text(json.dumps(pend, ensure_ascii=False), encoding="utf-8")
    for b in beats:
        out[b.id] = clip_path(d, cfg, script, b, cast)
    return out


def build_track(d: Path, cfg: dict, script: StoryScript, which: str) -> dict:
    """which = "long" | "short" → public/audio/voice-<which>.wav + work/timeline-<which>.json.

    Long video: chapters separated by a silent title card. Gaps follow the conversation:
    same speaker → short gap, new speaker → turn gap, `pause` → extra beat of silence first."""
    cfg = _pace_for(cfg, which)
    pace = cfg["pacing"]
    groups = [(c.title, c.beats) for c in script.chapters] if which == "long" else [("", script.short.beats if script.short else [])]
    beats = [b for _, bs in groups for b in bs]
    if not beats:
        raise StoryError(f"không có câu nào cho video {which}")
    clips = synth_all(d, cfg, script, beats)

    pcm = bytearray(audio.silence(float(pace["lead_in"])))
    pos = lambda: len(pcm) / (audio.WIDTH * audio.SR)  # noqa: E731
    beats_out, chapters_out = [], []
    prev = None
    for gi, (title, bs) in enumerate(groups):
        card_start = None
        card_len = float(pace.get("title_card", 0.0))
        if which == "long" and gi > 0 and card_len > 0:
            card_start = pos()
            pcm += audio.silence(card_len)
            prev = None
        c_start = pos()
        for b in bs:
            if prev is not None:
                gap = float(pace["same_speaker_gap"] if prev.speaker == b.speaker else pace["turn_gap"])
                if (b.place != prev.place or b.new_scene) and pace.get("scene_gap"):
                    gap = max(gap, float(pace["scene_gap"]))
                pcm += audio.silence(gap)
            if b.pause:
                pcm += audio.silence(float(pace["punch_pause"]))
            elif prev is not None and b.emotion in SLOW:
                pcm += audio.silence(float(pace.get("mood_pause", 0.0)))
            start = pos()
            pcm += audio.read_pcm(clips[b.id])
            beats_out.append({"id": b.id, "start": round(start, 4), "end": round(pos(), 4), "clip": str(clips[b.id])})
            prev = b
        if which == "long":
            chapters_out.append({"title": title, "card": round(card_start if card_start is not None else 0.0, 4),
                                 "start": round(c_start, 4), "end": round(pos(), 4)})  # fmt: skip
    pcm += audio.silence(float(pace["tail"]))

    raw = d / "cache" / f"voice-{which}.raw.wav"
    audio.write_pcm(raw, bytes(pcm))
    final = d / "public" / "audio" / f"voice-{which}.wav"
    final.parent.mkdir(parents=True, exist_ok=True)
    audio.loudnorm(raw, final)
    duration = audio.seconds(final)
    # Each picture stays until the next one starts (pauses included) — never a blank frame. A chapter's
    # last beat ends where the next title card begins.
    card_starts = {c["card"] for c in chapters_out if c["card"] > 0}
    for i, b in enumerate(beats_out):
        nxt = beats_out[i + 1]["start"] if i + 1 < len(beats_out) else duration
        cards = [c for c in card_starts if b["end"] <= c < nxt]
        b["visual_end"] = round(min(cards) if cards else nxt, 4)
    tl = {"duration": round(duration, 4), "beats": beats_out, "chapters": chapters_out}
    (d / "work").mkdir(exist_ok=True)
    (d / "work" / f"timeline-{which}.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    words = sum(spoken_len(b.line) for b in beats)
    log.info("voice-%s.wav: %.1fs (%.1f phút) · %d từ → %.0f từ/phút", which, duration, duration / 60, words, words / max(duration / 60, 1e-6))
    return tl
