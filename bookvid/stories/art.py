"""Pictures for stories. Only three kinds of drawing, each made once and reused everywhere:

- place backgrounds (no people): one per declared place, 16:9 for the long video (+ 9:16 if the Short uses it)
- character sprites: one per (who, pose) full body, and one per (who, pose) face for close-ups — cut out
- objects for insert shots — cut out

Mood backgrounds, chapter title cards, paper grain and halftone are drawn by Remotion, not by the model.
Sprites/objects live in a shared library (stories/_sprites/) keyed by the full prompt hash, so the narrator's
"shocked" face is drawn exactly once across every story.
"""

from __future__ import annotations

import hashlib
import json
import logging
import re
import shutil
from pathlib import Path

from . import StoryError
from .schema import NARRATOR, NARRATOR_ROOM, POSES, Beat, StoryScript

log = logging.getLogger("bookvid.story")

FILL = 0.85  # full-body figures fill ~85% of the canvas height (asked for in sprite_style)
HORIZONTAL = re.compile(r"\b(lying|lies|lay|asleep on the floor|collapsed|face down|on (his|her|the) back)\b", re.I)


def one(s: str) -> str:
    return " ".join(s.split())


def pose_text(pose: str) -> str:
    return POSES.get(pose.strip().lower(), pose.strip())


def design(cfg: dict, script: StoryScript, who: str) -> str:
    if who == NARRATOR:
        return one(cfg["image"]["narrator"])
    c = script.character(who)
    return one(c.look) if c else who


def _key(prompt: str, w: int, h: int, steps) -> str:
    return hashlib.sha1(f"{prompt}|{w}x{h}|{steps}".encode()).hexdigest()[:16]


# ── what each beat needs ────────────────────────────────────────────────────
def is_page(b: Beat) -> bool:
    """The narrator alone commenting in a studio overlay (desk+monitor, parchment note, compare, chalkboard).
    If the beat explicitly sets a custom host room `place` (anything other than "" or "narrator-room"),
    render it as a normal room scene so varied AI-drawn host rooms accumulate in the shared library."""
    if b.shot in ("insert", "quote") or not b.cast or any(m.who != NARRATOR for m in b.cast):
        return False
    if b.place and b.place != NARRATOR_ROOM:
        return False
    return b.shot == "closeup" or b.place in ("", NARRATOR_ROOM)


def sprite_kind(b: Beat) -> str:
    # Never a giant face filling the screen: every shot uses small full-body figures standing in a scene.
    return "body"


def uses_place(b: Beat) -> bool:
    return bool(b.place) and not is_page(b)


_ANIMAL_RULES: list[tuple[re.Pattern, str]] = [
    (re.compile(r"\b(phượng hoàng|chim thần|phoenix|hạc|crane)\b", re.I), "phoenix"),
    (re.compile(r"\b(gà|vịt|ngỗng|rooster|chicken|duck|goose)\b", re.I), "rooster"),
    (re.compile(r"\b(chim|cò|quạ|đại bàng|cú|vẹt|công|bird|crow|eagle|owl|parrot)\b", re.I), "bird"),
    (re.compile(r"\b(cá|fish)\b", re.I), "fish"),
    (re.compile(r"\b(hổ|cọp|báo|tiger|leopard)\b", re.I), "tiger"),
    (re.compile(r"\b(gấu|bear)\b", re.I), "bear"),
    (re.compile(r"\b(cáo|sói|fox|wolf)\b", re.I), "fox"),
    (re.compile(r"\b(chó|cún|dog)\b", re.I), "dog"),
    (re.compile(r"\b(mèo|cat)\b", re.I), "cat"),
    (re.compile(r"\b(ngựa|horse)\b", re.I), "horse"),
    (re.compile(r"\b(trâu|bò|buffalo|ox|cow)\b", re.I), "buffalo"),
    (re.compile(r"\b(lợn|heo|pig|boar)\b", re.I), "pig"),
    (re.compile(r"\b(dê|cừu|goat|sheep)\b", re.I), "goat"),
    (re.compile(r"\b(hươu|nai|deer)\b", re.I), "deer"),
    (re.compile(r"\b(voi|elephant)\b", re.I), "elephant"),
    (re.compile(r"\b(rùa|ba ba|turtle|tortoise)\b", re.I), "turtle"),
    (re.compile(r"\b(ếch|cóc|frog|toad)\b", re.I), "frog"),
    (re.compile(r"\b(cua|tôm|crab|shrimp)\b", re.I), "crab"),
    (re.compile(r"\b(rồng|rắn|thuồng luồng|dragon|snake)\b", re.I), "dragon"),
    (re.compile(r"\b(thỏ|rabbit|hare)\b", re.I), "rabbit"),
    (re.compile(r"\b(khỉ|vượn|monkey|ape)\b", re.I), "monkey"),
    (re.compile(r"\b(chuột|mouse|rat)\b", re.I), "mouse"),
]


