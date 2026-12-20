"""clip.json — the reviewed contract for one short clip (stdlib only)."""

from __future__ import annotations

import json
import re
from dataclasses import asdict, dataclass, field
from pathlib import Path

from ..schema import resolve_anchor
from . import ClipError
from ..stories.schema import VOCAB

KINDS = ("what-if", "story")
CAMERAS = ("zoom-in", "zoom-out", "pan-left", "pan-right", "static", "punch")
EFFECTS = ("none", "shake", "flash")
TRANSITIONS = ("auto", "cut", "zoom", "fade", "whip")
SLOTS = ("left", "center", "right", "far-left", "far-right")
SIZES = ("small", "medium", "large")
# What a character does on screen. Timed actions fire on the beat's `hit` phrase (or beat start).
ACTIONS = (
    "idle",        # breathing / slight sway
    "bounce",      # happy little hops
    "shake",       # trembling (fear, cold, shock)
    "pop-in",      # springs into view at beat start
    "enter-left",  # slides in from the left edge
    "enter-right",
    "exit-left",   # leaves the frame on the hit
    "exit-right",
    "jump",        # leaps up on the hit and lands (dust puff)
    "fall",        # drops in from above on the hit (dust puff)
    "spin",        # one full turn on the hit
)
# Pose vocabulary → English drawing instruction. Any other text is used verbatim as a custom pose.
POSES = {
    "standing": "standing upright facing the viewer, arms relaxed at the sides, neutral face",
    "happy": "standing facing the viewer, big open smile, arms slightly raised in joy",
    "excited": "jumping with joy, both arms raised straight up above the head, huge smile",
    "shocked": "standing, eyes wide open, mouth wide open in shock, both hands on the cheeks",
    "scared": "crouching slightly, trembling, terrified face, arms pulled in close",
    "sad": "standing, sad face, head down, shoulders slumped",
    "angry": "standing, angry frown, fists clenched",
    "tired": "standing hunched over, exhausted, droopy half-closed eyes, arms hanging loosely",
    "thinking": "standing, one hand on the chin, looking up, thinking",
    "pointing": "standing in three-quarter view, one arm pointing to the side, explaining",
    "confused": "standing, scratching the head with one hand, confused face",
    "walking": "walking to the right, side view, mid-stride",
    "running": "running fast to the right, side view, leaning forward, legs mid-stride",
    "sitting": "sitting cross-legged on the floor, facing the viewer",
    "lying": "lying flat on the back, eyes closed, asleep, side view",
    "sleeping-standing": "standing asleep, eyes closed, head drooping forward",
}


@dataclass
class CastMember:
    who: str = "the hero"  # "the hero" or a declared character name
    pose: str = "standing"  # POSES key or a short custom English pose
    at: str = "center"
    action: str = "idle"
    pose_after: str = ""  # optional: switch to this pose on the hit (2-frame animation)
    size: str = "medium"
    outfit: dict | None = None  # puppet parts to swap for this beat only (e.g. a space helmet), merged over the kit
    # staging (shared vocabulary with stories: studio/src/puppet/vocab.json)
    to: str = ""
    act: str = ""
    with_: str = ""
    holding: str = ""
    on: str = ""


@dataclass
class ClipBeat:
    id: str
    narration: str  # Vietnamese, one short sentence (~2–4 s)
    scene: str  # English: the PLACE only, no people (characters come from `cast`)
    camera: str = "zoom-in"
    effect: str = "none"
    hit: str = ""  # phrase inside the narration: when spoken, `punch` / `effect` / timed actions fire
    cast: list[CastMember] | None = None  # None = legacy beat (people drawn into the scene); [] = place only
    transition: str = "auto"  # how this beat enters
    props: list[dict] = field(default_factory=list)  # set pieces: {"id", "kind", "at"}


@dataclass
class ClipCharacter:
    name: str  # English, used verbatim in scenes ("the guard")
    look: str  # fixed appearance, English
    kit: dict | None = None  # vector puppet Spec (studio/src/puppet/Character.tsx); None = a default puppet


