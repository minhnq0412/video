"""story.json — the reviewed contract for one story (long video + Short). Stdlib only."""

from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import asdict, dataclass, field
from pathlib import Path

from ..schema import resolve_anchor
from . import StoryError

# Staging vocabulary shared with the renderer (postures, interactions, items in hand, set pieces).
VOCAB = json.loads((Path(__file__).resolve().parents[2] / "studio" / "src" / "puppet" / "vocab.json").read_text(encoding="utf-8"))
ACTS = tuple(VOCAB["acts"])
ITEMS = tuple(VOCAB["items"])
PROPS = tuple(VOCAB["props"])
POSTURES = tuple(VOCAB["postures"])
USES = tuple(VOCAB["uses"])
# `show` cards (studio/src/story/ShowCard.tsx): what the line is about, drawn next to the characters
SHOW_KINDS = ("item", "number", "compare", "cause", "timeline", "list", "quote", "diagram")
DIAGRAMS = ("orbit", "prism", "fall", "attract", "fading", "chart-up", "chart-down", "clock", "idea", "scale", "route", "myth", "fact",
            "question", "heart", "money", "document")
# men drawn with these read as women on screen (user 2026-12-10: young Newton looked like a girl)
FEMININE_HAIR = {"long": "wavy", "long_wavy": "wavy", "bob": "side_part", "hime": "side_part", "pigtails": "short", "two_buns": "short",
                 "bun_f": "topknot", "braid": "man_bun", "updo": "man_bun", "tucked": "short", "pixie": "short"}

# How spoken length is counted: "words" (space-separated languages) or "chars" (Japanese). Set by stories.cli.use_env.
COUNT = "words"
LANG = "vi"  # spoken language (Whisper checks and alignment), set with COUNT


def spoken_len(line: str) -> int:
    return len(line.split()) if COUNT == "words" else len(re.sub(r"[\s、。！？「」『』…・,.!?]", "", line))


NARRATOR = "narrator"  # speaker id of the storyteller; on screen as "the narrator" (channel mascot)
SHOTS = ("wide", "medium", "closeup", "insert", "quote")
NARRATOR_ROOM = "narrator-room"  # built-in place: the narrator's cosy study (stories.toml [image].narrator_room)
MOODS = ("warm", "calm", "sad", "dread", "shock", "joy", "halftone", "night", "flashback")
EMOTIONS = ("normal", "excited", "angry", "scared", "sad", "whisper", "shout", "dramatic")
CAMERAS = ("zoom-in", "zoom-out", "pan-left", "pan-right", "static", "punch",
           # 2.5D camera rig (studio/src/story/rig.ts): real moves through the depth planes; the 2D look maps them to zoom / pan
           "dolly-in", "dolly-out", "truck-left", "truck-right", "crane-up", "crane-down", "orbit-left", "orbit-right",
           "dolly-zoom", "handheld", "rack-focus", "snap-zoom", "aerial", "low")
EFFECTS = ("none", "shake", "flash")
GHOST_SFX = (
    "eerie-swell", "door-creak", "knock", "footsteps", "wind-howl",
    "ghost-whisper", "bell-toll", "heartbeat", "thunder", "jumpscare",
)
GHOST_SFX_ALIASES = {
    "none": "none", "off": "none", "silent": "none",
    "swell": "eerie-swell", "eerie": "eerie-swell", "drone": "eerie-swell", "tense": "eerie-swell", "tension": "eerie-swell",
    "creak": "door-creak", "door": "door-creak", "door-creaking": "door-creak",
    "knocks": "knock", "knocking": "knock",
    "step": "footsteps", "steps": "footsteps", "footstep": "footsteps",
    "wind": "wind-howl", "howl": "wind-howl",
    "whisper": "ghost-whisper", "whispers": "ghost-whisper", "ghost": "ghost-whisper",
    "bell": "bell-toll", "chime": "bell-toll", "gong": "bell-toll",
    "heart": "heartbeat", "heart-beat": "heartbeat",
    "storm": "thunder", "lightning": "thunder",
    "boom": "jumpscare", "scare": "jumpscare", "stinger": "jumpscare", "flash": "jumpscare", "shock": "jumpscare",
}
TRANSITIONS = ("auto", "cut", "zoom", "fade", "whip")
SLOTS = ("far-left", "left", "center", "right", "far-right")  # the front row (set pieces stand here too)
# deeper into the picture (studio/src/story/depth.ts): mid-ground, far away on the path, at the house / room door
DEPTH_SLOTS = ("back-left", "back-center", "back-right", "distance", "door")
CAST_SLOTS = SLOTS + DEPTH_SLOTS  # where a cast member can stand ("at")
TO_SLOTS = CAST_SLOTS + ("away",)  # where they can walk ("to"); "door" = goes inside, "away" = off along the path
GONE_SLOTS = ("door", "away")  # walking there takes them out of the scene
SLOT_ALIASES = {"back": "back-center", "middle": "back-center", "mid": "back-center", "back-middle": "back-center", "far": "distance",
                "far-away": "distance", "horizon": "away", "into-distance": "away", "inside": "door", "house": "door", "doorway": "door",
                "entrance": "door", "home": "door", "off": "away", "leave": "away"}
ACTIONS = ("idle", "bounce", "shake", "pop-in", "enter-left", "enter-right", "exit-left", "exit-right", "jump", "fall", "spin")
GENDERS = ("male", "female")
AGES = ("child", "young", "adult", "old")