def resolve_kit(script: StoryScript, who: str) -> dict | None:
    """Return explicit character kit, or auto-infer an Animal / human kit so AI never draws character sprites."""
    if who == NARRATOR:
        return None
    c = script.character(who)
    if c and c.kit:
        return c.kit
    text = f"{who} {c.look if c else ''}"
    for pat, kind in _ANIMAL_RULES:
        if pat.search(text):
            return {"animal": kind}
    return _fallback_kit(who, bool(c and c.gender == "female"), c.age if c else "adult")


def _fallback_kit(who: str, female: bool, age: str) -> dict:
    """A human kit for a character the script gave none: varied by a hash of the name (stable across re-runs),
    so two kit-less characters never come out as the same stamped villager."""
    import hashlib
    h = int(hashlib.sha1(who.encode("utf-8")).hexdigest(), 16)

    def pick(seq, salt):
        return seq[(h >> (salt * 5)) % len(seq)]
    old, child = age == "old", age == "child"
    if female:
        build = "oldwoman" if old else "girl" if child else "woman"
        hairs = ["white_long", "updo", "tucked", "scarf"] if old else ["two_buns", "pigtails", "braid", "bob"] if child else \
            ["bun_f", "long", "braid", "long_wavy", "ponytail", "updo", "hime", "wavy", "scarf"]
    else:
        build = "old" if old else "boy" if child else pick(["adult", "adult", "big", "thin", "fat"], 1)
        hairs = ["white_long", "receding", "bald", "topknot"] if old else ["tuft", "spiky", "short", "buzz"] if child else \
            ["short", "topknot", "side_part", "curly", "spiky", "man_bun", "wavy", "buzz", "receding"]
    hair_cols = ["#CCCCCC", "#E8E4DC", "#9A958E"] if old else ["#28272D", "#3B2A20", "#5A3A24", "#1E1A1A", "#6B4A2E"]
    tops = [("tunic", "#7B5E47", "#4A382B"), ("short_shirt", "#5F7A5A", "#3A4C37"), ("ba_ba", "#8A6E52", "#55432F"),
            ("tunic", "#6A5A7E", "#423852"), ("shirt", "#9C5B3F", "#5E3726"), ("sweater", "#4F6A80", "#31434F"),
            ("tunic", "#A08A4E", "#625430"), ("short_shirt", "#7E4E4E", "#4E3030")]
    kind, main, trim = pick(tops, 2)
    if female and kind in ("shirt", "sweater"):
        kind = pick(["tu_than", "ao_dai", "ba_ba"], 3)
    kit = {
        "build": build,
        "hair": {"style": pick(hairs, 4), "color": pick(hair_cols, 5)},
        "top": {"kind": kind, "main": main, "trim": trim},
        "bottom": {"kind": "skirt" if female else pick(["pants", "rolled", "pants"], 6), "color": pick(["#2E2825", "#3A342C", "#4A4038", "#2A2E34"], 7)},
        "feet": pick(["bare", "sandals", "clogs"], 8),
        "face": pick(["round", "chubby", "long", "square", "pointed"], 9),
        "nose": pick(["none", "button", "button", "round", "long", "hook"], 10),
        "eyes": pick(["small", "normal", "normal", "big"], 11),
        "browStyle": pick(["pill", "thin", "bushy", "angled", "straight"], 12),
    }
    marks = ["wrinkles"] if old else []
    if h % 5 == 0:
        marks.append(pick(["freckles", "mole", "bags", "scar"], 13))
    if marks:
        kit["marks"] = marks
    if not female and not child and (old or h % 3 == 0):
        kit["beard"] = {"style": pick(["long", "full", "goatee", "moustache", "stubble"], 14), "color": kit["hair"]["color"]}
    if h % 4 == 0:
        kit["head"] = pick(["kerchief", "non_la", "straw_hat"] if female else ["non_la", "straw_hat", "headband", "beanie"], 15)
    return kit


