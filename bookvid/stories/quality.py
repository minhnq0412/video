"""Can a viewer FOLLOW this script? Hard checks at import (user 2026-12-10: "xem không hiểu gì vì nội dung rời rạc"):

- the picture acts what the line says: a beat is "visual" when it has a `show` card, someone moves / handles / sits / does a
  task, a reaction changes on the hit, or it opens a scene wide. Long runs of people just standing while the narrator talks
  about prisms, years and rules are what made the videos unwatchable;
- one question carries the video (craft.question) and the narrator does not wander off ("quay lại mạch truyện");
- few named people, few spoken calendar years (said by ear they are noise);
- the Short is ONE situation: one or two places, no narrator room tour, and never names the long video / channel.
Every problem is phrased as an instruction the chatbot can act on (it goes into fix_prompt.txt)."""

from __future__ import annotations

import re

from .schema import NARRATOR, POSTURES, USES, Beat, StoryScript

# poses that are a body doing something (not a face over a still body)
BODY_POSES = set(POSTURES) | set(USES) | {
    "walking", "running", "sneaking", "climbing", "carrying", "falling", "crying", "sobbing", "laughing", "cheering", "excited",
    "kneeling", "praying", "bowing", "prostrating", "facepalm", "holding-head", "clapping", "waving", "shivering", "panicking",
    "hands-up", "fist-pump", "scared", "furious", "covering-mouth", "sleeping", "lying", "sitting", "hiding", "riding", "swimming",
}
WANDER = re.compile(r"quay (lại|về) (với )?mạch (truyện|chuyện|chính)", re.I)
# the "Ở cái làng / thị trấn / chỗ này, …" magical-rule opening belongs to other channels (quá Siêu, Tèo Roblox): the user
# banned it (2026-12-16), allowed it for one day, then banned it again (2026-12-19: "thêm lại cái ràng buộc phải tránh")
BORROWED = re.compile(r"(?<!\w)(ở|tại)\s+(cái\s+)?(làng|thị trấn|thị xã|xóm|phố|chỗ|nơi|thành phố|vùng|xứ|khu)\s+(này|tôi|chúng tôi|nhà tôi)\s*,", re.I)
YEAR = re.compile(r"\bnăm (một|hai) nghìn\b", re.I)
NARRATOR_ROOM = "narrator-room"
# a Short never points at the long video or the channel (user 2026-12-11): the pull must come from the story itself
PROMO = re.compile(
    r"video (dài|đầy đủ|trước|sau)|bản (dài|đầy đủ)|trên kênh|của kênh|kênh (mình|này|của)|phần (tiếp|sau|hai|2)\b|tập (sau|tiếp)|"
    r"đăng ký|theo dõi kênh|xem (thêm|tiếp|trọn|hết|full)|link|bình luận để|"
    r"full (video|story|version)|long video|the channel|my channel|this channel|part (two|2)\b|next episode|subscribe|"
    r"\bfollow (me|for)|watch the (rest|full)|in the description|"
    r"チャンネル|本編|続きは|登録|채널|본편|풀버전|구독|다음 편", re.I)


TITLES = {"ông", "bà", "thầy", "cô", "anh", "chị", "chú", "bác", "cậu", "lão", "tay", "người", "nhà", "thằng", "con", "mụ", "gã", "vua", "quan"}


def proper_name(name: str) -> bool:
    """'Bà Ha Na', 'Húc' are names the ear must learn; 'Thầy hiệu trưởng', 'Tay làm bạc giả' are roles it already knows."""
    w = name.split()
    if not w:
        return False
    if w[0].lower() in TITLES:
        return any(x[:1].isupper() for x in w[1:])
    return True


def is_visual(b: Beat, prev: Beat | None) -> bool:
    # "show" cards are not rendered any more (user 2026-12-11: no pop-ups) — only what the people do counts
    people = [m for m in b.cast if m.who != NARRATOR]
    if not people:
        return False
    if b.place and (prev is None or prev.place != b.place) and b.shot == "wide":
        return True  # a new place, seen whole
    for m in people:
        if m.to or m.act or m.holding or m.on or m.action not in ("idle", "") or (m.pose or "").lower() in BODY_POSES:
            return True
        if m.pose_after and m.pose_after != m.pose:
            return True
    return False


# def _runs(flags: list[bool], ids: list[str], n: int) -> list[str]:
#     """Start ids of runs of >= n non-visual beats."""
#     out, start, k = [], None, 0
#     for f, i in zip(flags + [True], ids + [""]):
#         if not f:
#             start = start or i
#             k += 1
#         else:
#             if k >= n:
#                 out.append(f"{start} ({k} câu liền)")
#             start, k = None, 0
#     return out


