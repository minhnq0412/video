"""Clip backdrops drawn like the stories' ([image] bg_mode = "vector" in clips.toml, user 2026-12-10): a beat's `scene`
→ a BgSet the studio draws (studio/src/story/VectorBg.tsx, plus studio/src/clip/SpecialBg.tsx for the places the prop
library has no pieces for: inside the body, outer space, under water, a plain explainer studio). No AI picture.

Clips are present-day and mostly about health, so rooms are modern and dressed by room type (bedroom, kitchen, clinic,
emergency room…) from the shared prop library; the story composer (stories/vectorbg.py) gives shell, colours, floor and
outdoor places. The same scene text in two clips gets two different looks (the seed carries the clip's slug), and
<clips>/_bgsets.json keeps the last fingerprints so new clips do not repeat recent backdrops."""

from __future__ import annotations

import hashlib
import json
import random
import re
from pathlib import Path

from ..stories.vectorbg import KINDS, compose, fingerprint

# bump when clip_set() changes in a way cached backdrops (work/bgsets.json) should pick up
VERSION = 2
# present-day Vietnam: keeps the composer off ancestral altars, water jars and scrolls in a city flat
WORLD = "present-day modern Vietnam, a modern city apartment today"


def _has(pat: str, s: str) -> bool:
    return re.search(pat, s, re.I) is not None


# ── inside the body ──────────────────────────────────────────────────────────────────────────────────────────────────────
# (pattern, organ) — most specific first; organ names are drawn by SpecialBg.tsx
ORGANS = [
    (r"\bknee|joint|bone", "joint"), (r"kidney", "kidney"), (r"liver", "liver"), (r"\bheart\b|\bchest\b", "heart"),
    (r"brain|\bskull|\bhead\b", "brain"), (r"lung|airway|bronch", "lung"), (r"stomach", "stomach"),
    (r"intestin|\bgut\b|bowel", "intestine"), (r"throat|oesophag|esophag|gullet", "throat"), (r"muscle", "muscle"),
    (r"nerve|lymph|tubes like", "nerve"), (r"bloodstream|blood vessel|\bveins?\b|arter", "blood"), (r"\bcells?\b", "cells"),
    (r"blood", "blood"), (r"skin|pore", "skin"),
]
BODY = re.compile(r"\b(?:inside (?:a |an |the )?(?:cartoon )?(?:human|person'?s|body|his|her|your)|inside the body|human body|"
                  r"bloodstream|blood vessel|trong cơ thể)\b", re.I)


def _body(scene: str, rnd: random.Random) -> dict:
    organ = next((o for pat, o in ORGANS if _has(pat, scene)), "blood")
    return {"mode": "body", "organ": organ, "seed": rnd.randrange(1000), "glow": rnd.choice([-1, 1]), "pal": rnd.randrange(3)}


# ── special places ───────────────────────────────────────────────────────────────────────────────────────────────────────
def _special(scene: str, rnd: random.Random) -> dict | None:
    s = scene.lower()
    if BODY.search(s):
        return _body(s, rnd)
    if _has(r"outer space|\bspace\b(?! station airlock)|orbit|vũ trụ|starfield", s) and not _has(r"airlock|inside a space station", s):
        return {"mode": "space", "seed": rnd.randrange(1000), "earth": _has(r"earth|trái đất", s), "pal": rnd.randrange(3)}
    if _has(r"under ?water|undersea|coral reef|seabed|sea floor|ocean floor|đáy biển", s):
        return {"mode": "sea", "seed": rnd.randrange(1000), "pal": rnd.randrange(3)}
    if _has(r"giant (?:cartoon )?close-?up|as big as|macro|presentation room|comparison studio|scientific .*studio|diagram|"
            r"chart on the wall|plain (?:coloured |colored )?background|explainer", s):
        return {"mode": "studio", "seed": rnd.randrange(1000), "pal": rnd.randrange(6), "night": _has(r"dark|night", s)}
    return None