# Expression/pose vocabulary → drawing instruction. Faces are the point: every entry names the expression.
POSES = {
    "standing": "standing upright facing the viewer, arms relaxed, calm neutral face",
    "talking": "standing in three-quarter view, one hand raised mid-gesture, mouth open talking",
    "happy": "standing facing the viewer, big happy smile, eyes sparkling, arms slightly raised",
    "laughing": "laughing hard, eyes squeezed shut, mouth wide open, holding the belly",
    "fighting": "in a dynamic fighting stance, swinging the weapon or fists, fierce determined face, motion lines",
    "aiming": "aiming a bow and arrow to the side, one eye closed, very focused face",
    "giggling": "giggling happily, both eyes closed as two curved happy arcs, a small open smile, one hand near the mouth, shoulders shaking",
    "excited": "jumping with joy, both arms up, huge open smile, sparkling eyes",
    "smug": "arms crossed, chin up, half-closed eyes, sly smug smirk",
    "sly": "rubbing hands together, narrowed scheming eyes, sneaky grin",
    "shocked": "eyes huge and round with tiny pupils, mouth dropped wide open, hands on the cheeks",
    "scared": "trembling, crouching, huge terrified eyes, wobbly mouth, sweat drops",
    "crying": "crying loudly, big tears streaming from both eyes, mouth wide open wailing",
    "sad": "head down, sad droopy eyes, small frown, shoulders slumped",
    "angry": "angry frown, furrowed eyebrows, gritted teeth, fists clenched",
    "furious": "furious, red face, eyes blazing, shouting with mouth wide open, steam puffs",
    "embarrassed": "blushing cheeks, awkward smile, scratching the back of the head, sweat drop",
    "confused": "head tilted, one eyebrow raised, question-mark face, scratching the head",
    "thinking": "one hand on the chin, eyes looking up, thinking",
    "determined": "fists up, determined fiery eyes, confident grin",
    "tired": "hunched over, exhausted, droopy half-closed eyes, arms hanging",
    "pointing": "pointing to the side with one arm, explaining, open mouth",
    "deadpan": "flat unimpressed face, half-closed eyes, straight-line mouth, arms hanging",
    "walking": "walking to the right, side view, mid-stride",
    "running": "running fast to the right, side view, leaning forward, panicked face",
    "sitting": "sitting on the ground hugging the knees, facing the viewer",
    "kneeling": "kneeling on the ground, hands clasped, pleading face",
    "bowing": "bowing politely, hands together",
    "lying": "lying flat on the back, eyes closed, side view",
    # body language (puppets act these; AI-drawn animals/monsters get the description)
    "joyful": "beaming with joy, eyes closed in happy arcs, big open smile",
    "grinning": "wide toothy grin, confident",
    "surprised": "pleasantly surprised, eyebrows up, open smile",
    "worried": "worried face, eyebrows raised in the middle, wobbly mouth, sweat drop",
    "in-love": "heart-shaped eyes, blushing, dreamy smile",
    "dizzy": "dizzy spiral eyes, wobbling",
    "disgusted": "disgusted face, tongue out, leaning away",
    "in-pain": "wincing in pain, eyes squeezed shut, gritted teeth",
    "sleepy": "sleepy, yawning, eyes half closed",
    "whispering": "leaning in, hand by the mouth, whispering",
    "cheering": "cheering with both arms raised in a V",
    "proud": "hands on hips, chin up, proud smile",
    "sobbing": "covering the face with both hands, sobbing",
    "nervous": "fidgeting hands in front of the chest, nervous face",
    "panicking": "both hands on the head, panicking",
    "facepalm": "one hand over the face, exasperated",
    "covering-mouth": "one hand over the mouth, surprised",
    "holding-head": "both hands holding the head, in pain or despair",
    "shivering": "arms wrapped around the body, shivering",
    "scheming": "rubbing hands together, scheming grin",
    "fist-pump": "pumping one fist in the air",
    "hands-up": "both hands raised in surrender",
    "explaining": "explaining with one open hand",
    "presenting": "presenting something with an open palm",
    "pointing-self": "pointing at their own chest",
    "counting": "counting on the fingers",
    "scolding": "wagging a finger, scolding",
    "shouting": "hands cupped around the mouth, shouting",
    "beckoning": "beckoning someone to come closer",
    "stop-gesture": "holding up a palm: stop",
    "waving": "waving hello",
    "nodding": "nodding in agreement",
    "shaking-head": "shaking the head: no",
    "shrugging": "shrugging, palms up",
    "listening": "hand cupped behind the ear, listening",
    "on-phone": "holding something to the ear",
    "open-arms": "arms wide open in welcome",
    "clapping": "clapping happily",
    "hands-on-hips": "hands on the hips",
    "arms-crossed": "arms crossed, unimpressed",
    "saluting": "saluting",
    "praying": "palms pressed together, praying",
    "crouching": "crouching low",
    "looking-around": "looking left and right",
    "slumped": "slumped, exhausted",
    "sneaking": "sneaking on tiptoe",
    "tiptoeing": "tiptoeing carefully",
    "jumping": "hopping up and down",
    "dancing": "dancing",
    "stomping": "stomping angrily",
    "punching": "throwing a punch",
    "stretching": "stretching both arms up",
    "yawning": "yawning, one arm stretched up",
    "sighing": "sighing, shoulders dropping",
    "victory": "both arms raised in victory",
    "flying": "wings spread or flying through the air",
    "riding": "holding on tightly while riding on a mount",
    "climbing": "reaching up and climbing",
    "eating": "eating happily",
    "carrying": "carrying a heavy load with both arms",
    "swimming": "swimming through water",
    "falling": "falling through the air, arms flailing",
    "crawling": "crawling low on the ground",
    "hanging": "hanging by the hands",
    "sleeping": "asleep lying down",
    "dead": "lying still, eyes closed",
    "hugging": "arms open in a warm hug",
}