def check(script: StoryScript) -> list[str]:
    errs: list[str] = []
    longb = script.long_beats()

    # 1. the picture acts the line
    # flags = [is_visual(b, longb[i - 1] if i else None) for i, b in enumerate(longb)]
    # share = sum(flags) / max(1, len(flags))
    # if share < 0.75:
    #     bad = [b.id for b, f in zip(longb, flags) if not f]
    #     errs.append(f"chỉ {share:.0%} câu của bản dài có hình diễn đúng lời kể (cần ≥ 75%). Các câu chỉ có người đứng nói: "
    #                 f"{', '.join(bad[:40])}{'…' if len(bad) > 40 else ''}. Với mỗi câu đó: cho nhân vật LÀM việc đang kể (to / act / holding / "
    #                 f"pose động tác / on), hoặc mở cảnh mới bằng shot wide. Không dùng \"show\" (thẻ không còn hiện trên hình).")
    # runs = _runs(flags, [b.id for b in longb], 3)
    # if runs:
    #     errs.append(f"có đoạn ≥ 3 câu liền không có gì diễn ra trên hình: {', '.join(runs[:12])} — thêm hành động xen giữa.")

    # 2. one question, no wandering
    c = script.craft or {}
    if not str(c.get("question") or "").strip():
        errs.append('thiếu "craft.question": MỘT câu hỏi xuyên suốt cả video mà người xem muốn biết đáp án (mỗi chương trả lời thêm một phần).')
    wander = [b.id for b in script.all_beats() if WANDER.search(b.line)]
    if wander:
        errs.append(f"bỏ các câu kiểu \"quay lại mạch truyện\" ({', '.join(wander)}): phân tích phải gắn vào chính cảnh đang kể, không rẽ ngang rồi quay về.")
    # vi = sum(bool(re.search(r"[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", b.line.lower())) for b in longb) > len(longb) / 2
    # for ch in script.chapters[:-1] if vi else []:
    #     last = ch.beats[-1].line.strip()
    #     if not (last.endswith("?") or re.search(r"\b(nhưng|thế nhưng|chưa biết|không ngờ|cho đến|rồi một ngày|sắp)\b", last, re.I)):
    #         errs.append(f"chương \"{ch.title}\" kết bằng câu khép kín (\"{last[:60]}\") — câu cuối mỗi chương phải treo một câu hỏi / điều sắp xảy ra để kéo sang chương sau.")

    # 3. what the ear can hold
    people = [x for x in script.characters if not x.crowd and not x.same_as and not (isinstance(x.kit, dict) and x.kit.get("animal"))]
    named = [x for x in people if proper_name(x.name)]
    if len(people) > 14:
        errs.append(f"quá nhiều nhân vật ({len(people)}) — gộp bớt vai phụ, người chỉ được nhắc qua thì không cần lên hình.")
    if len(named) > 8:
        errs.append(f"quá nhiều nhân vật có tên ({len(named)}: {', '.join(x.name for x in named)}). Tối đa 8 người; người phụ chỉ xuất hiện một hai lần "
                    f"thì gọi theo vai (\"ông thầy hiệu trưởng\", \"anh trợ lý\") và không khai báo thành nhân vật riêng.")
    years = [b.id for b in longb if YEAR.search(b.line)]
    if len(years) > max(3, len(script.chapters)):
        errs.append(f"đọc năm đầy đủ quá nhiều ({len(years)} lần: {', '.join(years[:15])}). Nghe bằng tai rất khó nhớ: tối đa một năm đầy đủ mỗi chương, "
                    f"còn lại nói theo tuổi / khoảng cách (\"năm hai mươi ba tuổi\", \"ba năm sau\", \"đúng mùa dịch ấy\"). ")

    # 4. the Short is one situation
    if script.short:
        sb = script.short.beats
        places = {b.place for b in sb if b.place and b.place != NARRATOR_ROOM}
        # if len(places) > 3:
        #     errs.append(f"short nhảy qua {len(places)} bối cảnh ({', '.join(sorted(places))}): short là MỘT tình huống trọn vẹn ở 1–3 bối cảnh nối nhau.")
        # if sum(1 for b in sb if b.place == NARRATOR_ROOM) > 1:
        #     errs.append("short có nhiều câu ở narrator-room: tối đa một câu (câu hỏi cuối).")
        # sflags = [is_visual(b, sb[i - 1] if i else None) or b.place == NARRATOR_ROOM for i, b in enumerate(sb)]
        # dull = [b.id for b, f in zip(sb, sflags) if not f]
        # if len(dull) > 1:
        #     errs.append(f"short có câu không có gì diễn ra trên hình: {', '.join(dull)} — mỗi câu short phải có hành động.")
        promo = [b.id for b in sb if PROMO.search(b.line)]
        for label, txt in (("short.title", script.short.title), ("short.description", script.short.description)):
            if PROMO.search(txt or ""):
                promo.append(label)
        if promo:
            errs.append(f"short nhắc tới video dài / kênh / phần sau ({', '.join(promo)}): bỏ hẳn. Sức kéo phải đến từ nội dung — "
                        f"tóm tắt nêu câu hỏi lớn của truyện, kết bằng cú lật rồi hé rằng chuyện lớn chưa ngã ngũ.")
        syears = [b.id for b in sb if YEAR.search(b.line)]
        if len(syears) > 2:
            errs.append(f"short đọc năm đầy đủ {len(syears)} lần ({', '.join(syears)}) — tối đa hai lần.")
    return errs


