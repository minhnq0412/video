"""script.json — the human-reviewed contract between the LLM and the production steps.

Stdlib only (shared by every venv). Validation errors carry a JSON path so the reviewer
knows exactly which line to fix.
"""

from __future__ import annotations

import json
import re
from dataclasses import asdict, dataclass, field
from pathlib import Path

SLOTS = ("top-left", "top-right", "center-left", "center-right", "bottom-left", "bottom-right", "center")
CAMERAS = ("zoom-in", "zoom-out", "pan-left", "pan-right", "static")

_SLOT_ALIASES = {
    "": "top-left",
    "middle": "center",
    "middle-center": "center",
    "center-center": "center",
    "left": "center-left",
    "middle-left": "center-left",
    "mid-left": "center-left",
    "left-center": "center-left",
    "left-middle": "center-left",
    "right": "center-right",
    "middle-right": "center-right",
    "mid-right": "center-right",
    "right-center": "center-right",
    "right-middle": "center-right",
    "top": "top-left",
    "top-center": "top-left",
    "top-middle": "top-left",
    "upper-center": "top-left",
    "upper-left": "top-left",
    "left-top": "top-left",
    "upper-right": "top-right",
    "right-top": "top-right",
    "bottom": "bottom-left",
    "bottom-center": "bottom-left",
    "bottom-middle": "bottom-left",
    "lower-center": "bottom-left",
    "lower-left": "bottom-left",
    "left-bottom": "bottom-left",
    "lower-right": "bottom-right",
    "right-bottom": "bottom-right",
}


def resolve_slot(raw: object) -> str:
    """Normalize common AI slot variants (e.g. 'top-center', 'middle-left') into SLOTS."""
    s = re.sub(r"[-_\s]+", "-", str(raw or "").strip().lower()).strip("-")
    if s in SLOTS:
        return s
    if s in _SLOT_ALIASES:
        return _SLOT_ALIASES[s]
    if "bottom" in s or "lower" in s:
        return "bottom-right" if "right" in s else "bottom-left"
    if "top" in s or "upper" in s:
        return "top-right" if "right" in s else "top-left"
    if "right" in s:
        return "center-right"
    if "left" in s:
        return "center-left"
    if "center" in s or "middle" in s:
        return "center"
    return "top-left"


class ScriptError(ValueError):
    pass


# ── label anchors: forgiving match (anchors only time a pop-in; never reject a script over them) ──
_NUMBER_WORDS = {
    "không": "0", "một": "1", "hai": "2", "ba": "3", "bốn": "4", "tư": "4", "năm": "5", "sáu": "6",
    "bảy": "7", "tám": "8", "chín": "9", "mười": "10",
}


def _anchor_tokens(s: str) -> list[str]:
    import unicodedata

    s = unicodedata.normalize("NFC", s.lower())
    toks = re.findall(r"[\w%]+", s)
    return [_NUMBER_WORDS.get(t, t) for t in toks]


def resolve_anchor(anchor: str, narration: str, label_text: str) -> str:
    """Return the narration phrase to time the label on ("" = pop at beat start).
    Tries: exact → token match (case/punctuation/number-word insensitive) → label text →
    longest common run of ≥ 2 words."""
    if anchor and anchor.lower() in narration.lower():
        return anchor
    words = re.findall(r"\S+", narration)
    ntoks = [_anchor_tokens(w) for w in words]
    flat = [(i, tok) for i, ts in enumerate(ntoks) for tok in ts]

    def find(phrase: str) -> str | None:
        target = _anchor_tokens(phrase)
        if not target:
            return None
        seq = [tok for _, tok in flat]
        for k in range(len(seq) - len(target) + 1):
            if seq[k : k + len(target)] == target:
                first, last = flat[k][0], flat[k + len(target) - 1][0]
                return " ".join(words[first : last + 1])
        return None

    for cand in (anchor, label_text):
        hit = find(cand) if cand else None
        if hit:
            return hit
    # longest common contiguous run between anchor and narration (≥ 2 tokens)
    target = _anchor_tokens(anchor)
    seq = [tok for _, tok in flat]
    best = (0, -1)
    for i in range(len(seq)):
        for j in range(len(target)):
            n = 0
            while i + n < len(seq) and j + n < len(target) and seq[i + n] == target[j + n]:
                n += 1
            if n > best[0]:
                best = (n, i)
    if best[0] >= 2:
        first, last = flat[best[1]][0], flat[best[1] + best[0] - 1][0]
        return " ".join(words[first : last + 1])
    return ""


