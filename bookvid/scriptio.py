"""Write a script with ANY AI (Gemini, ChatGPT, …) or by hand — no API key, no vendor lock-in.

    bookvid prompt <slug>            → books/<slug>/prompt.txt  (paste into any chatbot)
    bookvid import <slug> [file]     ← chatbot answer (JSON, fenced or not) or script.md (Markdown)

Markdown format (also what `script.md` is regenerated as, so you can edit it directly):

    # Tiêu đề video
    Sách: Atomic Habits — James Clear

    ## PHƯƠNG PHÁP 1% | mà ít ai chịu làm đến cùng!

    ### zoom-in
    Bạn đã bao giờ quyết tâm học 3 giờ mỗi ngày, rồi bỏ cuộc sau một tuần chưa?
    🎨 the main character sits at a desk piled with books, three wall clocks behind him
    🏷 3 giờ @ 3 giờ @ top-left

    ---
    Mô tả: Tóm tắt Atomic Habits dễ hiểu nhất.
    Hashtag: #reviewsach #atomichabits

Ids are optional when writing by hand ("### zoom-in"); once imported they appear as
"### s01b01 · zoom-in" — keep them so edits stay stable.
"""

from __future__ import annotations

import json
import re

from .llm import duration_text, system_prompt
from .schema import CAMERAS, SLOTS, Script, ScriptError, resolve_slot

# ── prompts for any chatbot ─────────────────────────────────────────────────
# Structure-only example: placeholders, no real book content (so the AI never copies it).
EXAMPLE = {
    "book_title": "<tên sách>",
    "book_author": "<tác giả>",
    "video_title": "<tiêu đề video gây tò mò>",
    "description": "<mô tả bài đăng 2–4 câu>",
    "hashtags": ["<hashtag>", "<hashtag>"],
    "characters": [
        {"name": "<the ... — English name, used verbatim in image_prompt>", "look": "<fixed appearance in English: age, hair, clothes + colors, signature accessory>"}
    ],
    "sections": [
        {
            "id": "s01",
            "title": "<TIÊU ĐỀ CHƯƠNG IN HOA>",
            "subtitle": "<câu móc viết tay>",
            "beats": [
                {
                    "id": "s01b01",
                    "narration": "<lời đọc 1–2 câu>",
                    "image_prompt": "<one concrete scene in English: character names (no appearance), action, emotion, objects, left/right layout>",
                    "camera": "zoom-in",
                    "labels": [{"text": "<nhãn ngắn>", "anchor": "<cụm từ nguyên văn trong lời đọc>", "slot": "top-left"}],
                }
            ],
        }
    ],
}

PROMPT = """{system}

ĐỊNH DẠNG TRẢ LỜI (bắt buộc)
- Chỉ trả lời DUY NHẤT một khối ```json ... ``` theo đúng cấu trúc ví dụ dưới, không giải thích thêm.
- camera ∈ {cameras}
- slot ∈ {slots}

Cấu trúc bắt buộc (<…> là chỗ bạn điền nội dung thật):
```json
{example}
```

──────────────────────────────
Sách: {title} — {author}
{duration}

GHI CHÚ ĐỌC SÁCH CỦA TÔI (có thể trống hoặc sơ sài — khi đó dựa vào nội dung thật của sách):
<notes>
{notes}
</notes>

Hãy viết kịch bản hoàn chỉnh theo đúng định dạng trên.
⛔ Nhắc lại: chỉ dùng nội dung THẬT của cuốn sách (file đính kèm nếu có, ghi chú, hiểu biết chính xác về sách) — không bịa chi tiết, trích dẫn hay số liệu. Độ dài BẮT BUỘC nằm trong khoảng thời lượng đã nêu, bằng nội dung có thật trong sách."""

FIX_PROMPT = """Kịch bản JSON bạn vừa gửi có lỗi:

    {error}

Hãy sửa đúng lỗi này và gửi lại TOÀN BỘ kịch bản trong một khối ```json``` duy nhất, không giải thích."""


def build_prompt(*, notes: str, title: str, author: str, min_minutes: float, max_minutes: float, wpm: int, main_character: str) -> str:
    return PROMPT.format(
        system=system_prompt(main_character),
        cameras=" | ".join(CAMERAS),
        slots=" | ".join(SLOTS),
        example=json.dumps(EXAMPLE, ensure_ascii=False, indent=2),
        title=title,
        author=author,
        duration=duration_text(min_minutes, max_minutes, wpm),
        notes=re.sub(r"<!--.*?-->", "", notes, flags=re.S).strip(),  # drop template hints
    )