POSES.update({k: v for k, v in VOCAB["postures"].items() if k not in POSES})
POSES.update({k: v for k, v in VOCAB["uses"].items() if k not in POSES})
POSES["four-legs"] = "an animal standing on all fours"


def ascii_fold(s: str) -> str:
    """'Tấm' → 'tam' — tolerant matching of speaker/cast names written with or without diacritics."""
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    return re.sub(r"\s+", " ", "".join(c for c in s if unicodedata.category(c) != "Mn")).strip().lower()


@dataclass
class Character:
    name: str  # Vietnamese name, used verbatim as `speaker` and `cast.who` ("Tấm", "Dì ghẻ")
    look: str  # fixed appearance in English (outfit + colours, hair, accessories)
    gender: str = "female"
    age: str = "adult"
    voice: str = ""  # VieNeu preset; empty = auto from gender/age
    pitch: float = 0.0  # 0 = from age (stories.toml [voice].pitch)
    kit: dict | None = None  # vector character-kit Spec (studio/src/puppet/Character.tsx); None = AI-drawn sprites
    crowd: bool = False  # a group (villagers, soldiers, an army): drawn as a crowd of many figures, never one alone
    same_as: str = ""  # the SAME person at another age ("Niu Tơn lúc về già" → "Niu Tơn"): face + hair come from that kit
    tag: str = ""  # name plate on first appearance: "23 tuổi", "thầy hiệu trưởng" (shown as "<name> · <tag>")


# Names that are a group of people / animals, not one person — auto-marked as crowds.
CROWD_WORDS = re.compile(r"\b(dan lang|dan chung|nguoi dan|nguoi lang|quan|linh|binh|nghia quan|dam|doan|bay|dan|lu|toan|ca lang)\b")
LEADER_WORDS = re.compile(r"\b(tuong|vua|chua|su gia|than|ba|ong|co|anh|chi|me|cha|thu linh|chu tuong|tu lenh|doi truong)\b")


# short group words checked WITH their diacritics: folded, "dan" / "bay" / "lu" are also given names (Đan, Bảy, Lữ)
CROWD_SHORT = re.compile(r"(?:^|\s)(dân|đám|đoàn|bầy|lũ|toán|quân|lính|binh)(?:\s|$)")


def is_crowd_name(name: str) -> bool:
    k = ascii_fold(name)
    if LEADER_WORDS.search(k):
        return False
    long_hit = re.search(r"\b(dan lang|dan chung|nguoi dan|nguoi lang|nghia quan|ca lang)\b", k)
    return bool(long_hit or CROWD_SHORT.search(name.lower()))


@dataclass
class Place:
    id: str  # short slug ("kitchen", "village-well")
    look: str  # English, the place only, no people
    colors: str = ""  # English: this place's own dominant colours ("deep indigo night, warm lantern orange")
    light: str = ""  # English: time of day / weather / light ("grey drizzle at dawn")
    set: dict | str | None = None  # vector backdrop (bg_mode "vector"): {mode, pieces: [{kind, x, d}], …}, or "<story>:<place>" to borrow one; None = composed from look


@dataclass
class CastMember:
    who: str = NARRATOR  # NARRATOR or a character name
    pose: str = "standing"  # POSES key or a short custom English pose
    at: str = "center"
    action: str = "idle"
    pose_after: str = ""  # switch to this pose on the hit
    to: str = ""  # walks to this slot during the line
    act: str = ""  # interaction (ACTS) with the character `with_`
    with_: str = ""
    holding: str = ""  # item in hand (ITEMS); for give: the item given; for take / snatch: the item taken
    on: str = ""  # id of the scene prop they sit / lie / hang on or climb
    sit_as: str = ""  # the body keeps this posture (sitting, lying…) while `pose` is what the hands do (2026-12-15)


@dataclass
class Beat:
    id: str
    speaker: str  # NARRATOR or a character name
    line: str  # Vietnamese, what is spoken
    shot: str = "medium"
    place: str = ""  # Place.id; empty = mood background
    mood: str = "warm"
    cast: list[CastMember] = field(default_factory=list)
    object: str = ""  # insert shots: the object (English)
    emotion: str = "normal"
    pause: bool = False  # dramatic pause before this line (punchline)
    camera: str = "static"
    effect: str = "none"
    hit: str = ""  # phrase inside `line`: when spoken, action / pose_after / punch / effect fire
    vocal: str = ""  # the line as voiced, with VieNeu cues ("[cười]", "[thở dài]") the written line leaves out; "" = line
    transition: str = "auto"
    props: list[dict] = field(default_factory=list)  # set pieces in the scene: {"id", "kind" (PROPS), "at" (slot)}
    # The character this line is about (whose words the narrator reports / who acts); gestures on screen while the
    # narrator speaks. Empty = the first non-crowd character in the cast.
    focus: str = ""
    # What the line is about, drawn as a card (SHOW_KINDS); {} = none
    show: dict = field(default_factory=dict)
    # Optional spooky sound effect key (used only by kind = "ghost" stories)
    sfx: str = ""
    # an empty place on screen (a `> cảnh trống` line): nobody is shown, not even who stays in the scene
    empty: bool = False
    # the first line after an `@place` line: a new scene starts here even in the same place (who was there is gone)
    new_scene: bool = False
    # sounds the script asks for on this line (`~` in a plain script): [{"key", "at": words of the line, "" = the hit}]
    sounds: list[dict] = field(default_factory=list)
    # `~ nhạc <mood>` / `~ tắt nhạc` in a plain script: the Short's music changes mood here ("off": silent this line)
    music: str = ""
    # cuts INSIDE the line (`> cận thùng gạo @vơi đi`): from the first of those words on, the picture becomes this beat
    # (same voice, same place; its own shot / cast / object). Roblox-story trend, 2026-12-19: "chuyển cảnh nhanh mà khớp
    # với nội dung nó kể" — each picture shows what is being said at that moment
    cuts: list["Beat"] = field(default_factory=list)
    cut_at: str = ""  # on a cut: the words of the parent line it starts at