def uses_kit(script: StoryScript, who: str) -> bool:
    """Every character (human, crowd, and animal) uses a vector puppet kit — never AI-drawn sprites."""
    return who == NARRATOR or resolve_kit(script, who) is not None


def sprite_jobs(cfg: dict, script: StoryScript, beats: list[Beat]) -> dict[tuple, dict]:
    """(kind, who, pose) / ("object", text, "") → {prompt, w, h}. kind ∈ body | face | object."""
    ic = cfg["image"]
    out: dict[tuple, dict] = {}
    for b in beats:
        if b.shot in ("quote", "insert"):
            continue
        members = b.cast[:1] if b.shot == "closeup" else b.cast
        for m in members:
            if uses_kit(script, m.who):  # drawn live as a vector puppet: no picture to generate
                continue
            for pose in (m.pose, m.pose_after):
                if not pose:
                    continue
                if sprite_kind(b) == "face":
                    p = f"{one(ic['face_style'])} Character: {design(cfg, script, m.who)}. Expression: {pose_text(pose)}."
                    out[("face", m.who, pose)] = {"prompt": p, "w": int(ic["face_size"]), "h": int(ic["face_size"])}
                else:
                    style = one(ic["sprite_style"])
                    w, h = int(ic["sprite_width"]), int(ic["sprite_height"])
                    if HORIZONTAL.search(pose_text(pose)):
                        style = style.replace("filling about 85% of the image height", "lying horizontally across the wide image, filling about 85% of the image width")
                        w, h = h, w
                    p = f"{style} Character: {design(cfg, script, m.who)}. Pose and expression: {pose_text(pose)}."
                    out[("body", m.who, pose)] = {"prompt": p, "w": w, "h": h}
    return out


def ensure_sprites(d: Path, cfg: dict, script: StoryScript, beats: list[Beat], lib: Path, run_images, run_cutouts,
                   redraw: set[tuple] = frozenset()) -> dict[tuple, dict]:
    """Draw + cut out what's missing; copy into public/sprites/. → {job key: {src, w, h, canvas}}.
    `redraw` = job keys to draw again with a new seed (same library key, bumped variant)."""
    jobs = sprite_jobs(cfg, script, beats)
    if not jobs:
        return {}
    lib.mkdir(parents=True, exist_ok=True)
    idx_path = lib / "index.json"
    index = json.loads(idx_path.read_text(encoding="utf-8")) if idx_path.exists() else {}
    steps = cfg["image"]["steps"]
    draw, cut, keys = [], [], {}
    for jk, j in jobs.items():
        key = _key(j["prompt"], j["w"], j["h"], steps)
        keys[jk] = key
        raw = lib / f"{key}.png"
        variant = int(index.get(key, {}).get("variant", 0))
        if jk in redraw:
            variant += 1
            for suffix in (".png", ".alpha.png", ".cut.png"):
                (lib / f"{key}{suffix}").unlink(missing_ok=True)
            index.setdefault(key, {})["variant"] = variant
            index[key].pop("size", None)
        seed = int(key[:8], 16) if not variant else int(hashlib.sha1(f"{key}|v{variant}".encode()).hexdigest()[:8], 16)
        if not raw.exists():
            draw.append({"id": f"{jk[0]}:{jk[1]}/{jk[2]}"[:60], "prompt": j["prompt"], "seed": seed % 2**31,
                         "out": str(raw), "size": (j["w"], j["h"])})  # fmt: skip
        if not (lib / f"{key}.cut.png").exists() or "size" not in index.get(key, {}):
            cut.append({"id": key, "src": str(raw), "out": str(lib / f"{key}.alpha.png"), "trim_out": str(lib / f"{key}.cut.png"), "method": "key"})
            index[key] = {"kind": jk[0], "who": jk[1], "pose": jk[2], "prompt": j["prompt"], "variant": variant}
    log.info("nhân vật & đồ vật: %d hình (%d có sẵn, vẽ mới %d)", len(jobs), len(jobs) - len(draw), len(draw))
    for size in sorted({it["size"] for it in draw}):
        group = [{k: v for k, v in it.items() if k != "size"} for it in draw if it["size"] == size]
        run_images(group, size[0], size[1], f"sprite_jobs_{size[0]}x{size[1]}.json")
    if cut:
        for ev in run_cutouts(cut, "sprite_cut_jobs.json"):
            if "size" in ev:
                index[ev["id"]].update(size=ev["size"], canvas=ev["canvas"], coverage=ev["coverage"])
                if ev["coverage"] < 0.03:
                    log.warning("  %s %s: tách nền gần như rỗng — thử vẽ lại", index[ev["id"]]["who"], index[ev["id"]]["pose"])
        idx_path.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    pub = d / "public" / "sprites"
    pub.mkdir(parents=True, exist_ok=True)
    res = {}
    for jk, key in keys.items():
        meta = index.get(key, {})
        src = lib / f"{key}.cut.png"
        if not src.exists() or "size" not in meta:
            raise StoryError(f"thiếu hình {jk} — chạy lại")
        dst = pub / f"{key}.png"
        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
            shutil.copy2(src, dst)
        res[jk] = {"src": f"sprites/{key}.png", "w": meta["size"][0], "h": meta["size"][1], "canvas": meta["canvas"], "key": key}
    return res