def check_duration(script: Script, min_minutes: float, max_minutes: float, wpm: int) -> str | None:
    """Estimated narration length must fall inside the allowed range (words / words-per-minute)."""
    words = script.word_count()
    lo, hi = int(min_minutes * wpm), int(max_minutes * wpm)
    est = words / wpm
    if words < lo:
        return (f"kịch bản quá NGẮN: {words} từ ≈ {est:.1f} phút, cần {lo}–{hi} từ ({min_minutes:g}–{max_minutes:g} phút). "
                f"Hãy bổ sung thêm khoảng {lo - words}–{(lo + hi) // 2 - words} từ bằng nội dung có thật trong sách.")
    if words > hi:
        return (f"kịch bản quá DÀI: {words} từ ≈ {est:.1f} phút, cần {lo}–{hi} từ ({min_minutes:g}–{max_minutes:g} phút). "
                f"Hãy rút gọn bớt khoảng {words - hi}–{words - (lo + hi) // 2} từ, giữ các ý quan trọng nhất.")
    return None


def fix_prompt(error: str) -> str:
    return FIX_PROMPT.format(error=error)


# ── parsing ─────────────────────────────────────────────────────────────────
def extract_json(text: str) -> dict | None:
    """Pull the script object out of a chatbot reply: fenced block first, else the outermost {...}."""
    candidates = re.findall(r"```(?:json)?\s*(\{.*?\})\s*```", text, flags=re.S)
    first, last = text.find("{"), text.rfind("}")
    if first != -1 and last > first:
        candidates.append(text[first : last + 1])
    for c in candidates:
        # Try verbatim first: “curly quotes” inside Vietnamese strings are legal JSON content.
        # Only if that fails, repair common copy/paste damage (trailing commas, curly delimiters).
        no_trailing = re.sub(r",\s*([}\]])", r"\1", c)
        for variant in (c, no_trailing, no_trailing.replace("“", '"').replace("”", '"')):
            try:
                obj = json.loads(variant)
            except json.JSONDecodeError:
                continue
            if isinstance(obj, dict) and "sections" in obj:
                return obj
    return None


SEC_RE = re.compile(r"^##\s+(?:\[(?P<id>s\d{2})\]\s*)?(?P<title>[^|]+?)\s*(?:\|\s*(?P<sub>.*))?$")
BEAT_RE = re.compile(r"^###\s*(?:(?P<id>[a-z0-9_-]+)\s*·\s*)?(?P<cam>[a-z-]+)?\s*$")