@dataclass
class Chapter:
    title: str
    beats: list[Beat]


@dataclass
class Short:
    title: str
    beats: list[Beat]
    description: str = ""
    hashtags: list[str] = field(default_factory=list)


@dataclass
class StoryScript:
    title: str  # YouTube title
    source: str  # "Tấm Cám — truyện cổ tích Việt Nam"
    chapters: list[Chapter]
    characters: list[Character] = field(default_factory=list)
    places: list[Place] = field(default_factory=list)
    description: str = ""
    hashtags: list[str] = field(default_factory=list)
    short: Short | None = None
    # Thumbnail text + who/where: {top, big, quote, place, hero: {who, pose, label}, villain: {who, pose, label}} (all optional).
    thumb: dict = field(default_factory=dict)
    # Storytelling recipe {hook, spine, tone, ending, motif} — rotated across stories so no two videos feel alike.
    craft: dict = field(default_factory=dict)
    # Art direction of THIS story's world, in English: {world: era + region + architecture / nature, mood: the feel of the
    # pictures, colors: the story's overall colour script}. Every story gets its own; missing → stories.toml rotation.
    art: dict = field(default_factory=dict)
    fixes: list[str] = field(default_factory=list, repr=False, compare=False)

    # ── views ──
    def long_beats(self) -> list[Beat]:
        return [b for c in self.chapters for b in c.beats]

    def all_beats(self) -> list[Beat]:
        return self.long_beats() + (self.short.beats if self.short else [])

    def word_count(self) -> int:
        return sum(spoken_len(b.line) for b in self.long_beats())

    def short_word_count(self) -> int:
        return sum(spoken_len(b.line) for b in self.short.beats) if self.short else 0

    def character(self, name: str) -> Character | None:
        k = ascii_fold(name)
        return next((c for c in self.characters if ascii_fold(c.name) == k), None)

    def place(self, pid: str) -> Place | None:
        return next((p for p in self.places if p.id == pid), None)

    # ── io ──
    def to_json(self) -> str:
        d = asdict(self)
        d.pop("fixes", None)
        for c in d.get("characters") or []:
            for k in ("same_as", "tag"):
                if not c.get(k):
                    c.pop(k, None)
        beats = [b for c in d["chapters"] for b in c["beats"]] + (d["short"]["beats"] if d.get("short") else [])
        for b in beats:
            if not b.get("props"):
                b.pop("props", None)
            if not b.get("show"):
                b.pop("show", None)
            if not b.get("sfx"):
                b.pop("sfx", None)
            for m in b["cast"]:
                m["with"] = m.pop("with_")
                for k in ("to", "act", "with", "holding", "on", "sit_as"):  # staging fields only when used
                    if not m[k]:
                        m.pop(k)
        return json.dumps(d, ensure_ascii=False, indent=1) + "\n"

    def save(self, path: Path) -> None:
        tmp = path.with_suffix(".tmp")
        tmp.write_text(self.to_json(), encoding="utf-8")
        tmp.replace(path)

    @staticmethod
    def load(path: Path) -> "StoryScript":
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            raise StoryError(f"{path.name}: JSON lỗi ở dòng {e.lineno}: {e.msg}") from e
        return StoryScript.from_dict(raw)

    @staticmethod
    def from_dict(raw: dict) -> "StoryScript":
        if not isinstance(raw, dict):
            raise StoryError("kịch bản phải là một object JSON")
        fixes: list[str] = []

        characters: list[Character] = []
        for i, c in enumerate(raw.get("characters") or []):
            if not isinstance(c, dict) or not str(c.get("name", "")).strip() or not str(c.get("look", "")).strip():
                continue
            name = str(c["name"]).strip()
            if ascii_fold(name) in (NARRATOR, "the narrator", "nguoi ke", "nguoi ke chuyen"):
                fixes.append(f"bỏ nhân vật '{name}' (người kể đã có tạo hình cố định)")
                continue
            gender = str(c.get("gender", "female")).strip().lower()
            gender = {"nam": "male", "nữ": "female", "nu": "female"}.get(gender, gender)
            if gender not in GENDERS:
                fixes.append(f"{name}: gender '{gender}' → 'female'")
                gender = "female"
            age = str(c.get("age", "adult")).strip().lower()
            if age not in AGES:
                fixes.append(f"{name}: age '{age}' → 'adult'")
                age = "adult"
            try:
                pitch = float(c.get("pitch") or 0)
            except (TypeError, ValueError):
                pitch = 0.0
            crowd = c.get("crowd")
            crowd = is_crowd_name(name) if crowd is None else bool(crowd)
            kit = c.get("kit") if isinstance(c.get("kit"), dict) else None
            if kit is not None:
                kit = clean_kit(kit, name, gender, age, fixes)
            characters.append(Character(name, str(c["look"]).strip(), gender, age, str(c.get("voice") or "").strip(), pitch, kit=kit, crowd=crowd,
                                        same_as=str(c.get("same_as") or "").strip(), tag=str(c.get("tag") or "").strip()))
        link_ages(characters, fixes)

        places: list[Place] = []
        for p in raw.get("places") or []:
            if isinstance(p, dict) and str(p.get("id", "")).strip() and str(p.get("look", "")).strip():
                pid = re.sub(r"[^a-z0-9-]+", "-", ascii_fold(str(p["id"]))).strip("-")
                places.append(Place(pid, str(p["look"]).strip(), str(p.get("colors") or "").strip(), str(p.get("light") or "").strip(),
                                    p["set"] if isinstance(p.get("set"), (dict, str)) else None))

        script = StoryScript(
            title=_req(raw, "title", ""),
            source=str(raw.get("source", "")).strip(),
            chapters=[],
            characters=characters,
            places=places,
            description=str(raw.get("description", "")).strip(),
            hashtags=[str(h).lstrip("#") for h in raw.get("hashtags") or [] if str(h).strip()],
            thumb=raw["thumb"] if isinstance(raw.get("thumb"), dict) else {},
            craft=raw["craft"] if isinstance(raw.get("craft"), dict) else {},
            art={k: str(v).strip() for k, v in raw["art"].items() if str(v).strip()} if isinstance(raw.get("art"), dict) else {},
            fixes=fixes,
        )
        raw_chapters = raw.get("chapters")
        if not isinstance(raw_chapters, list) or not raw_chapters:
            raise StoryError("chapters: cần ít nhất 1 chương")
        n = 0
        for ci, ch in enumerate(raw_chapters):
            if not isinstance(ch, dict):
                raise StoryError(f"chapters[{ci}]: expected object")
            beats = []
            for bi, b in enumerate(ch.get("beats") or []):
                n += 1
                beats.append(_beat(b, f"b{n:03d}", f"chapters[{ci}].beats[{bi}]", script))
            if not beats:
                raise StoryError(f"chapters[{ci}]: chương không có câu nào")
            script.chapters.append(Chapter(str(ch.get("title") or f"Chương {ci + 1}").strip(), beats))

        sh = raw.get("short")
        if isinstance(sh, dict) and sh.get("beats"):
            beats = [_beat(b, f"s{k + 1:02d}", f"short.beats[{k}]", script) for k, b in enumerate(sh["beats"])]
            script.short = Short(
                title=str(sh.get("title") or script.title).strip(),
                beats=beats,
                description=str(sh.get("description", "")).strip(),
                hashtags=[str(h).lstrip("#") for h in sh.get("hashtags") or [] if str(h).strip()],
            )
        else:
            fixes.append("chưa có phần short — video short sẽ không được làm")
        return script


