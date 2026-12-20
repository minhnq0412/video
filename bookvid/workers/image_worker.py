"""Illustration worker — runs in .venv-img (mflux / MLX, Apple Silicon).

    .venv-img/bin/python -m bookvid.workers.image_worker jobs.json

jobs.json: {"model_path": "...", "width": 1280, "height": 960, "steps": 9,
            "items": [{"id": "s01b01", "prompt": "...", "seed": 123, "out": "/abs/path.png"}]}

Loads the model ONCE and renders every missing image (existing files are skipped, so the
step is resumable and re-running after editing one prompt only redraws that beat).
Progress is printed as JSON lines on stdout for the orchestrator.
"""

from __future__ import annotations

import json
import sys
import time
from pathlib import Path


def model_problem(model_path: Path) -> str | None:
    """Detect a missing or half-downloaded model before MLX throws a deep traceback.

    Source of truth = each component's safetensors index: every shard it names must exist.
    (Stray *.incomplete files from interrupted attempts are irrelevant once shards are present.)"""
    if not model_path.exists():
        return f"model chưa có ở {model_path} — xem README (hf download …)"
    for comp in ("transformer", "text_encoder", "vae"):
        idx = model_path / comp / "model.safetensors.index.json"
        if not idx.exists():
            return f"model thiếu '{comp}' — đang tải dở hoặc cần tải lại"
        try:
            shards = set(json.loads(idx.read_text(encoding="utf-8")).get("weight_map", {}).values())
        except json.JSONDecodeError:
            return f"index của '{comp}' hỏng — tải lại model"
        missing = [s for s in shards if not (model_path / comp / s).exists()]
        if missing:
            done = sum(f.stat().st_size for f in model_path.rglob("*.safetensors")) / 1e9
            return f"model đang tải dở ({done:.1f} GB xong, thiếu {len(missing)} file) — chờ tải xong rồi chạy lại"
    return None


def main(jobs_path: str) -> int:
    jobs = json.loads(Path(jobs_path).read_text(encoding="utf-8"))
    todo = [it for it in jobs["items"] if not Path(it["out"]).exists()]
    if not todo:
        print(json.dumps({"event": "done", "generated": 0}), flush=True)
        return 0

    model_path = Path(jobs["model_path"])
    problem = model_problem(model_path)
    if problem:
        print(json.dumps({"event": "error", "message": problem}), flush=True)
        return 3

    from mflux.models.common.config.model_config import ModelConfig
    from mflux.models.z_image.variants.z_image import ZImage

    import gc

    import mlx.core as mx

    t = time.monotonic()
    model = ZImage(model_config=ModelConfig.z_image_turbo(), model_path=str(model_path))

    # Memory diet (the machine swaps heavily otherwise, which made each step ~3x slower):
    # 1) encode every prompt up front, 2) drop the 4B-param text encoder, 3) cap MLX's buffer cache.
    cache: dict[str, object] = {}
    for it in todo:
        if it["prompt"] not in cache:
            enc, _ = model._encode_prompts(prompt=it["prompt"], negative_prompt=None, guidance=0.0)
            mx.eval(enc)
            cache[it["prompt"]] = enc
    model.text_encoder = None
    gc.collect()
    mx.clear_cache()
    mx.set_cache_limit(512 * 1024**2)
    model._encode_prompts = lambda *, prompt, negative_prompt, guidance: (cache[prompt], None)  # type: ignore[method-assign]
    print(json.dumps({"event": "loaded", "seconds": round(time.monotonic() - t, 1)}), flush=True)

    for n, it in enumerate(todo, 1):
        t = time.monotonic()
        out = Path(it["out"])
        out.parent.mkdir(parents=True, exist_ok=True)
        tmp = out.with_name(out.stem + ".tmp.png")
        image = model.generate_image(
            seed=int(it["seed"]),
            prompt=it["prompt"],
            num_inference_steps=int(jobs["steps"]),
            width=int(jobs["width"]),
            height=int(jobs["height"]),
        )
        image.save(path=str(tmp), export_json_metadata=False)
        tmp.replace(out)  # atomic: an interrupted run never leaves a half-written image
        print(json.dumps({"event": "image", "id": it["id"], "n": n, "total": len(todo),
                          "seconds": round(time.monotonic() - t, 1)}), flush=True)  # fmt: skip
    print(json.dumps({"event": "done", "generated": len(todo)}), flush=True)
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
