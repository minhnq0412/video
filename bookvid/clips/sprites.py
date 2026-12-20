"""Sprite mode: characters drawn once per (character, pose) on a plain background, cut out, and reused.

Library: clips/_sprites/<key>.png (raw drawing), <key>.cut.png (tight transparent crop), index.json.
The key is a hash of the full drawing prompt, so the same hero pose is drawn exactly once across all clips.
"""

from __future__ import annotations

import hashlib
import json
import logging
import re
import shutil
import subprocess
from pathlib import Path

from . import ClipError
from .schema import POSES, ClipScript

log = logging.getLogger("bookvid.clip")

FILL = 0.85  # standing figures fill ~85% of the sprite canvas height (asked for in sprite_style)
SLOT_X = {"far-left": 0.16, "left": 0.30, "center": 0.50, "right": 0.70, "far-right": 0.84}
FRAME_W, FRAME_H = 1080, 1920


def _one(s: str) -> str:
    return " ".join(s.split())


def pose_text(pose: str) -> str:
    return POSES.get(pose.strip().lower(), pose.strip())


def design(cfg: dict, script: ClipScript, who: str) -> str:
    if who.lower() == "the hero":
        return _one(cfg["image"]["hero"])
    # Supporting characters share the hero's stick-figure anatomy; only outfit / hair / accessories differ
    # (without this the model drew them as ordinary cartoon people).
    body = ("the same stick figure anatomy as the hero: a big round white head with a thick black outline, "
            "small black dot eyes, arms and legs drawn as single thin black lines, small black round hands and shoes")
    for c in script.characters:
        if c.name.lower() == who.lower():
            return f"{c.name}, drawn with {body}, distinguished only by {_one(c.look)}"
    return f"{who}, drawn with {body}"


HORIZONTAL = re.compile(r"\b(lying|lies|lay|sleeping on|asleep on the floor|collapsed|face down|on (his|her|the) back)\b", re.I)


def canvas(cfg: dict, pose: str) -> tuple[int, int]:
    """Lying poses need a landscape canvas, or the model just draws a standing figure with closed eyes."""
    w, h = int(cfg["image"]["sprite_width"]), int(cfg["image"]["sprite_height"])
    return (h, w) if HORIZONTAL.search(pose_text(pose)) else (w, h)


def sprite_prompt(cfg: dict, script: ClipScript, who: str, pose: str) -> str:
    style = _one(cfg["image"]["sprite_style"])
    if canvas(cfg, pose)[0] > canvas(cfg, pose)[1]:
        style = style.replace("filling about 85% of the image height", "lying horizontally across the wide image, filling about 85% of the image width")
    return f"{style} Character: {design(cfg, script, who)}. Pose: {pose_text(pose)}."


def background_prompt(cfg: dict, scene: str) -> str:
    return f"{_one(cfg['image']['bg_style'])} Scene: {scene}"


def sprite_key(cfg: dict, prompt: str, size: tuple[int, int] | None = None) -> str:
    ic = cfg["image"]
    w, h = size or (ic["sprite_width"], ic["sprite_height"])
    return hashlib.sha1(f"{prompt}|{w}x{h}|{ic['steps']}".encode()).hexdigest()[:16]


# ── puppet mode (default): characters are vector puppets drawn live in Remotion — nothing to generate ──
KIT_BOX_W, KIT_BOX_H = 520, 760  # studio/src/story/KitFigure.tsx viewBox; feet on the bottom edge
KIT_FIGURE_H = 600  # a standing adult (hair top → feet) in viewBox units
DEFAULT_COLOURS = ["#3E7CB1", "#C0504D", "#4F9A6B", "#8E6BB3", "#D08A2E", "#4A5A6A", "#B5546E", "#2F8C8C"]


def puppet_on(cfg: dict | None) -> bool:
    return bool((cfg or {}).get("puppet", {}).get("enabled", True))