# ── modern rooms, dressed by room type ───────────────────────────────────────────────────────────────────────────────────
# (pattern, [back-wall pieces…]) — most specific first; the first 4 that exist are used, high pieces can take the middle
ROOMS: list[tuple[str, list[str]]] = [
    (r"emergency|\bwards?\b|hospital room|cardiology|intensive care|\bicu\b|cấp cứu",
     ["patient-monitor", "iv-stand", "medicine-cabinet", "hospital-screen", "wall-clock", "air-conditioner"]),
    (r"x-?ray", ["xray-box", "hospital-screen", "medicine-cabinet", "wall-clock"]),
    (r"hyperbaric|pressure chamber|vacuum chamber|airlock",
     ["patient-monitor", "server-rack", "laboratory-bench", "wall-clock"]),
    (r"library|thư viện", ["bookshelf", "bookcase2", "library-table", "window", "wall-clock"]),
    (r"sleep (?:lab|research|clinic)|laborator|\blab\b|research",
     ["laboratory-bench", "patient-monitor", "computer", "server-rack", "filing-cabinet", "wall-clock"]),
    (r"dermatolog|clinic|consultation|doctor'?s|examination|phòng khám",
     ["doctor-desk", "medicine-cabinet", "hospital-screen", "potted-plant", "wall-clock", "xray-box"]),
    (r"pharmacy|drugstore|nhà thuốc", ["pharmacy-counter", "medicine-cabinet", "convenience-shelf", "potted-plant", "wall-clock"]),
    (r"lecture|exam hall|classroom|school|lớp học", ["blackboard", "teacher-desk", "wall-clock", "window", "bulletin-board", "classroom-desks"]),
    (r"bathroom|toilet|restroom|nhà tắm|phòng tắm",
     ["bath-mirror-cabinet", "hand-basin", "towel-rail", "shower", "washing-machine", "toilet"]),
    (r"kitchen|bếp|counter", ["kitchen-counter", "fridge", "range-hood-stove", "dish-rack", "rice-cooker-table", "window"]),
    (r"dining|phòng ăn", ["dish-cupboard", "fridge", "wall-clock", "window-curtains", "sideboard", "potted-plant"]),
    (r"living room|lounge|phòng khách", ["sofa2", "tv-cabinet", "wall-tv", "floor-lamp", "potted-plant", "bookcase2", "air-conditioner"]),
    (r"student|study|desk piled|homework", ["desk", "bookshelf", "window-curtains", "wall-calendar", "floor-lamp", "wardrobe"]),
    (r"bedroom|phòng ngủ", ["wardrobe", "nightstand", "window-curtains", "dresser", "floor-lamp", "air-conditioner", "wall-picture"]),
    (r"office|văn phòng", ["desk-pc-dual", "filing-cabinet", "water-cooler", "window-blinds", "potted-plant"]),
    (r"\bgym\b|fitness", ["treadmill", "gym-weights", "exercise-bike", "boxing-bag", "standing-mirror"]),
    (r"caf[eé]|coffee shop|quán cà phê", ["coffee-machine-counter", "cafe-table", "wall-picture", "potted-plant", "bar-stools"]),
    (r"supermarket|convenience store|grocery|siêu thị", ["convenience-shelf", "drinks-fridge", "supermarket-checkout", "convenience-shelf"]),
]
HIGH = {"wall-clock", "wall-calendar", "wall-picture", "window", "window-curtains", "window-blinds", "wall-tv", "air-conditioner", "xray-box",
        "bath-mirror-cabinet", "towel-rail", "bulletin-board", "blackboard", "wall-shelf", "wall-shelf-books"}
# backdrop pieces no present-day room has (the meaning-based fallback brings them in now and then)
OUT_OF_PLACE = {"kayak", "swimming-pool", "moon-rocks", "church-pew", "ancestral-altar", "water-jar", "wall-scroll", "rainbow", "stepping-stones",
                "mine-props", "barrel", "exam-booth", "cloud-castle", "olympus-cloud", "pirate-ship", "steam-train", "big-moon", "satellite-dish", "wall-map", "lotus-lamp", "banner", "wood-stove", "winnowing-basket", "hearth", "clay-stove"}
MODERN_FILL = ["wall-clock", "potted-plant", "window-curtains", "wall-picture", "floor-lamp", "air-conditioner", "bookcase2"]


