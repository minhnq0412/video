"""Character cut-out worker — runs in .venv-cut (rembg). Used only by short clips.

    .venv-cut/bin/python -m bookvid.workers.cutout_worker jobs.json

jobs.json: {"model": "isnet-anime", "items": [{"id": "b01", "src": "/abs/img.png", "out": "/abs/cut.png", "trim_out": "/abs/t.png"?,
            "method": "key"?}]}   method "key" = flat-background colour key instead of rembg

Writes an RGBA PNG (same size as the source, background transparent) per item and prints one JSON
line per item: {"event": "cutout", "id", "bbox": [x0, y0, x1, y1] (0–1), "coverage": 0–1}.
Existing outputs are measured, not recomputed (resumable).
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path


def measure(rgba) -> tuple[list[float], float]:
    import numpy as np

    alpha = np.asarray(rgba.getchannel("A"))
    mask = alpha > 128
    h, w = mask.shape
    if not mask.any():
        return [0.0, 0.0, 0.0, 0.0], 0.0
    ys, xs = np.where(mask)
    bbox = [xs.min() / w, ys.min() / h, (xs.max() + 1) / w, (ys.max() + 1) / h]
    return [round(float(v), 4) for v in bbox], round(float(mask.mean()), 4)


def main(jobs_path: str) -> int:
    from PIL import Image

    jobs = json.loads(Path(jobs_path).read_text(encoding="utf-8"))
    session = None
    for it in jobs["items"]:
        out = Path(it["out"])
        t = time.monotonic()
        if out.exists():
            cut = Image.open(out).convert("RGBA")
        elif it.get("method") == "key":  # sprites on a plain flat background: no ML (see keycut.py)
            from bookvid.workers.keycut import key_cutout

            cut = key_cutout(Image.open(it["src"]))
            out.parent.mkdir(parents=True, exist_ok=True)
            tmp = out.with_name(out.stem + ".tmp.png")
            cut.save(tmp)
            tmp.replace(out)
        else:
            if session is None:
                from rembg import new_session

                session = new_session(jobs.get("model", "isnet-anime"))
            from rembg import remove

            cut = remove(Image.open(it["src"]).convert("RGB"), session=session, post_process_mask=True)
            out.parent.mkdir(parents=True, exist_ok=True)
            tmp = out.with_name(out.stem + ".tmp.png")
            cut.save(tmp)
            tmp.replace(out)
        bbox, coverage = measure(cut)
        ev = {"event": "cutout", "id": it["id"], "bbox": bbox, "coverage": coverage, "canvas": list(cut.size)}
        if it.get("trim_out"):  # sprites: also save a copy cropped tight around the figure (+ small margin)
            W, H = cut.size
            pad = 6
            box = (max(0, int(bbox[0] * W) - pad), max(0, int(bbox[1] * H) - pad),
                   min(W, int(bbox[2] * W) + pad), min(H, int(bbox[3] * H) + pad))  # fmt: skip
            trimmed = cut.crop(box)
            tout = Path(it["trim_out"])
            tmp = tout.with_name(tout.stem + ".tmp.png")
            trimmed.save(tmp)
            tmp.replace(tout)
            ev["size"] = list(trimmed.size)
        ev["seconds"] = round(time.monotonic() - t, 1)
        print(json.dumps(ev), flush=True)
    print(json.dumps({"event": "done"}), flush=True)
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