def _req(d: dict, k: str, p: str) -> str:
    v = d.get(k)
    if not isinstance(v, str) or not v.strip():
        raise StoryError(f"{p}.{k}: thiếu hoặc rỗng".lstrip("."))
    return v.strip()


def _pick(value, allowed, default, label: str, fixes: list[str]) -> str:
    v = str(value if value not in (None, "") else default).strip().lower()
    if v not in allowed:
        fixes.append(f"{label} '{v}' → '{default}'")
        return default
    return v


def _who(name: str, script: StoryScript) -> str | None:
    """Canonical speaker/cast id: a declared character's exact name, NARRATOR, or None (unknown)."""
    c = script.character(name)
    if c:
        return c.name
    k = ascii_fold(name)
    if k in (NARRATOR, "the narrator", "nguoi ke", "nguoi ke chuyen", "toi", "me", "hero", "the hero"):
        return NARRATOR
    return None


def _beat(b, bid: str, p: str, script: StoryScript) -> Beat:
    if not isinstance(b, dict):
        raise StoryError(f"{p}: expected object")
    fixes = script.fixes
    line = _req(b, "line", p) if "line" in b else _req(b, "narration", p)
    speaker = _who(str(b.get("speaker") or NARRATOR), script)
    if speaker is None:
        fixes.append(f"{bid}: speaker '{b.get('speaker')}' chưa khai báo → người kể")
        speaker = NARRATOR
    shot = _pick(b.get("shot"), SHOTS, "medium", f"{bid}: shot", fixes)
    place = re.sub(r"[^a-z0-9-]+", "-", ascii_fold(str(b.get("place") or ""))).strip("-")
    if place and place != NARRATOR_ROOM and not script.place(place):
        fixes.append(f"{bid}: place '{place}' chưa khai báo → nền cảm xúc")
        place = ""
    cast: list[CastMember] = []
    for k, c in enumerate((b.get("cast") or [])[:5] if isinstance(b.get("cast"), list) else []):
        if isinstance(c, str):
            c = {"who": c}
        if not isinstance(c, dict):
            continue
        who = _who(str(c.get("who") or NARRATOR), script)
        if who is None:
            fixes.append(f"{bid}.cast[{k}]: '{c.get('who')}' chưa khai báo — bỏ")
            continue
        act = str(c.get("act") or "").strip().lower()
        if act and act not in ACTS:
            fixes.append(f"{bid}.cast[{k}]: act '{act}' không có — bỏ")
            act = ""
        partner = _who(str(c.get("with") or ""), script) if str(c.get("with") or "").strip() else ""
        if act and not partner:
            fixes.append(f"{bid}.cast[{k}]: act '{act}' thiếu \"with\" hợp lệ — bỏ")
            act = ""
        item = str(c.get("holding") or "").strip().lower()
        if item and item not in ITEMS:
            fixes.append(f"{bid}.cast[{k}]: holding '{item}' không có — bỏ")
            item = ""
        to = str(c.get("to") or "").strip().lower()
        to = SLOT_ALIASES.get(to, to)
        if to and to not in TO_SLOTS:
            fixes.append(f"{bid}.cast[{k}]: to '{to}' → bỏ")
            to = ""
        cast.append(CastMember(
            who=who,
            pose=str(c.get("pose") or "standing").strip(),
            at=_pick(SLOT_ALIASES.get(str(c.get("at") or "").strip().lower(), c.get("at")), CAST_SLOTS, "center", f"{bid}.cast[{k}].at", fixes),
            action=_pick(c.get("action"), ACTIONS, "idle", f"{bid}.cast[{k}].action", fixes),
            pose_after=str(c.get("pose_after") or "").strip(),
            to=to, act=act, with_=partner or "", holding=item, on=str(c.get("on") or "").strip(),
            sit_as=str(c.get("sit_as") or "").strip(),
        ))  # fmt: skip
    props = []
    for k, pr in enumerate(b.get("props") or [] if isinstance(b.get("props"), list) else []):
        if not isinstance(pr, dict):
            continue
        kind = re.sub(r"[\s_]+", "-", str(pr.get("kind") or "").strip().lower())  # "plastic stool" → "plastic-stool"
        if kind not in PROPS:
            fixes.append(f"{bid}.props[{k}]: '{kind}' không có — bỏ")
            continue
        props.append({"id": str(pr.get("id") or kind).strip(), "kind": kind,
                      "at": _pick(pr.get("at"), SLOTS, "center", f"{bid}.props[{k}].at", fixes),
                      **({"burning": True} if pr.get("burning") else {}), **({"back": True} if pr.get("back") else {})})
    seen = script.__dict__.setdefault("_props_by_place", {})  # props declared earlier in the same place stay in the scene
    if place and "~" not in bid:  # a thing put in for one cut inside a line (`> cận basin @…`) does not stay in the room
        seen.setdefault(place, {}).update({p["id"]: p for p in props})
    scene_props = list(seen.get(place, {}).values()) if place else props
    for m in cast:
        if m.on and not any(p["id"] == m.on or p["kind"] == m.on for p in scene_props):
            if _who(m.on, script) and _who(m.on, script) != NARRATOR:  # riding an animal character
                m.on = _who(m.on, script)
                continue
            if m.on in PROPS:  # "on": "bed" with no declared bed: put one where they are
                props.append({"id": m.on, "kind": m.on, "at": m.at})
            else:
                fixes.append(f"{bid}: '{m.who}' on '{m.on}' — không có đồ vật này trong props, bỏ")
                m.on = ""
    obj = str(b.get("object") or "").strip()
    if shot == "insert" and not obj:
        fixes.append(f"{bid}: cảnh cận đồ vật nhưng thiếu object → medium")
        shot = "medium"
    if shot == "quote":
        cast = []
    if shot == "closeup" and not cast:
        cast = [CastMember(who=speaker, pose="talking")]
    show = _show(b.get("show"), bid, fixes)
    raw_hit = str(b.get("hit") or "").strip()
    hit = resolve_anchor(raw_hit, line, "") if raw_hit else ""
    if raw_hit and hit != raw_hit:
        fixes.append(f"{bid}: hit '{raw_hit}' → " + (f"'{hit}'" if hit else "đầu câu"))
    raw_sfx = re.sub(r"[\s_]+", "-", str(b.get("sfx") or "").strip().lower()).strip("-")
    sfx_val = GHOST_SFX_ALIASES.get(raw_sfx, raw_sfx) if raw_sfx else ""
    if sfx_val and sfx_val != "none" and sfx_val not in GHOST_SFX:
        fixes.append(f"{bid}: sfx '{raw_sfx}' không có — bỏ")
        sfx_val = ""
    return Beat(
        id=bid,
        speaker=speaker,
        line=line,
        shot=shot,
        place=place,
        mood=_pick(b.get("mood"), MOODS, "warm", f"{bid}: mood", fixes),
        cast=cast,
        object=obj,
        emotion=_pick(b.get("emotion"), EMOTIONS, "normal", f"{bid}: emotion", fixes),
        pause=bool(b.get("pause")),
        camera=_pick(b.get("camera"), CAMERAS, "static", f"{bid}: camera", fixes),
        effect=_pick(b.get("effect"), EFFECTS, "none", f"{bid}: effect", fixes),
        hit=hit,
        vocal=str(b.get("vocal") or ""),
        transition=_pick(b.get("transition"), TRANSITIONS, "auto", f"{bid}: transition", fixes),
        focus=_who(str(b.get("focus") or ""), script) or "" if str(b.get("focus") or "").strip() else "",
        props=props,
        show=show,
        sfx=sfx_val,
        empty=bool(b.get("empty")),
        new_scene=bool(b.get("new_scene")),
        sounds=[{"key": str(s.get("key")), "at": str(s.get("at") or "")} for s in (b.get("sounds") or []) if isinstance(s, dict) and s.get("key")],
        music=str(b.get("music") or ""),
        cuts=[_beat({**b, **c, "cuts": [], "hit": "", "sounds": [], "music": "", "new_scene": False, "vocal": ""}, f"{bid}~{k + 1}", f"{p}.cuts[{k}]", script)
              for k, c in enumerate(b.get("cuts") or []) if isinstance(c, dict) and str(c.get("cut_at") or "").strip()],
        cut_at=str(b.get("cut_at") or ""),
    )