INDOOR = re.compile(r"\b(inside|interior|indoors?|room|study)\b", re.I)
NATURE_WEATHER = re.compile(r"\b(storm|stormy|lightning|thunder|rain|rainy|ocean|sea|sky|clouds|aerial|mountain|forest|cave|cavern|island|fire|burning|river|lake|waterfall)\b", re.I)


def setting_hint(look: str) -> str:
    """Tell the model plainly whether it is a room, nature/weather, or an outdoor courtyard/street."""
    if INDOOR.search(look):
        return "A straight-on frontal interior of a room: flat wall backdrop with simple framed details, shelves or furniture aligned horizontally, wide flat floor in the lower third."
    if NATURE_WEATHER.search(look):
        return ("A full-bleed 2D vector-cartoon nature or weather backdrop matching the exact atmosphere (NO walls, NO stone railings, NO courtyard, NO buildings unless named): "
                "dramatic sky, clouds, rain, lightning, ocean waves, or natural terrain filling the frame cleanly.")
    return ("A straight-on frontal outdoor architectural or landscape backdrop: pale sky above, clear horizontal midground structure (walls, railings, fences, roofs or mountains), "
            "and a wide clean flat ground/courtyard running to the bottom edge. No window frame around the scene.")


TIME_OF_DAY = re.compile(r"\b(night|midnight|dusk|dawn|sunset|sunrise|twilight|evening|morning|noon|midday|moon\w*|candle\w*|"
                         r"lamp ?light|torch\w*|storm\w*|overcast|fog\w*|mist\w*|rain\w*|snow\w*|dark)\b", re.I)


def _rank(seq: list, salt: str) -> list:
    return sorted(seq, key=lambda x: hashlib.sha1(f"{salt}|{x}".encode()).hexdigest())


def story_palette(d: Path, cfg: dict) -> str:
    """One colour palette per story, the one least recently used by the other stories (so two videos never share a look).
    [image] palette in story.toml forces one; without [image] palettes (market tracks) nothing is added."""
    ic = cfg["image"]
    pals = list(ic.get("palettes") or [])
    if ic.get("palette"):
        return str(ic["palette"])
    if not pals:
        return ""
    f = d / "public" / "bg" / "look.json"
    if f.exists():
        got = json.loads(f.read_text(encoding="utf-8")).get("palette", "")
        if got in pals:
            return got
    others = sorted((p for p in d.parent.glob("*/public/bg/look.json") if p.parent.parent.parent != d),
                    key=lambda p: p.stat().st_mtime, reverse=True)
    recent = [json.loads(p.read_text(encoding="utf-8")).get("palette", "") for p in others]
    age = {pal: (recent.index(pal) if pal in recent else len(recent) + 1) for pal in pals}
    pick = max(_rank(pals, d.name), key=lambda pal: age[pal])  # never used → oldest use; ties: per-story order
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps({"palette": pick}, ensure_ascii=False), encoding="utf-8")
    return pick


