"""Depth grid worker for 2.5D backgrounds — runs in .venv-align (torch + transformers, Apple GPU).

    .venv-align/bin/python -m bookvid.workers.depth_worker jobs.json

jobs.json: [{"img": "/abs/bg.png", "out": "/abs/bg.depth.json"}]
out: {"gx", "gy", "tx", "ty", "D": [(gx+1)*(gy+1) distances in m, rows top to bottom]} for studio/src/story/DepthBg.tsx.

Depth Anything V2 (small) gives relative inverse depth; it is mapped to 4–90 m, assuming the painting was seen through a
35 mm lens. Not metric — only the parallax it produces matters, and the moves stay small.
"""

from __future__ import annotations

import json
import sys

NEAR, FAR, FOCAL, SENSOR = 4.0, 90.0, 35.0, 36.0
MODEL = "depth-anything/Depth-Anything-V2-Small-hf"


def main() -> None:
    import numpy as np
    import torch
    from PIL import Image
    from transformers import pipeline

    jobs = json.load(open(sys.argv[1], encoding="utf-8"))
    pipe = pipeline("depth-estimation", model=MODEL, device="mps" if torch.backends.mps.is_available() else "cpu")
    for i, j in enumerate(jobs, 1):
        im = Image.open(j["img"]).convert("RGB")
        iw, ih = im.size
        d = np.array(pipe(im)["predicted_depth"].squeeze().cpu(), dtype=np.float32)
        d = (d - d.min()) / max(1e-6, float(d.max() - d.min()))
        gx, gy = (192, 108) if iw >= ih else (108, 192)
        dh, dw = d.shape
        rows = (np.linspace(0, 1, gy + 1) * (dh - 1)).astype(int)
        cols = (np.linspace(0, 1, gx + 1) * (dw - 1)).astype(int)
        disp = d[rows][:, cols]
        D = 1.0 / (disp * (1.0 / NEAR - 1.0 / FAR) + 1.0 / FAR)
        tx = SENSOR / 2 / FOCAL
        json.dump({"gx": gx, "gy": gy, "tx": tx, "ty": tx * ih / iw, "D": [round(float(x), 2) for x in D.ravel()]},
                  open(j["out"], "w", encoding="utf-8"))
        print(f"  depth [{i}/{len(jobs)}] {j['img'].rsplit('/', 1)[-1]}", flush=True)


if __name__ == "__main__":
    main()