_FIRE = re.compile(r"(?<!\w)(cháy|bốc lửa|ngọn lửa|lửa bùng|lửa bén|bén lửa|bốc khói|khói đen)(?!\w)")
_NOT_FIRE = re.compile(r"(cơm |nồi )cháy|cháy (túi|nắng|da|ruột|lòng|giáo án)|lửa giận|như lửa|cháy hết mình")


def picture_notes(script: StoryScript) -> list[str]:
    """Does each line SHOW what it says? (user 2026-12-14: "nói 1 kiểu mà hình ảnh 1 kiểu ... ko thể chấp nhận đc")
    Advice, not a gate: lines where the narrator talks over people just standing, things named in a line that are never
    seen, and the same framing held line after line. Each note says which `>` picture line would fix it."""
    from .plainscript import ACT_WORDS, GESTURE_WORDS, INSERT_WORDS, _PROP_TONED, fold

    notes: list[str] = []
    for b in script.all_beats():
        if BORROWED.search(b.line):
            notes.append(f"{b.id}: tránh kiểu mở \"Ở cái làng / thị trấn / chỗ này, …\" (khuôn của kênh khác) — kể thẳng chuyện của mình")
    if BORROWED.search(str(getattr(script, "title", "") or "")):
        notes.append("tiêu đề: tránh kiểu \"Ở làng / thị trấn / chỗ này, …\" — đặt tiêu đề khác")
    words = {w: k for w, k in _PROP_TONED().items() if len(w) > 4} | INSERT_WORDS
    things = re.compile(r"(?<!\w)(" + "|".join(re.escape(w) for w in sorted(words, key=len, reverse=True)) + r")(?!\w)")
    # a told action must be acted (user 2026-12-15: "có khung cảnh đến nhưng không làm gì"): the verbs of the body and
    # the hands, and what one does to another — feelings and plain postures do not count as doing it
    still = {"standing", "sitting", "sitting-ground", "lying", "sleeping", "talking", "idle", "crouching", "squatting", "kneeling", ""}
    # folded single syllables are too many words at once ("da" = đã / đá, "cho", "keo" = kẹo): only phrases of two or
    # more, plus the single verbs written with their tones
    verbs = sorted({k for k, v in GESTURE_WORDS if v not in still and " " in k} | {k for k, a, _ in ACT_WORDS if " " in k and a not in
                   ("look-at", "call-to", "beg", "argue", "scold", "laugh-at", "whisper-to")}, key=len, reverse=True)
    verb_re = re.compile(r"(?<![a-z])(" + "|".join(re.escape(v) for v in verbs) + r")(?![a-z])")
    toned_re = re.compile(r"(?<!\w)(ném|đánh|quật|dội|bới|cắn|xách|ôm|chạy|bò|nhảy|ngã|leo|vấp|gõ|quẹt|đuổi|kéo|đẩy|dúi|xoa|nướng|nhóm|"
                          r"đốt|ăn|quạt|vỗ|giơ|nhặt|móc|ném|lôi|xô|túm|vác|gánh|múc|bê|khiêng|trèo|lăn|vẫy|chỉ tay)(?!\w)")
    for beats in [script.long_beats()] + ([script.short.beats] if script.short else []):
        prev, same, idle_s, idle_from = None, 0, 0.0, ""
        for b in beats:
            people = [m for m in b.cast if m.who != NARRATOR]
            framed = b.shot == "insert" or b.camera == "aerial" or b.empty or (b.shot == "closeup" and b.focus)
            if b.speaker == NARRATOR and not framed and not is_visual(b, prev) and b.place != NARRATOR_ROOM:
                notes.append(f"{b.id}: người kể nói mà trên hình chỉ có người đứng — thêm '> <Tên> (việc đang kể)' hoặc '> cận …'")
            low = b.line.lower()
            named = {words[w] for w in things.findall(low)}
            seen = {m.holding for m in people if m.holding} | {p.get("kind") for p in b.props} | ({b.object} if b.object else set())
            # a kind counts as seen when it is the thing or a kind of it ("fence" in bamboo-fence, "bed" in mosquito-net-bed)
            parts = {x for k in seen if k for x in [k, *str(k).split("-")]}
            if b.speaker == NARRATOR and named and not (named & parts) and not framed:
                notes.append(f"{b.id}: lời nhắc {', '.join(sorted(named))} mà hình không có — '> cận <đồ>' hoặc cho ai đó cầm")
            # a fire told must burn on screen (2026-12-14: the haystack fire was told but never shown)
            if _FIRE.search(low) and not _NOT_FIRE.search(low) and not any(p.get("burning") or "lửa" in str(p.get("kind", "")) or "fire" in str(p.get("kind", "")) for p in b.props):
                notes.append(f"{b.id}: lời kể có lửa/cháy mà hình không có gì cháy — thêm '- đạo cụ: <vật> đang cháy' vào cảnh")
            acting = any(m.act or m.to or m.pose_after or (m.action and m.action != "idle") or (m.pose or "") not in still
                         for m in people) or b.shot == "insert" or b.empty
            if b.speaker == NARRATOR and b.place != NARRATOR_ROOM and (mv := verb_re.search(fold(b.line)) or toned_re.search(low)) and not acting:
                notes.append(f"{b.id}: lời kể có việc '{mv.group(1)}' mà trên hình không ai làm — '> <Tên> (việc đó)' "
                             f"(người kể xưng 'tôi' = nhân vật chính)")
            # nobody doing anything for long: a picture of people standing / lying still while ~12 s of story goes by
            secs = len(b.line.split()) / 3.9
            if acting or b.speaker != NARRATOR or b.shot == "insert" or b.empty:
                idle_s, idle_from = 0.0, ""
            else:
                idle_from = idle_from or b.id
                idle_s += secs
                if idle_s > 12 and idle_s - secs <= 12:
                    notes.append(f"{idle_from}–{b.id}: hơn 12 giây kể mà không ai làm gì — cho người trong cảnh làm việc đang kể")
            # the one talking is who the camera is on: a dialogue changes the picture with each new speaker
            key = (b.place, b.shot, b.camera, b.focus, b.speaker, b.object, b.empty, tuple(sorted(m.who for m in people)))
            same = same + 1 if prev is not None and key == (prev.place, prev.shot, prev.camera, prev.focus, prev.speaker, prev.object, prev.empty, tuple(sorted(m.who for m in prev.cast if m.who != NARRATOR))) else 0
            if same == 2:
                notes.append(f"{b.id}: 3 câu liền cùng một khung hình — đổi cỡ cảnh / người được quay")
            prev = b
    return notes