def place_dressing(cfg: dict, script: StoryScript, slug: str, palette: str = "") -> dict[str, str]:
    """place id → viewpoint + light + its own colour tint. Views, lights and tints rotate in the order places first
    appear, so two scenes in a row never look alike; the story's palette (least recently used) starts the tint rotation.
    A place whose description already names its light keeps it."""
    ic = cfg["image"]
    views, lights = list(ic.get("views") or []), list(ic.get("lights") or [])
    pals = list(ic.get("palettes") or [])
    if not views:
        return {}
    forced = bool(ic.get("palette"))
    p0 = pals.index(palette) if palette in pals else 0
    order: list[str] = []
    for b in script.all_beats():
        if b.place and b.place not in order:
            order.append(b.place)
    views, lights = _rank(views, slug), _rank(lights, slug + "~")
    out = {}
    art = script.art or {}
    for i, pid in enumerate(order):
        look = place_look(cfg, script, pid)
        pl = script.place(pid)
        # the script's own art direction wins: the place's light / colours, then the story's colour script, then the rotation
        if pl and pl.light:
            light = f" {pl.light.rstrip('.')}."
        else:
            light = "" if TIME_OF_DAY.search(look) or not lights else f" {lights[(2 * i + 1) % len(lights)]}."
        if pl and pl.colors:
            tint = pl.colors
        elif forced:
            tint = palette
        elif art.get("colors"):
            tint = art["colors"]
        else:
            tint = pals[(p0 + i) % len(pals)] if pals else ""
        out[pid] = f"{views[i % len(views)]}.{light}" + (f" Dominant colours: {tint.rstrip('.')}." if tint else "")
    return out


def framing_hint(look: str) -> str:
    """Kind of place without forcing a layout (no stock railings / shelves), plus room for the small puppets."""
    if INDOOR.search(look):
        kind = ("An enclosed interior seen almost straight on like a stage set (back wall facing the viewer, gentle perspective): a ceiling or roof overhead (no open sky, the outside only seen through "
                "windows or doors), side walls and floor visible, furnished only with what the description names.")
    elif NATURE_WEATHER.search(look):
        kind = "An open natural setting: no buildings, walls, railings or fences unless the description names them."
    else:
        kind = ("A completely deserted outdoor place seen almost straight on, low eye level, gentle perspective, not a single passer-by even far away: buildings or landscape "
                "only as described, no railings or fences unless named.")
    return (f"{kind} Leave an open, uncluttered stretch of ground across the lower third of the image where small "
            "characters will stand; nothing large in the lower centre.")


def place_look(cfg: dict, script: StoryScript, pid: str) -> str:
    if pid == NARRATOR_ROOM:
        return one(cfg["image"]["narrator_room"])
    p = script.place(pid)
    return p.look if p else pid