@dataclass
class _Section:
    """Duck-types bookvid.schema.Section so the shared voice step can be reused unchanged."""

    id: str
    beats: list[ClipBeat]


class _VoiceView:
    def __init__(self, clip: "ClipScript"):
        self.sections = [_Section("s01", clip.beats)]
        self._clip = clip

    def beats(self) -> list[tuple[_Section, ClipBeat]]:
        return [(self.sections[0], b) for b in self._clip.beats]

    def word_count(self) -> int:
        return self._clip.word_count()


@dataclass
class ClipScript:
    kind: str
    title: str
    beats: list[ClipBeat]
    description: str = ""
    hashtags: list[str] = field(default_factory=list)
    characters: list[ClipCharacter] = field(default_factory=list)
    sources: list[str] = field(default_factory=list)  # scientific sources the script relies on (for fact-checking)
    # TikTok cover, optional: {"big": "<2–5 word hook>", "beat": "<beat id whose scene to use>"}; empty = picked automatically.
    cover: dict = field(default_factory=dict)
    fixes: list[str] = field(default_factory=list, repr=False, compare=False)

    def voice_view(self) -> "_VoiceView":
        """The shape of a book Script that the shared voice step (voice.build_voice) expects."""
        return _VoiceView(self)

    def word_count(self) -> int:
        return sum(len(b.narration.split()) for b in self.beats)

    def to_json(self) -> str:
        d = asdict(self)
        d.pop("fixes", None)
        for b in d["beats"]:
            if not b.get("props"):
                b.pop("props", None)
            for m in b.get("cast") or []:
                m["with"] = m.pop("with_")
                for k in ("to", "act", "with", "holding", "on"):  # staging fields only when used
                    if not m[k]:
                        m.pop(k)
        return json.dumps(d, ensure_ascii=False, indent=2) + "\n"

    def save(self, path: Path) -> None:
        tmp = path.with_suffix(".tmp")
        tmp.write_text(self.to_json(), encoding="utf-8")
        tmp.replace(path)

    @staticmethod
    def load(path: Path) -> "ClipScript":
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            raise ClipError(f"{path.name}: JSON lỗi ở dòng {e.lineno}: {e.msg}") from e
        return ClipScript.from_dict(raw)

    @staticmethod
    def from_dict(raw: dict) -> "ClipScript":
        if not isinstance(raw, dict):
            raise ClipError("kịch bản phải là một object JSON")

        def req(d: dict, k: str, p: str) -> str:
            v = d.get(k)
            if not isinstance(v, str) or not v.strip():
                raise ClipError(f"{p}.{k}: thiếu hoặc rỗng")
            return v.strip()

        fixes: list[str] = []
        kind = str(raw.get("kind", "what-if")).strip().lower()
        if kind not in KINDS:
            fixes.append(f"kind '{kind}' → 'what-if'")
            kind = "what-if"
        raw_beats = raw.get("beats")
        if not isinstance(raw_beats, list) or not raw_beats:
            raise ClipError("beats: cần ít nhất 1 cảnh")
        beats: list[ClipBeat] = []
        for i, b in enumerate(raw_beats):
            p = f"beats[{i}]"
            if not isinstance(b, dict):
                raise ClipError(f"{p}: expected object")
            bid = f"b{i + 1:02d}"  # ids are positional: clips are short and re-ordered freely
            narration = req(b, "narration", p)
            camera = str(b.get("camera", "zoom-in")).strip().lower()
            if camera not in CAMERAS:
                fixes.append(f"{bid}: camera '{camera}' → 'zoom-in'")
                camera = "zoom-in"
            effect = str(b.get("effect", "none") or "none").strip().lower()
            if effect not in EFFECTS:
                fixes.append(f"{bid}: effect '{effect}' → 'none'")
                effect = "none"
            raw_hit = str(b.get("hit") or "").strip()
            hit = resolve_anchor(raw_hit, narration, "") if raw_hit else ""
            if raw_hit and hit != raw_hit:
                fixes.append(f"{bid}: hit '{raw_hit}' → " + (f"'{hit}'" if hit else "đầu cảnh"))
            cast = _parse_cast(b.get("cast"), bid, fixes)  # key absent → legacy beat
            transition = str(b.get("transition", "auto") or "auto").strip().lower()
            if transition not in TRANSITIONS:
                fixes.append(f"{bid}: transition '{transition}' → 'auto'")
                transition = "auto"
            props = [{"id": str(x.get("id") or x.get("kind")), "kind": str(x["kind"]).lower(), "at": str(x.get("at") or "center").lower()}
                     for x in (b.get("props") or []) if isinstance(x, dict) and str(x.get("kind", "")).lower() in VOCAB["props"]]
            beats.append(ClipBeat(bid, narration, req(b, "scene", p), camera, effect, hit, cast, transition, props))
        characters = []
        for i, c in enumerate(raw.get("characters") or []):
            if isinstance(c, dict) and str(c.get("name", "")).strip() and str(c.get("look", "")).strip():
                name = str(c["name"]).strip()
                if re.search(r"\bhero\b", name, re.I):
                    fixes.append(f"bỏ nhân vật '{name}' (the hero đã có tạo hình cố định)")
                    continue
                kit = c.get("kit") if isinstance(c.get("kit"), dict) else None
                characters.append(ClipCharacter(name, str(c["look"]).strip(), kit))
        return ClipScript(
            kind=kind,
            title=req(raw, "title", ""),
            beats=beats,
            description=str(raw.get("description", "")).strip(),
            hashtags=[str(h) for h in raw.get("hashtags") or []],
            characters=characters,
            sources=[str(x).strip() for x in raw.get("sources") or [] if str(x).strip()],
            cover=raw["cover"] if isinstance(raw.get("cover"), dict) else {},
            fixes=fixes,
        )