_HEX = re.compile(r"^#[0-9a-fA-F]{6}$")


def clean_kit(kit: dict, name: str, gender: str, age: str, fixes: list[str]) -> dict:
    """An AI-written character kit made safe to draw: every field the puppet needs is there and every value is one the
    kit can draw (prompt.KIT_SHELF); anything else falls back to the name's stable default look, noted in `fixes`."""
    from .art import _fallback_kit
    from .prompt import KIT_SHELF

    if kit.get("animal"):
        return {k: v for k, v in kit.items() if k in ("animal", "color", "accent") and isinstance(v, str)}
    base = _fallback_kit(name, gender == "female", age)
    out: dict = {}
    bad: list[str] = []

    def one(field: str, allowed, val):
        if val in allowed:
            return val
        if val not in (None, ""):
            bad.append(f"{field} '{val}'")
        return None

    def color(v, default):
        return v if isinstance(v, str) and _HEX.match(v) else default

    out["build"] = one("build", KIT_SHELF["builds"], kit.get("build")) or base["build"]
    if kit.get("skin") and _HEX.match(str(kit["skin"])):
        out["skin"] = kit["skin"]
    hair = kit.get("hair")
    hair = {"style": hair} if isinstance(hair, str) else hair if isinstance(hair, dict) else {}
    out["hair"] = {"style": one("hair", [*KIT_SHELF["hairs"], "fluffy", "messy"], hair.get("style")) or base["hair"]["style"],
                   "color": color(hair.get("color"), base["hair"]["color"])}
    for part, shelf in (("top", "tops"), ("bottom", "bottoms")):
        v = kit.get(part)
        v = {"kind": v} if isinstance(v, str) else v if isinstance(v, dict) else {}
        b = base[part]
        o = {"kind": one(part, KIT_SHELF[shelf], v.get("kind")) or b["kind"]}
        o["main" if part == "top" else "color"] = color(v.get("main" if part == "top" else "color"), b.get("main" if part == "top" else "color"))
        for extra in ("shade", "trim", "under"):
            if part == "top" and isinstance(v.get(extra), str) and _HEX.match(v[extra]):
                o[extra] = v[extra]
        if part == "top" and "trim" not in o and b.get("trim"):
            o["trim"] = b["trim"]
        out[part] = o
    out["feet"] = one("feet", KIT_SHELF["feet"], kit.get("feet")) or base["feet"]
    for field, shelf in (("face", "faces"), ("nose", "noses"), ("eyes", "eyes"), ("browStyle", "brows"), ("neck", "necks"), ("bag", "bags")):
        if v := one(field, KIT_SHELF[shelf], kit.get(field)):
            out[field] = v
        elif field in base:
            out[field] = base[field]
    if v := one("head", KIT_SHELF["heads"], kit.get("head")):
        out["head"] = v
        if kit.get("headColor") and _HEX.match(str(kit["headColor"])):
            out["headColor"] = kit["headColor"]
    if v := one("glasses", ("round", "square"), kit.get("glasses")):
        out["glasses"] = v
    beard = kit.get("beard")
    beard = {"style": beard} if isinstance(beard, str) else beard if isinstance(beard, dict) else None
    if beard and (st := one("beard", KIT_SHELF["beards"], beard.get("style"))):
        out["beard"] = {"style": st, "color": color(beard.get("color"), out["hair"]["color"])}
    marks = [m for m in (kit.get("marks") or []) if m in KIT_SHELF["marks"]] if isinstance(kit.get("marks"), list) else []
    if marks:
        out["marks"] = marks
    for k in ("neckColor", "bagColor", "eyeColor", "brows"):
        if isinstance(kit.get(k), str) and _HEX.match(kit[k]):
            out[k] = kit[k]
    if bad:
        fixes.append(f"{name}: kit không vẽ được {', '.join(bad)} → dùng mặc định")
    return out


