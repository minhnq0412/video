"""Still previews of vector (character-kit) characters for the web UI: one PNG per (character spec, pose), rendered in
one Remotion pass as a strip and cut apart. Cached in stories/_kit/ (shared by every story)."""

from __future__ import annotations

import hashlib
import json
import logging
import subprocess
import threading
from pathlib import Path

from . import art
from .schema import NARRATOR, StoryScript

log = logging.getLogger("bookvid.stories")
ROOT = Path(__file__).resolve().parents[2]
KIT_DIR = ROOT / "stories" / "_kit"
STUDIO = ROOT / "studio"
_lock = threading.Lock()
_busy: set[str] = set()


def kit_of(script: StoryScript, who: str):
    if who == NARRATOR:
        return "narrator"
    return art.resolve_kit(script, who)


def key(kit, pose: str, style: str = "classic") -> str:
    parts = [kit, pose] if style == "classic" else [kit, pose, style]  # classic keeps its old cache keys
    return hashlib.sha1(json.dumps(parts, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]


def path_for(kit, pose: str, style: str = "classic") -> Path:
    return KIT_DIR / f"{key(kit, pose, style)}.png"


def wanted(script: StoryScript, style: str = "classic") -> dict[str, tuple]:
    """key → (kit, pose, style) for every vector character's pose in the script (+ a standing portrait each)."""
    out: dict[str, tuple] = {}
    for b in script.all_beats():
        for m in b.cast:
            k = kit_of(script, m.who)
            if k:
                for pose in filter(None, (m.pose, m.pose_after)):
                    out[key(k, pose, style)] = (k, pose, style)
    for c in script.characters:
        k = kit_of(script, c.name)
        if k:
            out[key(k, "standing", style)] = (k, "standing", style)
    out[key("narrator", "standing", style)] = ("narrator", "standing", style)
    return out


def render(items: list[tuple]) -> None:
    """Render missing previews (blocking). Items: [(kit, pose)]."""
    from PIL import Image

    KIT_DIR.mkdir(parents=True, exist_ok=True)
    todo = [(*it, "classic")[:3] for it in items if not path_for(*it).exists()]
    groups = [[it for it in todo if it[2] == st] for st in sorted({it[2] for it in todo})]
    chunks = [g[i:i + 40] for g in groups for i in range(0, len(g), 40)]
    for i, chunk in enumerate(chunks):
        props = KIT_DIR / f".props-{i}.json"
        strip = KIT_DIR / f".strip-{i}.png"
        props.write_text(json.dumps({"items": [{"kit": k, "pose": p} for k, p, _ in chunk], "kitStyle": chunk[0][2]}, ensure_ascii=False), encoding="utf-8")
        r = subprocess.run(["npx", "remotion", "still", "src/index.ts", "KitPortraits", str(strip), f"--props={props}", "--gl=angle", "--image-format=png"],
                           cwd=STUDIO, capture_output=True, text=True)
        if r.returncode != 0 or not strip.exists():
            log.warning("không dựng được ảnh xem trước nhân vật: %s", r.stderr[-400:])
            continue
        im = Image.open(strip)
        for j, (k, p, st) in enumerate(chunk):
            im.crop((j * 240, 0, (j + 1) * 240, 360)).save(path_for(k, p, st))
        strip.unlink(missing_ok=True)
        props.unlink(missing_ok=True)


def ensure_async(script: StoryScript | None, tag: str, items: list[tuple] | None = None, style: str = "classic") -> None:
    """Start rendering missing previews in the background (the page shows them on the next refresh).
    `items` = explicit [(kit, pose, style)] (clips); default = every vector character of a story script."""
    items = [v for v in (items if items is not None else list(wanted(script, style).values())) if not path_for(*v).exists()]
    if not items:
        return
    with _lock:
        if tag in _busy:
            return
        _busy.add(tag)

    def run():
        try:
            render(items)
        finally:
            with _lock:
                _busy.discard(tag)

    threading.Thread(target=run, daemon=True).start()