def ensure_backgrounds(d: Path, cfg: dict, script: StoryScript, which: str, beats: list[Beat], run_images, redraw: set[str] = frozenset(),
                       lib: Path | None = None) -> dict[str, str]:
    """place id → "bg/<hash>.png" for the places these beats show. `redraw` = place ids to draw again (new seed)."""
    ic = cfg["image"]
    w, h = (int(ic["bg_width"]), int(ic["bg_height"])) if which == "long" else (int(ic["bg_short_width"]), int(ic["bg_short_height"]))
    pub = d / "public" / "bg"
    pub.mkdir(parents=True, exist_ok=True)
    mpath = pub / "manifest.json"
    manifest = json.loads(mpath.read_text(encoding="utf-8")) if mpath.exists() else {}
    wanted = []
    for b in beats:
        if uses_place(b) and b.place not in wanted:
            wanted.append(b.place)
    palette = story_palette(d, cfg)
    dressing = place_dressing(cfg, script, d.name, palette)
    items, out = [], {}
    # A dubbed version (dub_of = the original's folder, e.g. "reads/nha-gia-kim") reuses the original's drawings as they are.
    dub = None
    if cfg.get("dub_of"):
        from .cli import ROOT

        dub = ROOT / str(cfg["dub_of"])
    dub_manifest = json.loads((dub / "public" / "bg" / "manifest.json").read_text(encoding="utf-8")) \
        if dub and (dub / "public" / "bg" / "manifest.json").exists() else {}
    for pid in wanted:
        e = dub_manifest.get(f"{which}:{pid}")
        if e and pid not in redraw and (dub / "public" / "bg" / e["file"]).exists():
            f = pub / e["file"]
            if not f.exists():
                shutil.copy2(dub / "public" / "bg" / e["file"], f)
            manifest[f"{which}:{pid}"] = e
            out[pid] = f"bg/{f.name}"
            continue
        look = place_look(cfg, script, pid)
        if dressing:  # the scene first (the model weighs the start most), then view, light, the story's palette, style
            scene = re.sub(r"^(a |an )?(straight-on|frontal|front) (view|shot) of\s+", "", look.strip(), flags=re.I).rstrip(".")
            world = " ".join(f"{script.art[k].rstrip('.')}." for k in ("world", "mood") if script.art.get(k))
            prompt = (f"Empty background plate with no people and no animals anywhere. Scene: {scene}. {dressing.get(pid, '')} "
                      f"{('The world of this story: ' + world + ' ') if world else ''}{framing_hint(look)} {one(ic['bg_style'])}")
        else:
            prompt = f"{one(ic['bg_style'])} {setting_hint(look)} Scene: {look}"
        if which == "short":
            prompt = f"Vertical 9:16 portrait composition. {prompt}"
        base = _key(prompt, w, h, ic["steps"])
        mk = f"{which}:{pid}"
        prev = manifest.get(mk) or {}
        variant = int(prev.get("variant", 0)) if prev.get("base") == base else 0
        if pid in redraw:
            variant += 1
        hsh = hashlib.sha1(f"{base}|v{variant}".encode()).hexdigest()[:16]
        f = pub / f"{hsh}.png"
        manifest[mk] = {"file": f.name, "base": base, "variant": variant}
        out[pid] = f"bg/{f.name}"
        shared = lib / "bg" / f.name if lib else None  # same prompt+seed in another story (e.g. the narrator's room)
        if not f.exists() and shared and shared.exists():
            shutil.copy2(shared, f)
        if not f.exists():
            items.append({"id": f"{which}:{pid}", "prompt": prompt, "seed": int(hsh[:8], 16) % 2**31, "out": str(f)})
    mpath.write_text(json.dumps(manifest, indent=1), encoding="utf-8")
    if items:
        run_images(items, w, h, f"bg_jobs_{which}.json")
    if lib:
        (lib / "bg").mkdir(parents=True, exist_ok=True)
        for pid in wanted:
            f = d / "public" / out[pid]
            if f.exists() and not (lib / "bg" / f.name).exists():
                shutil.copy2(f, lib / "bg" / f.name)
    else:
        log.info("nền %s: đủ %d", which, len(wanted))
    return out


# Measured on M1 Pro (Z-Image-Turbo q8, 4 steps): seconds per drawing (backgrounds at 1536×864).
SEC_PER = {"sprite": 35, "bg": 116}


def drawing_budget(cfg: dict, script: StoryScript, lib: Path) -> dict:
    """How many NEW drawings this script needs (library hits excluded) and a time estimate in minutes."""
    steps = cfg["image"]["steps"]
    jobs = sprite_jobs(cfg, script, script.all_beats())
    new_sprites = sum(1 for j in jobs.values() if not (lib / f"{_key(j['prompt'], j['w'], j['h'], steps)}.cut.png").exists())
    places = {b.place for b in script.long_beats() if uses_place(b) and b.place != NARRATOR_ROOM}
    short_places = {b.place for b in (script.short.beats if script.short else []) if uses_place(b)}
    n_bg = 0 if cfg.get("dub_of") else len(places) + len(short_places)  # a dub reuses the original's backgrounds
    return {"sprites": len(jobs), "newSprites": new_sprites, "backgrounds": n_bg,
            "minutes": round((new_sprites * SEC_PER["sprite"] + n_bg * SEC_PER["bg"]) / 60)}