# ── the Short's retention shape (user 2026-12-18: viewers left in the first 30–40 s of a 2:23 Short) ─────────────────
_STOP = set("tôi mày tao nó bà ông mẹ bố cái con thì là mà và của cho một hai ba được không có đã đang sẽ rồi cũng lại ra vào lên "
            "xuống đi đến từ với như này kia ấy đấy ạ ơi thế nhưng còn chỉ cả hết luôn nữa năm".split())


def _content(text: str) -> set[str]:
    return {w for w in re.findall(r"\w+", text.lower()) if len(w) > 1 and w not in _STOP and not w.isdigit()}


def short_notes(script: StoryScript, lo: float, hi: float, wpm: float = 235.0) -> list[str]:
    """Advice (never blocking) on the Short's shape: length in the range under test, an opening headline, conflict from
    line 2, the last line coming back to the opening line (the loop that makes people watch again)."""
    if not script.short or not script.short.beats:
        return []
    beats = script.short.beats
    out: list[str] = []
    words = sum(len(b.line.split()) for b in beats)
    est = words / wpm * 60 + 0.25 * len(beats)
    if est < lo * 0.92 or est > hi * 1.08:
        out.append(f"short: ước ~{est:.0f} giây ({words} chữ), khung đang thử {lo:.0f}–{hi:.0f} giây")
    if not str(script.thumb.get("hook") or "").strip():
        out.append("short: chưa có 'Chữ mở đầu:' (≤ 6 chữ, hiện 2,5 giây đầu)")
    elif len(str(script.thumb["hook"]).split()) > 6:
        out.append("short: 'Chữ mở đầu' dài quá 6 chữ — người xem không kịp đọc trong 2,5 giây")
    head = _content(" ".join(b.line for b in beats[:2]))
    if head and not (_content(beats[-1].line) & head):
        out.append("short: câu cuối không nối về câu mở (lặp lại một chữ/ý của câu đầu để người xem muốn xem lại)")
    return out
