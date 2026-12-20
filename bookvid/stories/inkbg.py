"""Ink pass for backgrounds: re-inks a webcomic-style AI background in the puppets' drawing language — its thin soft brown
lines become near-black ink of the puppets' weight, the painterly texture in the fills is smoothed flat, the palette a little
muted — so set, puppets and props read as one drawing.

    python -m bookvid.stories.inkbg in.png out.png [--line 3.2] [--mute 0.85]

Lines are found as thin strokes darker than their surroundings (local median − pixel); only connected strokes long enough to
be drawing (not texture specks) are kept, thickened to `line` px at 1080p, and painted in INK with soft edges."""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

INK = np.array([22, 19, 19], dtype=np.float32)


def ink_pass(img: Image.Image, line: float = 3.2, mute: float = 0.86, thresh: float = 18.0, min_len: int = 90, border_diff: float = 140.0) -> Image.Image:
    img = img.convert("RGB")
    W, H = img.size
    if abs(H - 1080) > 40:  # line weights are tuned for the video frame
        img = img.resize((round(W * 1080 / H), 1080), Image.LANCZOS)
    a = np.asarray(img, dtype=np.float32)
    L = a @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    bg = np.asarray(Image.fromarray(L.astype(np.uint8)).filter(ImageFilter.MedianFilter(11)), dtype=np.float32)
    dark = bg - L  # > 0 on strokes darker than what surrounds them
    core = dark > thresh
    # bridge small gaps along a stroke (the AI's soft lines fade in and out), then fill hairline holes
    weak = dark > thresh * 0.55
    core = ndimage.binary_closing(core, structure=np.ones((3, 3), bool), iterations=2) & weak | core
    # outlines the AI left out (a tree crown against a wall): borders between clearly different colour areas
    soft = img.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MedianFilter(9))
    q = soft.quantize(colors=10, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    qi = np.asarray(q.filter(ImageFilter.ModeFilter(9))).astype(np.int32)
    pal = np.asarray(q.getpalette()[:30], dtype=np.float32).reshape(-1, 3)
    rgbq = pal[np.minimum(qi, 9)]
    border = np.zeros(qi.shape, dtype=bool)
    border[:, :-1] |= np.abs(rgbq[:, 1:] - rgbq[:, :-1]).sum(-1) > border_diff
    border[:-1, :] |= np.abs(rgbq[1:, :] - rgbq[:-1, :]).sum(-1) > border_diff
    core |= border
    # keep strokes, drop texture specks: components of the stroke mask big enough to be lines
    lab, n = ndimage.label(core, structure=np.ones((3, 3), bool))
    if n:
        sizes = ndimage.sum(core, lab, np.arange(1, n + 1))
        core = np.isin(lab, np.nonzero(sizes >= min_len)[0] + 1)
    # thicken to the puppets' line weight, with a soft edge
    dist = ndimage.distance_transform_edt(~core)
    alpha = np.clip((line / 2 + 0.6 - dist) / 1.2, 0, 1)
    # fills: smooth away painterly texture (strokes are repainted on top anyway)
    flat = np.asarray(img.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.SMOOTH_MORE), dtype=np.float32)
    grey = flat.mean(-1, keepdims=True)
    flat = grey + (flat - grey) * mute
    flat = flat * np.array([1.015, 1.0, 0.97], dtype=np.float32) + 3
    out = flat * (1 - alpha[..., None]) + INK * alpha[..., None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--line", type=float, default=3.2)
    ap.add_argument("--mute", type=float, default=0.86)
    ap.add_argument("--thresh", type=float, default=18.0)
    a = ap.parse_args()
    ink_pass(Image.open(a.src), a.line, a.mute, a.thresh).save(a.dst)


if __name__ == "__main__":
    main()