def default_kit(name: str) -> dict:
    """A plain modern person, colours picked from the name, for characters the script declared without a kit."""
    h = int(hashlib.sha1(name.encode()).hexdigest(), 16)
    fem = bool(re.search(r"\b(woman|girl|lady|mother|mom|wife|grandma|she|her|queen|nurse)\b", name, re.I))
    old = bool(re.search(r"\b(old|grandpa|grandma|elder)\b", name, re.I))
    child = bool(re.search(r"\b(kid|child|boy|girl|baby)\b", name, re.I))
    build = ("oldwoman" if fem else "old") if old else ("girl" if fem else "boy") if child else ("woman" if fem else "adult")
    hair = ["bob", "long", "ponytail"][h % 3] if fem else ["short", "spiky", "curly"][h % 3]
    return {"build": build, "hair": {"style": hair}, "top": {"kind": "tee_jacket", "main": DEFAULT_COLOURS[h % len(DEFAULT_COLOURS)]},
            "bottom": {"kind": "pants", "color": "#2B3550"}, "feet": "shoes"}


def kit_for(cfg: dict, script: ClipScript, who: str, outfit: dict | None = None) -> dict:
    if who.lower() == "the hero":
        base = dict(cfg["puppet"]["hero"])
    else:
        c = next((c for c in script.characters if c.name.lower() == who.lower()), None)
        base = dict(c.kit) if c and c.kit else default_kit(who)
    for k, v in (outfit or {}).items():  # one level deep: {"top": {"main": "#fff"}} only recolours the top
        base[k] = {**base[k], **v} if isinstance(v, dict) and isinstance(base.get(k), dict) else v
    return base


def needed(script: ClipScript, cfg: dict | None = None) -> list[tuple[str, str]]:
    if puppet_on(cfg):
        return []
    seen: list[tuple[str, str]] = []
    for b in script.beats:
        for m in b.cast or []:
            for pose in (m.pose, m.pose_after):
                if pose and (m.who, pose) not in seen:
                    seen.append((m.who, pose))
    return seen


def step_sprites(d: Path, cfg: dict, script: ClipScript, lib: Path, run_images, run_cutouts) -> dict[tuple[str, str], dict]:
    """Ensure every (who, pose) in the script has a cut-out sprite; copy them into the clip's public dir.
    Returns {(who, pose): {"file": "sprites/<key>.png", "w": px, "h": px, "canvas": [W, H]}}."""
    pairs = needed(script, cfg)
    if not pairs:
        return {}
    lib.mkdir(parents=True, exist_ok=True)
    idx_path = lib / "index.json"
    index = json.loads(idx_path.read_text(encoding="utf-8")) if idx_path.exists() else {}
    ic = cfg["image"]
    todo_draw, todo_cut, keys = [], [], {}
    for who, pose in pairs:
        prompt = sprite_prompt(cfg, script, who, pose)
        size = canvas(cfg, pose)
        key = sprite_key(cfg, prompt, size)
        keys[(who, pose)] = key
        raw, cut = lib / f"{key}.png", lib / f"{key}.cut.png"
        if not raw.exists():
            todo_draw.append({"id": f"{who}/{pose}", "prompt": prompt, "seed": int(key[:8], 16) % 2**31, "out": str(raw), "size": size})
        if not cut.exists() or key not in index:
            todo_cut.append({"id": key, "src": str(raw), "out": str(lib / f"{key}.alpha.png"), "trim_out": str(cut),
                             "method": "key"})  # flat-bg colour key: rembg dropped thin limbs
            index[key] = {"who": who, "pose": pose, "prompt": prompt}
    reused = len(pairs) - len(todo_draw)
    log.info("nhân vật: %d tư thế (%d có sẵn trong thư viện, vẽ mới %d)", len(pairs), reused, len(todo_draw))
    for size in sorted({it["size"] for it in todo_draw}):  # one worker run per canvas shape
        group = [{k: v for k, v in it.items() if k != "size"} for it in todo_draw if it["size"] == size]
        run_images(group, size[0], size[1], f"sprite_jobs_{size[0]}x{size[1]}.json")
    if todo_cut:
        for ev in run_cutouts(todo_cut, "sprite_cut_jobs.json"):
            if "size" not in ev:
                continue
            index[ev["id"]].update(size=ev["size"], canvas=ev["canvas"], coverage=ev["coverage"])
            if ev["coverage"] < 0.03:
                log.warning("  tư thế %s: tách nền gần như rỗng — thử ↻ vẽ lại", index[ev["id"]]["pose"])
        idx_path.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    out_dir = d / "public" / "sprites"
    out_dir.mkdir(parents=True, exist_ok=True)
    res = {}
    for pair, key in keys.items():
        meta = index.get(key, {})
        src = lib / f"{key}.cut.png"
        if not src.exists() or "size" not in meta:
            raise ClipError(f"thiếu sprite {pair} — chạy lại")
        dst = out_dir / f"{key}.png"
        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:  # library re-cut → refresh
            shutil.copy2(src, dst)
        res[pair] = {"file": f"sprites/{key}.png", "w": meta["size"][0], "h": meta["size"][1], "canvas": meta["canvas"]}
    return res


