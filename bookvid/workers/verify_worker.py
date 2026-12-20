"""TTS check worker — runs in .venv-align (OpenAI Whisper). Did the voice really say every word of the script?

    .venv-align/bin/python -m bookvid.workers.verify_worker jobs.json out.json

jobs.json: [{"id": "...", "wav": "/abs/clip.wav", "text": "script line"}]
out.json:  {"<id>": {"heard": "...", "recall": 0..1, "missing": ["word", ...]}}

recall = share of the script's words found, in order, in what Whisper heard (lenient: diacritics and
near-misses count), so a low score means the TTS swallowed or cut words, not that Whisper misspelt one.
"""

from __future__ import annotations

import difflib
import json
import os
import sys
import unicodedata

WHISPER_MODEL = os.environ.get("BOOKVID_VERIFY_MODEL", "small")


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


DIG = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"]


def num_vi(n: int) -> str:
    """Whisper writes numbers as digits ("12 gang", "500 quả"); the script spells them out. 0 … 999 999 999."""
    if n < 10:
        return DIG[n]
    if n < 100:
        t, u = divmod(n, 10)
        head = "mười" if t == 1 else DIG[t] + " mươi"
        tail = "" if u == 0 else " " + ("mốt" if u == 1 and t > 1 else "lăm" if u == 5 else "tư" if u == 4 and t > 1 else DIG[u])
        return head + tail
    if n < 1000:
        h, r = divmod(n, 100)
        return DIG[h] + " trăm" + ("" if r == 0 else (" linh " + DIG[r] if r < 10 else " " + num_vi(r)))
    for size, name in ((1_000_000, "triệu"), (1000, "nghìn")):
        if n >= size:
            q, r = divmod(n, size)
            return num_vi(q) + " " + name + ("" if r == 0 else " " + num_vi(r))
    return str(n)


def spell_numbers(s: str) -> str:
    import re

    s = re.sub(r"(?<=\d)[.,](?=\d{3}\b)", "", s)  # 1.000 / 1,000
    return re.sub(r"\d+", lambda m: f" {num_vi(int(m.group()))} " if len(m.group()) < 10 else m.group(), s)


def words(s: str) -> list[str]:
    return [w for w in ("".join(ch if ch.isalnum() else " " for ch in fold(s))).split() if w]


# Northern narrators (Hải Đăng) say tr = ch, d = gi = r, s = x: Whisper then writes "chùm" for "trùm", "giê" for
# "dê". Those are the accent, not a swallowed word — compare initials after merging them.
_MERGE = (("tr", "ch"), ("gi", "d"), ("r", "d"), ("s", "x"))


def north(w: str) -> str:
    for a, b in _MERGE:
        if w.startswith(a):
            return b + w[len(a):]
    return w


def tokens(text: str) -> list[tuple[str, bool]]:
    """Script words with a flag: True for a proper name. Transliterated foreign names ("Ét Mê Ran Đa") are what
    Whisper gets wrong most, so they do not count towards `core`. A capitalised word is a name unless it only opens
    a sentence: at a sentence start it still counts as one when the next word is capitalised too."""
    raw = text.split()
    cap = [t.lstrip("\"'“‘(«-–—")[:1].isupper() for t in raw]
    out, start = [], True
    for i, tok in enumerate(raw):
        ws = words(spell_numbers(tok))
        name = cap[i] and (not start or (i + 1 < len(raw) and cap[i + 1]))
        out += [(w, name) for w in ws]
        start = tok.rstrip("\"'”’)»").endswith((".", "!", "?", "…", ":"))
    return out


# Whisper sometimes writes a syllable as the letter that sounds like it ("con G" for "con dê").
_LETTER = {"g": "de", "d": "de", "b": "be", "c": "xe", "t": "te", "v": "ve", "p": "pe", "k": "ca", "q": "qui", "x": "ich"}


def score(text: str, heard: str) -> tuple[float, list[str], float, list[str]]:
    """→ (recall, missing, core, core_missing). core = recall over ordinary words only (names left out)."""
    toks = tokens(text)
    want = [north(w) for w, _ in toks]
    got = [north(_LETTER.get(w, w)) for w in words(spell_numbers(heard))]
    if not want:
        return 1.0, [], 1.0, []
    sm = difflib.SequenceMatcher(a=want, b=got, autojunk=False)
    hit = [False] * len(want)
    for tag, a0, a1, b0, b1 in sm.get_opcodes():
        if tag == "equal":
            for i in range(a0, a1):
                hit[i] = True
        elif tag == "replace":  # near-misses (Whisper spelling) count as heard
            for k, i in enumerate(range(a0, a1)):
                j = b0 + k
                if j < b1 and difflib.SequenceMatcher(a=want[i], b=got[j]).ratio() >= 0.6:
                    hit[i] = True
    missing = [toks[i][0] for i, h in enumerate(hit) if not h]
    core_idx = [i for i, (_, name) in enumerate(toks) if not name]
    core_missing = [toks[i][0] for i in core_idx if not hit[i]]
    core = (sum(hit[i] for i in core_idx) / len(core_idx)) if core_idx else 1.0
    return sum(hit) / len(want), missing, core, core_missing


def main() -> None:
    import whisper

    jobs = json.loads(open(sys.argv[1], encoding="utf-8").read())
    model = whisper.load_model(WHISPER_MODEL)
    out = {}
    for n, j in enumerate(jobs, 1):
        r = model.transcribe(j["wav"], language=j.get("language", "vi"), fp16=False, temperature=0.0, condition_on_previous_text=False)
        heard = r.get("text", "").strip()
        rec, miss, core, core_miss = score(j["text"], heard)
        out[j["id"]] = {"heard": heard, "recall": round(rec, 3), "missing": miss, "core": round(core, 3), "core_missing": core_miss}
        print(f"  verify [{n}/{len(jobs)}] {j['id']}: {rec:.2f}", file=sys.stderr, flush=True)
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