def parse_markdown(text: str) -> dict:
    lines = text.splitlines()
    data: dict = {"sections": [], "hashtags": [], "description": "", "characters": []}
    sec: dict | None = None
    beat: dict | None = None
    narr: list[str] = []
    tail = False

    def close_beat() -> None:
        nonlocal beat, narr
        if beat is not None:
            beat["narration"] = " ".join(" ".join(narr).split())
        beat, narr = None, []

    for no, raw in enumerate(lines, 1):
        line = raw.strip()
        if tail:
            if line.lower().startswith(("mô tả:", "mo ta:", "description:")):
                data["description"] = line.split(":", 1)[1].strip()
            elif line.lower().startswith(("hashtag:", "hashtags:")):
                data["hashtags"] = [h.lstrip("#") for h in line.split(":", 1)[1].split() if h.strip("#")]
            continue
        if not line or line.startswith("<!--"):
            continue
        if line == "---":
            close_beat()
            tail = True
        elif line == "###" or line.startswith("### "):
            close_beat()
            if sec is None:
                raise ScriptError(f"dòng {no}: beat '###' phải nằm trong một section '##'")
            m = BEAT_RE.match(line)
            cam = (m.group("cam") if m else None) or "zoom-in"
            if cam not in CAMERAS:
                raise ScriptError(f"dòng {no}: camera '{cam}' không hợp lệ ({', '.join(CAMERAS)})")
            beat = {"id": (m.group("id") if m else None) or "", "camera": cam, "image_prompt": "", "labels": []}
            sec["beats"].append(beat)
        elif line.startswith("## "):
            close_beat()
            m = SEC_RE.match(line)
            if not m:
                raise ScriptError(f"dòng {no}: section phải có dạng '## TIÊU ĐỀ | câu phụ'")
            sec = {"id": m.group("id") or "", "title": m.group("title").strip(), "subtitle": (m.group("sub") or "").strip(), "beats": []}
            data["sections"].append(sec)
        elif line.startswith("# "):
            data["video_title"] = line[2:].strip()
        elif line.lower().startswith("sách:") and sec is None:
            book = line.split(":", 1)[1]
            title, _, author = book.partition("—") if "—" in book else book.partition(" - ")
            data["book_title"], data["book_author"] = title.strip(), author.strip()
        elif line.startswith("> ") and sec is not None and not sec["beats"]:
            sec["subtitle"] = line[2:].strip()
        elif line.startswith("👤"):
            name, sep, look = line.lstrip("👤").partition("=")
            if not sep or not name.strip() or not look.strip():
                raise ScriptError(f"dòng {no}: nhân vật phải có dạng '👤 the name = appearance'")
            data["characters"].append({"name": name.strip(), "look": look.strip()})
        elif line.startswith("🎨"):
            if beat is None:
                raise ScriptError(f"dòng {no}: 🎨 phải nằm trong một beat '###'")
            beat["image_prompt"] = line.lstrip("🎨").strip()
        elif line.startswith("🏷"):
            if beat is None:
                raise ScriptError(f"dòng {no}: 🏷 phải nằm trong một beat '###'")
            parts = [p.strip() for p in line.lstrip("🏷").split("@")]
            text_ = parts[0]
            anchor = parts[1] if len(parts) > 1 and parts[1] else text_
            slot = resolve_slot(parts[2] if len(parts) > 2 and parts[2] else "top-left")
            beat["labels"].append({"text": text_, "anchor": anchor, "slot": slot})
        elif beat is not None:
            narr.append(line)
        else:
            raise ScriptError(f"dòng {no}: không hiểu dòng này (lời đọc phải nằm dưới một '###'): {line[:60]}")
    close_beat()
    assign_ids(data)
    return data


def assign_ids(data: dict) -> None:
    """Fill missing section/beat ids without renaming existing ones (keeps caches stable)."""
    used = {b.get("id") for s in data.get("sections", []) for b in s.get("beats", []) if b.get("id")}
    for i, s in enumerate(data.get("sections", []), 1):
        if not s.get("id"):
            s["id"] = f"s{i:02d}"
        n = 0
        for b in s.get("beats", []):
            if b.get("id"):
                continue
            while True:
                n += 1
                cand = f"{s['id']}b{n:02d}"
                if cand not in used:
                    break
            b["id"] = cand
            used.add(cand)


def parse_any(text: str) -> Script:
    """Accept a chatbot answer (JSON somewhere in it) or the Markdown format."""
    obj = extract_json(text)
    if obj is None:
        if not re.search(r"^###?\s", text, flags=re.M):
            raise ScriptError("không tìm thấy JSON kịch bản hay Markdown (## section / ### beat) trong file")
        obj = parse_markdown(text)
    else:
        assign_ids(obj)
    return Script.from_dict(obj)


def to_markdown(script: Script) -> str:
    out = [f"# {script.video_title}", f"Sách: {script.book_title} — {script.book_author}", ""]
    if script.characters:
        out += ["<!-- Nhân vật: tên dùng trong 🎨 = ngoại hình cố định (tự gắn vào mọi tranh có nhân vật đó) -->"]
        out += [f"👤 {c.name} = {c.look}" for c in script.characters] + [""]
    for s in script.sections:
        out += [f"## [{s.id}] {s.title} | {s.subtitle}".rstrip(" |"), ""]
        for b in s.beats:
            out.append(f"### {b.id} · {b.camera}")
            out.append(b.narration)
            out.append(f"🎨 {b.image_prompt}")
            for lab in b.labels:
                out.append(f"🏷 {lab.text} @ {lab.anchor} @ {lab.slot}")
            out.append("")
    out += ["---", f"Mô tả: {script.description}", "Hashtag: " + " ".join(f"#{h.lstrip('#')}" for h in script.hashtags)]
    return "\n".join(out) + "\n"
