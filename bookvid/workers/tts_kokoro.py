"""Kokoro TTS worker: runs in .venv-tts-en (mlx-audio, Apache-2.0 model), loads the model once, then serves requests.

    .venv-tts-en/bin/python -m bookvid.workers.tts_kokoro

stdin:  one JSON object per line {"text", "voice", "lang", "speed", "out"}
stdout: one line per request, "ok" or "err <message>"
"""

import json
import sys

import numpy as np
import soundfile as sf

MODEL = "prince-canuma/Kokoro-82M"


def main() -> int:
    # the model prints progress to stdout: keep the real stdout for our replies only
    reply = sys.stdout
    sys.stdout = sys.stderr
    from mlx_audio.tts.utils import load_model

    model = load_model(MODEL)
    print("ready", file=reply, flush=True)
    for line in sys.stdin:
        if not line.strip():
            continue
        try:
            job = json.loads(line)
            parts = [np.asarray(r.audio) for r in model.generate(text=job["text"], voice=job["voice"], lang_code=job.get("lang", "a"),
                                                                 speed=float(job.get("speed", 1.0)))]
            if not parts:
                raise RuntimeError("no audio")
            sf.write(job["out"], np.concatenate(parts).astype(np.float32), model.sample_rate)
            print("ok", file=reply, flush=True)
        except Exception as e:  # report and keep serving
            print(f"err {type(e).__name__}: {e}".replace("\n", " "), file=reply, flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
