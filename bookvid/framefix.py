"""Z-Image sometimes draws a background as a comic PANEL: a frame line or a flat margin around a smaller picture.
`check(path)` finds such a frame: a thin one is cropped away in place (the picture is scaled back to its size),
a big one (the scene shrunk into an inset box) is reported so the caller can redraw with another seed."""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

FLAT = 10.0  # max std-dev (0–255) of an edge strip that counts as "flat margin / frame line"
CAP = 60  # px: a frame line + white margin is thinner than this; a deeper flat run is sky / floor (or an inset panel)


def _trim(a: np.ndarray, axis: int, reverse: bool) -> int:
    """How many rows (axis 0) / columns (axis 1) from that edge are flat: one colour or one straight frame line."""
    n = a.shape[axis]
    idx = range(n - 1, -1, -1) if reverse else range(n)
    depth = 0
    for i in idx:
        line = a[i] if axis == 0 else a[:, i]
        if line.std(axis=0).max() > FLAT:
            break
        depth += 1
    return depth


def frame_box(img: Image.Image) -> tuple[tuple[int, int, int, int] | None, bool]:
    """((left, top, right, bottom) of the picture inside a frame, or None when full-bleed), inset: bool.
    inset = three or more sides are flat deeper than CAP: the scene was drawn as a small panel → redraw."""
    a = np.asarray(img.convert("RGB").resize((img.width // 4, img.height // 4)), dtype=np.float32)
    h, w = a.shape[:2]
    runs = [_trim(a, 0, False), _trim(a, 0, True), _trim(a, 1, False), _trim(a, 1, True)]  # top, bottom, left, right
    cap = CAP // 4
    if sum(1 for d in runs if d > cap) >= 3:
        return None, True
    # A natural flat sky / floor touches one or two sides; a frame touches all four (or three, cut at an edge).
    if sum(1 for d in runs if d >= 1) < 3:
        return None, False
    t, b, l, r = (min(d, cap) * 4 for d in runs)
    return (l, t, img.width - r, img.height - b), False


def check(path: Path) -> str:
    """'ok' | 'cropped' (frame removed, file rewritten at the same size) | 'redraw' (scene is a small inset panel)."""
    img = Image.open(path)
    box, inset = frame_box(img)
    if inset:
        return "redraw"
    if not box:
        return "ok"
    W, H = img.size
    pad = 6  # eat the anti-aliased edge of the frame line too
    l, t, r, b = box[0] + pad, box[1] + pad, box[2] - pad, box[3] - pad
    cw, ch = r - l, b - t  # cover-crop to the original aspect ratio, then scale back to the original size
    if cw / ch > W / H:
        nw = round(ch * W / H)
        l, r = l + (cw - nw) // 2, l + (cw - nw) // 2 + nw
    else:
        nh = round(cw * H / W)
        t, b = t + (ch - nh) // 2, t + (ch - nh) // 2 + nh
    img.convert("RGB").crop((l, t, r, b)).resize((W, H), Image.LANCZOS).save(path)
    return "cropped"
