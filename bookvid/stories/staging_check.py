"""Does each beat SHOW the action its line tells? A small verb lexicon (Vietnamese + English; Japanese / Korean lines are
skipped) maps an action to what the cast must contain. Used at import: warnings + a fix prompt for the chatbot."""

from __future__ import annotations

import re

from .schema import USES, Beat

# action → (pattern, check(beat) -> bool, hint)
def _postures(b: Beat) -> set[str]:
    return {(m.pose or "").lower() for m in b.cast} | {(m.pose_after or "").lower() for m in b.cast}


def _acts(b: Beat) -> set[str]:
    return {m.act for m in b.cast if m.act}


RULES: list[tuple[str, re.Pattern, object, str]] = [
    ("nằm", re.compile(r"\b(nằm|ngã (xuống|lăn)|ngất|gục xuống|ngủ thiếp|lay (down|in|on)|lying|collapsed|fell (down|to the ground)|passed out|asleep)\b", re.I),
     lambda b: bool(_postures(b) & {"lying", "sleeping", "dead", "unconscious", "falling"}) or any(m.action == "fall" for m in b.cast),
     'pose "lying" / "sleeping" (+ "on" a bed) hoặc pose_after "lying"'),
    ("ngồi", re.compile(r"\b(ngồi|sat (down|on|in|at)|sitting (on|in|at|by)|seated)\b", re.I), lambda b: "sitting" in _postures(b), 'pose "sitting" (+ "on" ghế / giường…)'),
    ("quỳ", re.compile(r"\b(quỳ|knelt|kneel(s|ing)?)\b", re.I), lambda b: bool(_postures(b) & {"kneeling", "praying"}) or "kneel-before" in _acts(b), 'pose "kneeling"'),
    ("treo", re.compile(r"\b(treo lơ lửng|đu (người|trên)|bám (vào|lấy) (dây|cột|cành|mép)|hung from|hanging from|dangling)\b", re.I),
     lambda b: "hanging" in _postures(b), 'pose "hanging" + "on" (cột buồm / dây / cành…)'),
    ("leo", re.compile(r"\b(leo|trèo|climb(s|ed|ing)?)\b", re.I), lambda b: "climbing" in _postures(b), 'pose "climbing" + "on" (thang / dây / cột…)'),
    ("đi / chạy", re.compile(r"\b(bước (tới|vào|ra|đến|lại)|chạy|lao (tới|vào|ra|đến)|bỏ đi|đi (tới|về phía|vào|ra|đến)|walk(s|ed)? (in|to|over|away|up)|ran|runs|rushed|stormed)\b", re.I),
     lambda b: any(m.to or m.action.startswith(("enter", "exit")) or m.act in ("chase", "snatch", "carry", "drag") or (m.pose or "") in ("walking", "running", "sneaking") for m in b.cast),
     '"to": <slot> (hoặc action enter-/exit-, act "chase")'),
    ("đưa / trao", re.compile(r"\b(đưa (cho|lại)|trao|tặng|dúi vào tay|gave|hands (it|him|her|the|over)|handed|offered)\b", re.I), lambda b: bool(_acts(b) & {"give", "take"}),
     'act "give" + "with" + "holding": <đồ vật>'),
    ("giật / cướp", re.compile(r"\b(giật|giằng|cướp|chộp|grab(s|bed)?|snatch(es|ed)?|seized|stole)\b", re.I), lambda b: bool(_acts(b) & {"snatch", "take"}),
     'act "snatch" + "with" + "holding"'),
    ("ôm", re.compile(r"\b(ôm (lấy|chầm|chặt)?|hug(s|ged)?|embraced)\b", re.I), lambda b: "hug" in _acts(b) or "hugging" in _postures(b), 'act "hug" + "with"'),
    ("đẩy", re.compile(r"\b(đẩy|xô (ngã|vào|đẩy|ra)|pushed|shoved)\b", re.I), lambda b: "push" in _acts(b), 'act "push" + "with" (người bị đẩy: pose_after "lying" nếu ngã)'),
    ("đánh", re.compile(r"\b(đánh (vào|nó|hắn|anh|cô|ông|bà|cho)|tát|đấm|đá (vào|văng)|slapped|punched|struck|hit him|hit her)\b", re.I), lambda b: bool(_acts(b) & {"hit", "fight"}), 'act "hit" / "fight" + "with"'),
    ("cõng / bế", re.compile(r"\b(cõng|bế|vác (người|anh|cô|cậu|ông|bà)|carried|carrying (him|her))\b", re.I), lambda b: "carry" in _acts(b), 'act "carry" + "with"'),
    ("lạy", re.compile(r"\b(lạy|sụp lạy|phủ phục|bowed (down )?to the ground|prostrat)", re.I), lambda b: bool(_postures(b) & {"prostrating"}) or "prostrate-before" in _acts(b), 'pose "prostrating" / act "prostrate-before"'),
    ("cưỡi", re.compile(r"\b(cưỡi|phi ngựa|rode|riding|mounted)\b", re.I), lambda b: "riding" in _postures(b) or "ride" in _acts(b), 'pose "riding" + "on" (con vật / xe)'),
    ("bơi", re.compile(r"\b(bơi|swam|swimming)\b", re.I), lambda b: "swimming" in _postures(b), 'pose "swimming"'),
    ("trói", re.compile(r"\b(trói|tied (him|her|them) up|bound)\b", re.I), lambda b: "tied-up" in _postures(b) or bool(_acts(b) & {"tie-up", "untie"}), 'act "tie-up" / pose "tied-up"'),
    ("nấp / trốn", re.compile(r"\b(nấp|núp|trốn sau|rình|hid (behind|in)|hiding|spied)\b", re.I), lambda b: bool(_postures(b) & {"hiding", "crouching"}) or bool(_acts(b) & {"hide-from", "spy-on"}), 'pose "hiding" + "on" (bụi / tường…)'),
    ("ném / bắn", re.compile(r"\b(ném|quăng|bắn (tên|cung)|threw|throws|shot an arrow)\b", re.I), lambda b: bool(_acts(b) & {"throw-at", "shoot"}) or bool(_postures(b) & {"throwing", "shooting"}), 'act "throw-at" / "shoot" hoặc pose "throwing"'),
    ("dắt / kéo", re.compile(r"\b(dắt|kéo tay|lôi (đi|ra|vào)|led (him|her)|pulled)\b", re.I), lambda b: bool(_acts(b) & {"lead", "pull", "drag", "arrest"}), 'act "lead" / "pull" / "drag"'),
    ("bắt giữ", re.compile(r"\b(bắt giữ|bắt (lấy|trói)|tóm|áp giải|arrested|seized)\b", re.I), lambda b: bool(_acts(b) & {"arrest", "tie-up", "snatch"}), 'act "arrest" + "with"'),
    ("việc tay", re.compile(r"\b(ăn (cơm|bánh|cháo)|uống|đọc (thư|sách)|viết (thư)?|quét|nấu|cuốc|chặt củi|bổ củi|câu cá|khâu|dệt|rót|gọi điện|đếm tiền|thắp|gánh|thổi sáo|cấy|giặt|ate|eating|drank|drinking|read the|reading|writing|swept|sweeping|cooked|cooking|digging|chopping|fishing|sewing|weaving|pouring)\b", re.I),
     lambda b: bool(_postures(b) & set(USES)), 'pose = động tác tương ứng (eating, drinking, reading, writing, sweeping, cooking, digging, chopping, fishing, sewing, pouring, phoning, counting-money, lighting, carrying-pole, playing-flute, planting, washing…)'),
    ("cầm / xách", re.compile(r"\b(cầm|xách|ôm (cái|chiếc|bó)|holding|carrying a|carried a)\b", re.I), lambda b: any(m.holding for m in b.cast), '"holding": <đồ vật>'),
]


def check(beats: list[Beat]) -> list[tuple[str, str, str]]:
    """[(beat id, action, hint)] for beats whose line tells an action the cast does not show."""
    out = []
    for b in beats:
        if not b.cast or not b.place or re.search(r"[぀-ヿ가-힯]", b.line):
            continue
        for name, pat, ok, hint in RULES:
            if pat.search(b.line) and not ok(b):
                out.append((b.id, name, hint))
    return out