def cast_props(cfg: dict, beat, sprites: dict, script: ClipScript | None = None) -> list[dict]:
    """Screen geometry for each character in a 1080×1920 frame."""
    ic = cfg["image"]
    floor = float(ic.get("floor_y", 0.80)) * FRAME_H
    out = []
    for m in beat.cast or []:
        frac = float(ic.get(f"size_{m.size}", 0.30))
        if puppet_on(cfg):
            h = frac * FRAME_H * KIT_BOX_H / KIT_FIGURE_H
            box = {"src": "", "w": round(h * KIT_BOX_W / KIT_BOX_H, 1), "h": round(h, 1)}
            out.append({
                "who": m.who, "x": round(SLOT_X[m.at] * FRAME_W, 1), "floor": round(floor, 1), "action": m.action,
                "flip": m.action in ("enter-right", "exit-left"), "sprite": box, "after": None,
                "kit": kit_for(cfg, script, m.who, m.outfit), "kitStyle": cfg["puppet"].get("style", "classic"),
                "pose": m.pose, "poseAfter": m.pose_after,
                "seed": f"{beat.id}|{m.who}",
                "at": m.at, "to": m.to, "act": m.act, "with": m.with_, "holding": m.holding or None, "on": m.on,
                "talking": False, "crowd": False,
            })  # fmt: skip
            continue

        def geo(pose: str) -> dict:
            s = sprites[(m.who, pose)]
            # Same scale for every pose: relative to the standard portrait canvas, so a lying figure is as long
            # as a standing one is tall.
            k = frac * FRAME_H / (int(ic["sprite_height"]) * FILL)
            return {"src": s["file"], "w": round(s["w"] * k, 1), "h": round(s["h"] * k, 1)}

        moving_left = m.action in ("enter-right", "exit-left")
        out.append({
            "who": m.who, "x": round(SLOT_X[m.at] * FRAME_W, 1), "floor": round(floor, 1),
            "action": m.action, "flip": moving_left, "sprite": geo(m.pose),
            "after": geo(m.pose_after) if m.pose_after else None,
        })  # fmt: skip
    return out


def resolve_transition(script: ClipScript, i: int) -> str:
    b = script.beats[i]
    if b.transition != "auto":
        return b.transition
    if i == 0:
        return "cut"
    same_place = re.sub(r"\W+", " ", b.scene.lower()).strip() == re.sub(r"\W+", " ", script.beats[i - 1].scene.lower()).strip()
    return "cut" if same_place else "zoom"


def pump(proc: subprocess.Popen, on_event) -> None:
    assert proc.stdout
    for line in proc.stdout:
        try:
            ev = json.loads(line)
        except json.JSONDecodeError:
            continue
        on_event(ev)