def _parse_cast(raw, bid: str, fixes: list[str]) -> list[CastMember] | None:
    if raw is None:
        return None
    if not raw:
        return []
    if not isinstance(raw, list):
        raise ClipError(f"{bid}.cast: expected a list")
    out = []
    for k, c in enumerate(raw[:3]):
        if isinstance(c, str):
            c = {"who": c}
        if not isinstance(c, dict):
            continue
        m = CastMember(
            who=str(c.get("who") or "the hero").strip(),
            pose=str(c.get("pose") or "standing").strip(),
            at=str(c.get("at") or "center").strip().lower(),
            action=str(c.get("action") or "idle").strip().lower(),
            pose_after=str(c.get("pose_after") or "").strip(),
            size=str(c.get("size") or "medium").strip().lower(),
            outfit=c.get("outfit") if isinstance(c.get("outfit"), dict) and c.get("outfit") else None,
            to=str(c.get("to") or "").strip().lower(), act=str(c.get("act") or "").strip().lower(), with_=str(c.get("with") or "").strip(),
            holding=str(c.get("holding") or "").strip().lower(), on=str(c.get("on") or "").strip(),
        )
        if m.act and (m.act not in VOCAB["acts"] or not m.with_):
            fixes.append(f"{bid}.cast[{k}]: act '{m.act}' — bỏ")
            m.act = ""
        if m.holding and m.holding not in VOCAB["items"]:
            fixes.append(f"{bid}.cast[{k}]: holding '{m.holding}' — bỏ")
            m.holding = ""
        if m.to and m.to not in SLOTS:
            m.to = ""
        for name, allowed, default in (("at", SLOTS, "center"), ("action", ACTIONS, "idle"), ("size", SIZES, "medium")):
            if getattr(m, name) not in allowed:
                fixes.append(f"{bid}.cast[{k}]: {name} '{getattr(m, name)}' → '{default}'")
                setattr(m, name, default)
        if re.fullmatch(r"(you|bạn|hero|the hero|main character)", m.who, re.I):
            m.who = "the hero"
        out.append(m)
    if len(raw) > 3:
        fixes.append(f"{bid}: tối đa 3 nhân vật mỗi cảnh — bỏ bớt {len(raw) - 3}")
    return out