def link_ages(chars: list[Character], fixes: list[str]) -> None:
    """One person at two ages is ONE face: "Niu Tơn lúc về già" takes face + hair shape from "Niu Tơn" (declared or guessed by
    name), turning grey when older. Men never get hair / clothes that read as a woman's."""
    by = {ascii_fold(c.name): c for c in chars}
    for c in chars:
        if c.gender == "male" and isinstance(c.kit, dict) and not c.kit.get("animal"):
            hair = c.kit.get("hair") if isinstance(c.kit.get("hair"), dict) else None
            if hair and hair.get("style") in FEMININE_HAIR:
                fixes.append(f"{c.name}: tóc '{hair['style']}' trông như nữ → '{FEMININE_HAIR[hair['style']]}'")
                c.kit["hair"] = {**hair, "style": FEMININE_HAIR[hair["style"]]}
            top = c.kit.get("top") if isinstance(c.kit.get("top"), dict) else None
            if top and top.get("kind") in ("dress", "yem", "tu_than"):
                fixes.append(f"{c.name}: áo '{top['kind']}' là đồ nữ → 'robe'")
                c.kit["top"] = {**top, "kind": "robe"}
    for c in chars:
        if c.crowd:
            continue
        if not c.same_as:  # guess: a longer name that starts with another character's name
            k = ascii_fold(c.name)
            base = next((o for kk, o in by.items() if o is not c and not o.crowd and k.startswith(kk + " ") and o.gender == c.gender), None)
            if base:
                c.same_as = base.name
                fixes.append(f"{c.name}: cùng một người với '{base.name}' → dùng chung khuôn mặt")
        base = by.get(ascii_fold(c.same_as)) if c.same_as else None
        if c.same_as and (base is None or base is c):
            fixes.append(f"{c.name}: same_as '{c.same_as}' không có — bỏ")
            c.same_as, base = "", None
        if base and isinstance(base.kit, dict) and isinstance(c.kit, dict) and not base.kit.get("animal"):
            same = {k: base.kit[k] for k in ("face", "nose", "eyes", "browStyle", "skin", "eyeColor") if k in base.kit}
            kit = {**c.kit, **same}
            hair = dict(base.kit.get("hair") or {}) or dict(kit.get("hair") or {})
            older = AGES.index(c.age) > AGES.index(base.age) if c.age in AGES and base.age in AGES else False
            if older and c.age == "old":
                hair["color"] = "#D9D6CF"
                kit["marks"] = sorted(set(kit.get("marks") or []) | {"wrinkles"})
                if "beard" in base.kit:
                    kit["beard"] = {**base.kit["beard"], "color": "#D9D6CF"}
            elif "beard" in base.kit and "beard" not in c.kit and c.age != "child":
                kit["beard"] = base.kit["beard"]
            if kit.get("beard") in (None, "none", {}) or (isinstance(kit.get("beard"), dict) and kit["beard"].get("style") == "none"):
                kit.pop("beard", None)  # "beard": "none" = this age is clean-shaven (a teenager before the moustache)
            if hair:
                kit["hair"] = hair
            c.kit = kit