@dataclass
class Label:
    text: str  # Vietnamese overlay text, <= ~4 words
    anchor: str  # phrase inside the beat's narration; label pops when it is spoken
    slot: str = "top-left"


@dataclass
class Beat:
    id: str
    narration: str  # spoken Vietnamese (1–2 sentences, ~5–10 s)
    image_prompt: str  # English scene description (style is added automatically)
    camera: str = "zoom-in"
    labels: list[Label] = field(default_factory=list)


@dataclass
class Section:
    id: str
    title: str  # red uppercase title, short
    subtitle: str  # handwritten hook line
    beats: list[Beat] = field(default_factory=list)


@dataclass
class Character:
    """A recurring story character. `name` is how image prompts refer to them (English, e.g.
    "the little prince"); `look` is the ONE fixed appearance injected into every image they appear in."""

    name: str
    look: str


@dataclass
class Script:
    book_title: str
    book_author: str
    video_title: str
    sections: list[Section]
    description: str = ""  # YouTube/TikTok caption
    hashtags: list[str] = field(default_factory=list)
    characters: list[Character] = field(default_factory=list)
    # Auto-repairs applied while loading (e.g. label anchors) — shown to the user, never serialised.
    fixes: list[str] = field(default_factory=list, repr=False, compare=False)

    # ---- helpers -----------------------------------------------------------
    def beats(self) -> list[tuple[Section, Beat]]:
        return [(s, b) for s in self.sections for b in s.beats]

    def word_count(self) -> int:
        return sum(len(b.narration.split()) for _, b in self.beats())

    def to_json(self) -> str:
        d = asdict(self)
        d.pop("fixes", None)
        return json.dumps(d, ensure_ascii=False, indent=2) + "\n"

    def save(self, path: Path) -> None:
        tmp = path.with_suffix(".tmp")
        tmp.write_text(self.to_json(), encoding="utf-8")
        tmp.replace(path)

    @staticmethod
    def load(path: Path) -> "Script":
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            raise ScriptError(f"{path}: invalid JSON at line {e.lineno}: {e.msg}") from e
        return Script.from_dict(raw)

    @staticmethod
    def from_dict(raw: dict) -> "Script":
        def req(d: dict, k: str, p: str, typ: type = str):
            v = d.get(k)
            if not isinstance(v, typ) or (typ is str and not v.strip()):
                raise ScriptError(f"{p}.{k}: expected non-empty {typ.__name__}")
            return v.strip() if typ is str else v

        sections: list[Section] = []
        ids: set[str] = set()
        fixes: list[str] = []
        for i, s in enumerate(req(raw, "sections", "", list)):
            sp = f"sections[{i}]"
            beats: list[Beat] = []
            for j, b in enumerate(req(s, "beats", sp, list)):
                bp = f"{sp}.beats[{j}]"
                bid = req(b, "id", bp)
                if not re.fullmatch(r"[a-z0-9_-]+", bid):
                    raise ScriptError(f"{bp}.id: use [a-z0-9_-] only")
                if bid in ids:
                    raise ScriptError(f"{bp}.id: duplicate '{bid}'")
                ids.add(bid)
                narration = req(b, "narration", bp)
                camera = b.get("camera", "zoom-in")
                if camera not in CAMERAS:
                    raise ScriptError(f"{bp}.camera: expected one of {CAMERAS}")
                labels = []
                for k, lab in enumerate(b.get("labels") or []):
                    lp = f"{bp}.labels[{k}]"
                    text = req(lab, "text", lp)
                    raw_slot = lab.get("slot", "top-left")
                    slot = resolve_slot(raw_slot)
                    if slot != raw_slot:
                        fixes.append(f"{bid}: nhãn «{text}» — slot '{raw_slot}' → '{slot}'")
                    raw_anchor = str(lab.get("anchor") or "").strip()
                    anchor = resolve_anchor(raw_anchor, narration, text)
                    if anchor != raw_anchor:
                        fixes.append(f"{bid}: nhãn «{text}» — '{raw_anchor}' → " + (f"'{anchor}'" if anchor else "hiện ở đầu cảnh"))
                    labels.append(Label(text=text, anchor=anchor, slot=slot))
                if len(labels) > 3:
                    raise ScriptError(f"{bp}.labels: max 3 labels per beat (readability)")
                beats.append(Beat(bid, narration, req(b, "image_prompt", bp), camera, labels))
            sections.append(
                Section(id=req(s, "id", sp), title=req(s, "title", sp), subtitle=s.get("subtitle", "").strip(), beats=beats)
            )
        if not sections:
            raise ScriptError("sections: empty")
        characters: list[Character] = []
        seen_names: set[str] = set()
        for i, c in enumerate(raw.get("characters") or []):
            cp = f"characters[{i}]"
            if not isinstance(c, dict):
                raise ScriptError(f"{cp}: expected object")
            name, look = req(c, "name", cp), req(c, "look", cp)
            key = name.lower()
            if key in seen_names:
                raise ScriptError(f"{cp}.name: duplicate '{name}'")
            if "narrator" in key:
                fixes.append(f"bỏ nhân vật '{name}' (người kể chuyện đã có tạo hình cố định sẵn)")
                continue
            seen_names.add(key)
            characters.append(Character(name=name, look=look))
        return Script(
            book_title=req(raw, "book_title", ""),
            book_author=req(raw, "book_author", ""),
            video_title=req(raw, "video_title", ""),
            sections=sections,
            description=raw.get("description", ""),
            hashtags=list(raw.get("hashtags") or []),
            characters=characters,
            fixes=fixes,
        )