def _room(scene: str, base: dict, rnd: random.Random) -> dict:
    """A present-day room: the composer's shell / colours / floor, modern style, pieces chosen for the room type."""
    s = dict(base)
    s["style"] = "modern"
    s.pop("door", None)  # a 9:16 frame: a door in the middle of the back wall stands right behind the hero's head
    if s.get("shell") in (None, "timber", "hut", "vault", "bare"):
        s["shell"] = rnd.choice(["plaster", "plaster", "garret"]) if _has(r"small|tiny|attic|student", scene) else "plaster"
        s["paper"] = s.get("paper") or rnd.choice(["plain", "stripes", "dots"])
        s["trim"] = s.get("trim") or rnd.choice(["#8E6A48", "#6E8A7A", "#B89A78", "#5E6E86", "#C8B8A0", "#E8E0D0"])
    if s.get("wallKind") not in ("plain", "paper"):
        s["wallKind"] = "plain"
    if _has(r"hospital|clinic|emergency|pharmacy|lab|x-?ray|bathroom|toilet|hyperbaric|chamber|airlock", scene):
        s["floorKind"] = "tiles"
        s["rugShape"] = "none"
    elif _has(r"wood(?:en)? floor|parquet|floorboards", scene):
        s["floorKind"] = "boards"
    elif _has(r"tiled floor|tiles", scene):
        s["floorKind"] = "tiles"
    elif s.get("floorKind") in ("earth", "flags", "tatami"):
        s["floorKind"] = rnd.choice(["tiles", "boards"])
    rule = next((ks for pat, ks in ROOMS if _has(pat, scene)), None)
    have = [p["kind"] for p in base.get("pieces", []) if p["kind"] not in OUT_OF_PLACE]
    pool = [k for k in (rule or []) if k in KINDS]
    named = [k for k in pool if any(len(w) > 3 and re.search(rf"\b{w}", scene, re.I) for w in k.split("-") if w not in ("wall", "table", "stand"))]
    first = (named + [k for k in pool if k not in named])[:2]  # what the scene names, else the two pieces that say what room it is
    rest = [k for k in pool if k not in first]
    rnd.shuffle(rest)
    ks = first + rest
    for k in have + MODERN_FILL:  # top up with what the composer found, then plain modern decor
        if len(ks) >= 6:
            break
        if k in KINDS and k not in ks and (not rule or k in HIGH or k in ("potted-plant", "floor-lamp")):
            ks.append(k)
    side = [k for k in ks if k not in HIGH][:2] + [k for k in ks if k in HIGH][:2]
    side += [k for k in ks if k not in side][: max(0, 4 - len(side))]
    rnd.shuffle(side)
    if rule:  # the room-defining piece stands at one side, not hidden behind the cast in the middle
        side.sort(key=lambda k: k not in first)
    slots = [0.12, 0.88, 0.3, 0.7]
    corner = int(s.get("corner") or 0)
    if corner:
        slots = [0.85, 0.66, 0.42] if corner < 0 else [0.15, 0.34, 0.58]
    s["pieces"] = [{"kind": k, "x": round(x + rnd.uniform(-0.02, 0.02), 3), "d": 0} for k, x in zip(side, slots)]
    mid = next((k for k in ks if k in HIGH and k not in side), None)
    if mid and not s.get("door") and not corner:
        s["pieces"].append({"kind": mid, "x": round(0.5 + rnd.uniform(-0.02, 0.02), 3), "d": 0})
    return s


# outdoor places of present-day clips: (pattern, overrides, pieces) — pieces stand between the horizon and the cast
OUTS: list[tuple[str, dict, list[str]]] = [
    (r"balcony|ban công", {"farKind": "city", "groundKind": "paved"}, ["washing-line", "plant-stand", "potted-plant", "bonsai"]),
    (r"marathon|race route|running track|closed road", {"farKind": "city", "groundKind": "paved"},
     ["street-food-table", "road-barrier", "big-tree", "traffic-cone", "apartment-block"]),
    (r"boat deck|on a boat|dive boat|ship deck", {"farKind": "sea", "groundKind": "paved"}, ["lifebuoy-post", "pier", "sailboat", "rope-coil"]),
    (r"trench|chiến hào", {"farKind": "hills", "groundKind": "dirt", "cloudy": True}, ["sandbags", "barbed-fence", "sandbags", "dead-tree"]),
]
OUTDOOR_WORDS = r"\b(balcony|street|alley|road|garden|park|yard|meadow|field|beach|sea|ocean|river|path|deck|route|trench|forest|mountain)\b"