def _elem(v) -> dict | None:
    if isinstance(v, str) and v.strip():
        v = {"text": v}
    if not isinstance(v, dict):
        return None
    e = {k: str(v[k]).strip()[:40] for k in ("item", "text", "label") if str(v.get(k) or "").strip()}
    if e.get("item") and not _showable(e["item"]):
        e.pop("item")
    return e or None


def _showable(k: str) -> bool:
    return k in ITEMS or k in PROPS or k in DIAGRAMS


def _show(v, bid: str, fixes: list[str]) -> dict:
    """Validate a `show` card; anything unusable is dropped (with a note) rather than drawn wrong."""
    if not isinstance(v, dict) or not v:
        return {}
    kind = str(v.get("kind") or "").strip().lower()
    if kind not in SHOW_KINDS:
        fixes.append(f"{bid}: show kind '{kind}' không có — bỏ")
        return {}
    out: dict = {"kind": kind}
    lab = str(v.get("label") or "").strip()[:60]
    if lab:
        out["label"] = lab
    if kind == "item":
        it = re.sub(r"[\s_]+", "-", str(v.get("item") or "").strip().lower())
        if not _showable(it):
            fixes.append(f"{bid}: show item '{it}' không có trong thư viện — bỏ")
            return {}
        out["item"] = it
    elif kind == "diagram":
        name = str(v.get("name") or "").strip().lower()
        if name not in DIAGRAMS:
            fixes.append(f"{bid}: diagram '{name}' không có — bỏ")
            return {}
        out["name"] = name
    elif kind == "number":
        txt = str(v.get("text") or "").strip()[:14]
        if not txt:
            return {}
        out["text"] = txt
    elif kind in ("compare", "cause"):
        a, b2 = (_elem(v.get("left")), _elem(v.get("right"))) if kind == "compare" else (_elem(v.get("from")), _elem(v.get("to")))
        if not a or not b2:
            fixes.append(f"{bid}: show {kind} thiếu một vế — bỏ")
            return {}
        out.update({"left": a, "right": b2} if kind == "compare" else {"from": a, "to": b2})
        if kind == "compare":
            out["sign"] = str(v.get("sign") or "vs").strip() if str(v.get("sign") or "vs").strip() in ("vs", "=", "≠", "≈", ">", "<") else "vs"
    elif kind == "timeline":
        pts = [{"text": str(p.get("text") or "").strip()[:12], "label": str(p.get("label") or "").strip()[:24]}
               for p in v.get("points") or [] if isinstance(p, dict) and str(p.get("text") or "").strip()][:5]
        if len(pts) < 2:
            fixes.append(f"{bid}: timeline cần ít nhất 2 mốc — bỏ")
            return {}
        out["points"] = pts
        at = v.get("at")
        out["at"] = at if isinstance(at, int) and 0 <= at < len(pts) else len(pts) - 1
    elif kind == "list":
        items = [str(x).strip()[:60] for x in v.get("items") or [] if str(x).strip()][:4]
        if not items:
            return {}
        out["items"] = items
        if str(v.get("title") or "").strip():
            out["title"] = str(v["title"]).strip()[:30]
    elif kind == "quote":
        txt = str(v.get("text") or "").strip()[:160]
        if not txt:
            return {}
        out["text"] = txt
        if str(v.get("by") or "").strip():
            out["by"] = str(v["by"]).strip()[:30]
    return out
