"""Background removal for sprites drawn on a plain flat light background (no ML, no extra venv).

rembg (an ML matting model) drops the thin limb lines of stick figures — whole arms, legs and even bodies
went missing. Sprites are always drawn "isolated on a plain flat light grey background", so instead:
flood-fill the background from the image border. The fill can't cross the figure's black outline, so
thin lines survive by construction. Enclosed pockets of background (between an arm and the torso) are
removed by colour match. Outline edges are anti-aliased by un-blending them from the background colour.
"""

from __future__ import annotations


def key_cutout(img):
    """PIL image → RGBA PIL image with the flat background made transparent."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage

    rgb = np.asarray(img.convert("RGB")).astype(np.float32)
    h, w, _ = rgb.shape
    lum = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)

    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    bg = np.median(border, axis=0)
    bg_lum = float(bg.mean())

    # Background-like: greyish and light (also catches soft ground shadows, which we don't want).
    cand = (sat < 28) & (lum > min(bg_lum - 70, 165)) & (lum < 252)
    labels, n = ndimage.label(cand)
    touching = set(np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))) - {0}
    bgmask = np.isin(labels, list(touching))

    # Enclosed pockets (e.g. between arm and torso): same flat colour as the background.
    dist = np.abs(rgb - bg).max(axis=2)
    for i in range(1, n + 1):
        if i in touching:
            continue
        comp = labels == i
        if comp.sum() < 40:
            continue
        if np.median(dist[comp]) < 6.5 and lum[comp].mean() < 246:
            bgmask |= comp

    alpha = np.where(bgmask, 0.0, 1.0)
    # Soft edge: background pixels right next to the figure are partly-covered outline pixels.
    near = ndimage.binary_dilation(~bgmask, iterations=2) & bgmask
    a = np.clip((bg_lum - lum) / max(bg_lum, 1.0), 0.0, 1.0)
    alpha[near] = a[near]
    out = rgb.copy()
    out[near] = 0.0  # un-blend: those edge pixels are black ink at partial coverage
    rgba = np.dstack([out, alpha * 255.0]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")