# JSON Schema handed to the LLM as a tool input schema (keeps output structurally valid).
LLM_TOOL_SCHEMA: dict = {
    "type": "object",
    "required": ["book_title", "book_author", "video_title", "description", "hashtags", "characters", "sections"],
    "properties": {
        "book_title": {"type": "string"},
        "book_author": {"type": "string"},
        "video_title": {"type": "string", "description": "Hook title, Vietnamese, <= 70 chars"},
        "description": {"type": "string", "description": "Vietnamese post caption, 2–4 sentences"},
        "hashtags": {"type": "array", "items": {"type": "string"}, "maxItems": 8},
        "characters": {
            "type": "array",
            "maxItems": 10,
            "items": {
                "type": "object",
                "required": ["name", "look"],
                "properties": {
                    "name": {"type": "string", "description": "English name used verbatim in image_prompt"},
                    "look": {"type": "string", "description": "fixed appearance, English"},
                },
            },
        },
        "sections": {
            "type": "array",
            "minItems": 4,
            "maxItems": 12,
            "items": {
                "type": "object",
                "required": ["id", "title", "subtitle", "beats"],
                "properties": {
                    "id": {"type": "string", "pattern": "^s[0-9]{2}$"},
                    "title": {"type": "string", "description": "UPPERCASE Vietnamese, <= 5 words"},
                    "subtitle": {"type": "string", "description": "Handwritten hook line, <= 9 words"},
                    "beats": {
                        "type": "array",
                        "minItems": 2,
                        "items": {
                            "type": "object",
                            "required": ["id", "narration", "image_prompt", "camera", "labels"],
                            "properties": {
                                "id": {"type": "string", "pattern": "^s[0-9]{2}b[0-9]{2}$"},
                                "narration": {"type": "string"},
                                "image_prompt": {"type": "string"},
                                "camera": {"type": "string", "enum": list(CAMERAS)},
                                "labels": {
                                    "type": "array",
                                    "maxItems": 3,
                                    "items": {
                                        "type": "object",
                                        "required": ["text", "anchor", "slot"],
                                        "properties": {
                                            "text": {"type": "string"},
                                            "anchor": {"type": "string"},
                                            "slot": {"type": "string", "enum": list(SLOTS)},
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    },
}