def clip_set(scene: str, seed: str) -> dict:
    """One clip scene (English) → BgSet."""
    rnd = random.Random(int(hashlib.md5(f"clip:{seed}".encode()).hexdigest()[:8], 16))
    sp = _special(scene, rnd)
    if sp:
        return sp
    room = any(_has(pat, scene) for pat, _ in ROOMS)
    head = re.split(r"[:,]", scene, maxsplit=1)[0]  # "A small bright pharmacy: …" — the place is named before the colon
    if room and not _has(OUTDOOR_WORDS, head):
        base = compose("inside a modern room. " + scene, seed, WORLD)  # a pharmacy / bathroom / lab is a room
        return _room(scene, base, rnd)
    base = compose(scene, seed, WORLD)
    if base.get("mode") == "in" and base.get("style") not in ("cabin", "cockpit"):
        return _room(scene, base, rnd)
    if base.get("mode") == "out":
        base["pieces"] = [p for p in base.get("pieces", []) if p["kind"] not in OUT_OF_PLACE]
        for pat, over, ks in OUTS:
            if _has(pat, scene):
                base.update(over)
                ks = [k for k in ks if k in KINDS]
                xs = [0.12, 0.86, 0.32, 0.66, 0.5]
                base["pieces"] = [{"kind": k, "x": round(x + rnd.uniform(-0.03, 0.03), 3), "d": round(rnd.uniform(0.2, 0.6), 2)} for k, x in zip(ks, xs)]
                base.pop("path", None)
                break
    return base


def _fp(s: dict) -> str:
    if s.get("mode") in ("body", "space", "sea", "studio"):
        return f"{s['mode']}|{s.get('organ', '')}|{s.get('pal', '')}"
    return fingerprint(s)


def scene_key(scene: str) -> str:
    return re.sub(r"\W+", " ", scene.lower()).strip()


def add_vector_sets(d: Path, beats: list, out_beats: list[dict]) -> None:
    """Every beat gets the backdrop of its scene (one per distinct scene text in the clip). <clip>/work/bgsets.json keeps them
    (a re-render draws the same pictures); <clips>/_bgsets.json remembers recent fingerprints so a new clip's bedroom is not
    the last clip's bedroom."""
    own_p, lib_p = d / "work" / "bgsets.json", d.parent / "_bgsets.json"
    own = json.loads(own_p.read_text(encoding="utf-8")) if own_p.exists() else {}
    lib = json.loads(lib_p.read_text(encoding="utf-8")) if lib_p.exists() else {"recent": []}
    recent = [f for f in lib.get("recent", []) if f]
    sets: dict[str, dict] = {}
    for b, o in zip(beats, out_beats):
        key = scene_key(b.scene)
        if key not in sets:
            kept = own.get(key)
            if kept and kept.get("v") == VERSION:
                sets[key] = kept["set"]
            else:
                s = clip_set(b.scene, f"{d.name}:{len(sets)}")
                for k in range(1, 8):  # avoid the backdrops the last clips used
                    if _fp(s) not in recent[-24:]:
                        break
                    s = clip_set(b.scene, f"{d.name}:{len(sets)}:{k}")
                recent.append(_fp(s))
                own[key] = {"scene": b.scene, "set": s, "v": VERSION}
                sets[key] = s
        o["bgSet"] = sets[key]
    own = {k: v for k, v in own.items() if k in sets}
    own_p.parent.mkdir(parents=True, exist_ok=True)
    own_p.write_text(json.dumps(own, ensure_ascii=False, indent=1), encoding="utf-8")
    lib["recent"] = recent[-60:]
    lib_p.write_text(json.dumps(lib, ensure_ascii=False, indent=1), encoding="utf-8")


def carry_props(beats: list, out_beats: list[dict]) -> None:
    """Set pieces stay in their scene like the stories' (stories/cli.py keep_stage): a bed declared on one beat is still there
    on the next beats of the same scene. (No pruning: the vector rooms here never draw a bed / table themselves.)"""
    key = None
    have: dict[str, dict] = {}
    for b, o in zip(beats, out_beats):
        k = scene_key(b.scene)
        if k != key:
            key, have = k, {}
        for pr in o.get("props") or []:
            have[pr["id"]] = pr
        o["props"] = list(have.values())
