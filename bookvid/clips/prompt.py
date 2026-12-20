"""Prompt for any chatbot (Gemini, ChatGPT, …) + parsing its answer into a ClipScript."""

from __future__ import annotations

import json
import re

from . import ClipError
from .schema import ACTIONS, CAMERAS, EFFECTS, POSES, SIZES, SLOTS, TRANSITIONS, ClipScript

EXAMPLE = {
    "kind": "what-if",
    "title": "<tiêu đề gây tò mò, <= 60 ký tự>",
    "description": "<caption bài đăng 1–2 câu>",
    "hashtags": ["<hashtag>", "<hashtag>"],
    "cover": {"big": "<ảnh bìa: câu móc 2–5 chữ, gắt và đúng nội dung, vd THỨC TRẮNG 24 GIỜ?>", "beat": "<beat có cảnh và biểu cảm mạnh nhất, ghi theo thứ tự: b05 = beat thứ năm>"},
    "sources": ["<nguồn khoa học chính, VD: WHO 2023 — ...>"],
    "characters": [{"name": "<the guard — English>", "look": "<fixed appearance in English: outfit + colours, hat…>"}],
    "beats": [
        {
            "narration": "<một câu ngắn tiếng Việt, 2–4 giây>",
            "scene": "<English: ONLY the place — room/landscape, objects, lighting, time of day. NO people>",
            "cast": [
                {"who": "the hero", "pose": "shocked", "at": "center", "action": "jump", "pose_after": "", "size": "medium"}
            ],
            "camera": "zoom-in",
            "effect": "none",
            "transition": "auto",
            "hit": "<cụm từ nguyên văn trong narration — lúc nói tới thì action / pose_after / punch / effect bật>",
        }
    ],
}

KIND_RULES = {
    "what-if": """THỂ LOẠI: TÌNH HUỐNG GIẢ ĐỊNH ("Điều gì xảy ra nếu…")
- Kể ở ngôi thứ hai: "bạn". "Bạn" chính là nhân vật "the hero" trong mọi scene.
- Câu 1 là hook: đặt thẳng tình huống, gây tò mò ngay (vd: "Bạn vừa bị nhốt vào nhà tù an ninh nhất thế giới.").
- Diễn biến theo từng bước cụ thể, mỗi bước có hậu quả bất ngờ; dùng chi tiết/số liệu có thật nếu có.
- Kết bằng một cú twist hoặc kết luận gọn, không kêu gọi like/follow.""",
    "story": """THỂ LOẠI: KỂ CHUYỆN / SỰ THẬT THÚ VỊ
- Kể ở ngôi thứ ba, nhịp nhanh. Nhân vật chính dùng "the hero" trong scene (trừ khi nhân vật khác hợp hơn — khi đó khai báo trong characters).
- Câu 1 là hook gây tò mò (một sự thật khó tin, một câu hỏi).
- Chỉ dùng sự thật có thật; không chắc thì nói giảm ("người ta kể rằng…").
- Kết bằng cú twist hoặc bài học một câu.""",
}

PROMPT = """Bạn là biên kịch cho kênh video ngắn hoạt hình người que (TikTok / YouTube Shorts, khung dọc 9:16).

{kind_rules}

CHÍNH XÁC KHOA HỌC (BẮT BUỘC — kênh chủ yếu nói về sức khoẻ)
- TUYỆT ĐỐI không bịa: mọi sự thật, con số, cơ chế phải theo kiến thức khoa học đã được công nhận rộng rãi
  (khuyến cáo của WHO, CDC, NHS, hiệp hội chuyên ngành, nghiên cứu được trích dẫn nhiều). Không chắc thì KHÔNG nói.
- KHÔNG nói quá để giật gân: không biến "tăng nguy cơ" thành "chắc chắn bị", không "tổn thương vĩnh viễn", "chết ngay",
  "phá huỷ" khi khoa học không nói vậy. Cái hấp dẫn đến từ sự thật thú vị, không đến từ doạ dẫm.
- Con số: chỉ dùng số có nguồn rõ ràng, ghi đúng mức độ ("khoảng", "trung bình", "ở người khoẻ mạnh", "tuỳ người").
  Kết quả từ MỘT nghiên cứu nhỏ hoặc MỘT người thì phải nói rõ là vậy. Không bịa phần trăm cho đẹp.
- Phân biệt rõ: điều đã chắc chắn / điều còn đang tranh luận ("các nhà khoa học vẫn đang tranh luận…").
- Hiệu ứng nghiêm trọng (ngộ độc, đột quỵ…) chỉ nói khi đúng điều kiện thật sự gây ra nó, và nói đúng điều kiện đó.
- Không khuyên dùng thuốc, liều lượng, hay thay thế bác sĩ. Có triệu chứng đáng lo thì câu chốt là "hãy đi khám".
- Không lặp lại các "kiến thức" phổ biến trên mạng nhưng sai (uống nước đá khi nắng gây đột quỵ, nhai kẹo khi đói gây loét…);
  nếu nhắc thì để bác bỏ.
- Ở trường "sources" ghi 1–3 nguồn chính (tên tổ chức / tác giả + năm), để người làm video kiểm tra lại.

NHỊP VÀ ĐỘ DÀI
- Tổng lời đọc khoảng {min_words}–{max_words} từ (≈ {min_s}–{max_s} giây).
- Mỗi beat = MỘT câu ngắn (6–14 từ) = một hình. Cắt cảnh nhanh, câu nào cũng phải đẩy câu chuyện đi.
- Viết tiếng Việt nói tự nhiên; số viết bằng chữ ("ba mươi năm"), không viết tắt, không emoji.

BỐI CẢNH (trường "scene", tiếng Anh) — nền được vẽ RIÊNG, nhân vật được dán lên sau
- "scene" chỉ tả NƠI CHỐN: phòng/cảnh vật, đồ vật, ánh sáng, giờ trong ngày. TUYỆT ĐỐI không có người trong scene.
- Bối cảnh cụ thể, giàu chi tiết, có sàn/mặt đất ở nửa dưới khung để nhân vật đứng.
- Không chữ, không bảng hiệu có chữ.

NHÂN VẬT TRÊN CẢNH (trường "cast", tối đa 3 người)
- who: "the hero" (nhân vật chính) hoặc tên nhân vật phụ đã khai báo trong "characters". Cảnh chỉ có đồ vật thì để cast rỗng [].
- pose: chọn một trong: {poses}. Hoặc viết một tư thế ngắn bằng tiếng Anh nếu thật cần (vd "holding a big coffee mug").
- at ∈ {slots}; size ∈ {sizes} (medium là bình thường).
- action ∈ {actions}:
  idle = đứng thở; bounce = nhún nhảy vui; shake = run rẩy; pop-in = bật vào cảnh; enter-left/enter-right = chạy vào từ mép trái/phải;
  exit-left/exit-right = rời khỏi cảnh lúc "hit"; jump = nhảy bật lên lúc "hit"; fall = rơi từ trên xuống lúc "hit"; spin = xoay một vòng lúc "hit".
- pose_after (không bắt buộc): tư thế đổi sang đúng lúc "hit" — tạo cảm giác nhân vật cử động (vd standing → shocked, tired → lying).
- Giữ cùng nhân vật ở cùng vị trí giữa các cảnh liền nhau để mạch hình liền lạc.

CAMERA VÀ HIỆU ỨNG
- camera ∈ {cameras}. "punch" = zoom giật mạnh vào nhân vật đúng lúc "hit" — cho khoảnh khắc kịch tính (tối đa 1/3 số beat).
- effect ∈ {effects}. "shake" = rung màn hình; "flash" = chớp trắng. Đa số beat để "none".
- transition ∈ {transitions} = cách cảnh này xuất hiện. "auto" (để máy chọn) là đủ cho đa số beat; "cut" cho cú bất ngờ; "zoom" khi chuyển sang nơi khác.
- "hit" = cụm từ NGUYÊN VĂN trong narration nơi khoảnh khắc đó rơi vào (để trống = đầu cảnh).

ĐỊNH DẠNG TRẢ LỜI (bắt buộc)
- Chỉ trả lời DUY NHẤT một khối ```json ... ``` đúng cấu trúc dưới, không giải thích.
- "kind" = "{kind}".

```json
{example}
```

──────────────────────────────
Ý TƯỞNG: {idea}

GHI CHÚ THÊM CỦA TÔI (có thể trống — khi đó tự dựng câu chuyện từ ý tưởng, dùng sự thật có thật):
<notes>
{notes}
</notes>
"""

# Puppet mode: poses the vector rig can act (studio/src/story/KitFigure.tsx POSE_MAP) and the parts shelf.
KIT_POSES = [p for p in __import__("bookvid.stories.schema", fromlist=["POSES"]).POSES if p not in ("talking", "aiming")]

PUPPET_CAST = """NHÂN VẬT TRÊN CẢNH (trường "cast", tối đa 3 người) — nhân vật là CON RỐI hoạt hình vẽ sẵn, KHÔNG được vẽ bằng AI
- who: "the hero" (nhân vật chính: tóc đen dựng cố định, trang phục do hệ thống tự đổi theo từng clip, đừng tự mô tả quần áo của the hero) hoặc tên nhân vật phụ
  đã khai báo trong "characters". Cảnh chỉ có đồ vật / phong cảnh thì để cast rỗng [].
- pose: CHỈ chọn trong: {poses}.
- at ∈ {slots}; size ∈ {sizes} (medium là bình thường).
- action ∈ {actions}:
  idle = đứng thở; bounce = nhún nhảy vui; shake = run rẩy; pop-in = bật vào cảnh; enter-left/enter-right = chạy vào từ mép trái/phải;
  exit-left/exit-right = rời khỏi cảnh lúc "hit"; jump = nhảy bật lên lúc "hit"; fall = rơi từ trên xuống lúc "hit"; spin = xoay một vòng lúc "hit".
- pose_after (không bắt buộc): tư thế đổi sang đúng lúc "hit" (vd standing → shocked, tired → lying).
- BIỂU CẢM: nét mặt con rối do pose quyết định, và người xem Shorts giữ lại vì nét mặt. Vì vậy:
  + the hero lộ cảm xúc rõ, cường điệu kiểu truyện tranh, ở mọi cảnh có mặt: ngạc nhiên, sợ, đau, mệt, khoái chí,
    ghê tởm, bối rối, ngượng, choáng, ranh mãnh. Chọn cảm xúc đúng với điều đang được kể.
  + Các pose mặt trơn (standing, sitting, walking, pointing, on-phone, bowing) chỉ dùng khi thật cần, và khi dùng
    thì bắt buộc có pose_after mang cảm xúc.
  + Ít nhất hai phần ba số cảnh có pose_after để mặt đổi ngay trong cảnh, vd happy rồi shocked, thinking rồi facepalm,
    tired rồi in-pain, confused rồi covering-mouth.
  + Hai cảnh liền nhau không dùng cùng một pose; cả clip dùng ít nhất 8 pose khác nhau.
- outfit (không bắt buộc): đổi trang phục RIÊNG cảnh đó, cùng cấu trúc với "kit" bên dưới, chỉ ghi phần cần đổi.
  VD phi hành gia: {{"head": "space_helmet", "top": {{"kind": "tee_jacket", "main": "#EEF0F2", "under": "#E8553D"}}, "bottom": {{"kind": "pants", "color": "#E3E6EA"}}, "feet": "boots"}}.
  Khi đã đổi đồ thì ghi lại cùng outfit ở MỌI cảnh tiếp theo nhân vật còn mặc bộ đó.
- Giữ cùng nhân vật ở cùng vị trí giữa các cảnh liền nhau để mạch hình liền lạc.

NHÂN VẬT PHỤ (trường "characters") — mỗi người: name (tiếng Anh), look (mô tả ngắn tiếng Anh), kit = con rối phối từ các bộ phận:
- build ∈ {builds}
- hair = {{"style": một trong {hairs}, "color": "#mã màu"}}; beard (tuỳ chọn) = {{"style": một trong {beards}, "color": "#..."}}
- head (mũ, tuỳ chọn) ∈ {heads}; headColor = "#..." (space_helmet = mũ kính phi hành gia)
- glasses (kính, tuỳ chọn) ∈ round, square: hợp với nhà khoa học, bác sĩ, giáo viên, mọt sách
- top = {{"kind": một trong {tops}, "main": "#màu chính", "under": "#màu áo trong", "trim": "#màu viền"}}
  (tee_jacket = áo thun + khoác; hiện đại: tshirt, polo, shirt, tank, hoodie, suit, overalls, sweater, ao_so_mi_hoa,
  ao_the_thao, ao_the_duc, ao_gile, ao_hoc_sinh, dress; cổ trang / đặc biệt: armour = giáp, robe = áo thụng, noblesse,
  tunic, tu_than, yem, ao_dai, monk, loincloth)
- bottom = {{"kind": một trong {bottoms}, "color": "#..."}}; feet ∈ {feet}
- Nhân vật hiện đại: dùng tee_jacket + pants/shorts/skirt + shoes/boots. Mỗi nhân vật một kiểu áo và màu áo khác nhau.
"""

def _staging() -> str:
    from ..stories.prompt import staging_rules

    return staging_rules()


FIX_PROMPT = """Kịch bản bạn vừa gửi có lỗi: {error}
Hãy sửa đúng lỗi này và gửi lại TOÀN BỘ kịch bản trong một khối ```json``` duy nhất, không giải thích."""


def clean_notes(notes: str) -> str:
    """Drop the template's HTML comment and heading lines — only what the user actually wrote."""
    notes = re.sub(r"<!--.*?-->", "", notes, flags=re.S)
    return "\n".join(l for l in notes.splitlines() if not l.startswith("# Ý tưởng clip:")).strip()


KIT_SHELF = {  # the full shelf of studio/src/puppet/Character.tsx, which the chibi kit draws too
    "builds": ["adult", "woman", "big", "thin", "fat", "old", "oldwoman", "girl", "boy", "child"],
    "hairs": ["short", "spiky", "curly", "bob", "long", "ponytail", "braid", "two_buns", "bun_f", "tuft", "topknot", "scarf", "bald", "monk", "white_long"],
    "beards": ["moustache", "stubble", "goatee", "full", "long"],
    "heads": ["space_helmet", "helmet_point", "helmet_horn", "crown", "tiara", "headband", "flower", "black_hat", "non_la", "mo_qua", "canh_chuon", "turban"],
    "tops": ["tee_jacket", "tshirt", "polo", "shirt", "tank", "hoodie", "suit", "noblesse", "overalls", "sweater", "ba_ba", "ao_co_tau", "ao_linh", "ao_hoc_sinh", "ao_the", "ao_bong", "ao_may_o", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc", "ao_gile", "ao_toi", "dress", "armour", "robe", "tunic", "short_shirt", "ao_dai", "tu_than", "yem", "monk", "loincloth"],
    "bottoms": ["pants", "rolled", "shorts", "shorts_striped", "quan_xa_lon", "skirt", "none"],
    "feet": ["shoes", "boots", "sandals", "bare", "clogs"],
}

PUPPET_EXAMPLE_CHAR = {"name": "<the scientist — English>", "look": "<short English description>",
                       "kit": {"build": "woman", "hair": {"style": "ponytail", "color": "#3A2A22"},
                               "top": {"kind": "tee_jacket", "main": "#F4F4F2", "under": "#4F9A6B"},
                               "bottom": {"kind": "pants", "color": "#3B4250"}, "feet": "shoes"}}


SCENE_LIB = """
BỐI CẢNH CÓ SẴN (đã vẽ, dùng lại không tốn thời gian vẽ): nếu một cảnh dưới đây hợp với beat, CHÉP NGUYÊN VĂN vào "scene",
không sửa chữ nào. Chỉ viết scene mới khi không có cảnh nào hợp.
{items}
"""


VECTOR_SCENES = """
BỐI CẢNH VẼ BẰNG THƯ VIỆN ĐỒ VẬT (giống phần Truyện): nền được dựng từ chính câu "scene", nên:
- Mở đầu "scene" bằng TÊN NƠI CHỐN rõ ràng ("A small modern bedroom at night: …", "A bright hospital emergency room: …",
  "A hot Vietnamese city street at noon: …"). Các loại phòng dựng tốt: bedroom, kitchen, dining room, living room, bathroom,
  doctor's clinic, emergency room, X-ray room, pharmacy, laboratory, classroom / exam hall, library, office, gym, café,
  convenience store; ngoài trời: phố, hẻm, ban công, công viên, đường làng, vườn, bãi biển, biển khơi, boong tàu.
- Cảnh bên trong cơ thể: viết "Inside a cartoon human <bộ phận>: …" — có sẵn heart, bloodstream, brain, lungs, stomach,
  intestine, throat, liver, kidneys, muscle, nerves, cells, knee joint, skin. Ngoài vũ trụ: "Outer space: …"; dưới nước:
  "Deep underwater near a coral reef: …"; minh hoạ trừu tượng (so sánh, phóng to): "A plain explainer studio: …".
- Mỗi đoạn của clip một nơi KHÁC nhau và đúng với lời đọc (ăn khuya → phòng ăn ban đêm, không phải phòng ăn buổi sáng).
- MỌI beat đều có "cast": nhân vật chính (và bác sĩ / người thân khi lời đọc nói tới) DIỄN đúng câu đang đọc — cầm cốc khi uống,
  nằm trên giường khi ngủ (props bed + "on"), ngồi xe máy khi lái xe. Không để cảnh trống người.
"""


def build_prompt(*, idea: str, notes: str, kind: str, min_s: float, max_s: float, wpm: int, puppet: bool = True,
                 scenes: list[str] | None = None, vector: bool = False) -> str:
    example = json.loads(json.dumps(EXAMPLE))
    prompt = PROMPT
    if puppet:
        example["characters"] = [PUPPET_EXAMPLE_CHAR]
        example["beats"][0]["cast"][0]["outfit"] = {}
        s, e = prompt.index("NHÂN VẬT TRÊN CẢNH"), prompt.index("CAMERA VÀ HIỆU ỨNG")
        cast_rules = PUPPET_CAST.format(poses=", ".join(KIT_POSES), slots=", ".join(SLOTS), sizes=", ".join(SIZES),
                                        actions=", ".join(ACTIONS), **{k: ", ".join(v) for k, v in KIT_SHELF.items()})
        cast_rules += "\n" + _staging() + "\n(In clips the slots are the same five; \"props\" go on the beat like \"scene\".)\n"
        prompt = prompt[:s] + cast_rules.replace("{", "{{").replace("}", "}}") + "\n" + prompt[e:]
        prompt = prompt.replace("kênh video ngắn hoạt hình người que", "kênh video ngắn hoạt hình")
    if vector:
        prompt = prompt.replace("NHÂN VẬT TRÊN CẢNH", VECTOR_SCENES.replace("{", "{{").replace("}", "}}") + "\nNHÂN VẬT TRÊN CẢNH", 1)
    elif scenes:
        lib = SCENE_LIB.format(items="\n".join(f"- {s}" for s in scenes))
        prompt = prompt.replace("NHÂN VẬT TRÊN CẢNH", lib.replace("{", "{{").replace("}", "}}") + "\nNHÂN VẬT TRÊN CẢNH", 1)
    return prompt.format(
        idea=idea.strip(),
        kind_rules=KIND_RULES[kind],
        kind=kind,
        min_s=int(min_s),
        max_s=int(max_s),
        min_words=int(min_s / 60 * wpm),
        max_words=int(max_s / 60 * wpm),
        cameras=", ".join(CAMERAS),
        poses=", ".join(POSES),
        slots=", ".join(SLOTS),
        sizes=", ".join(SIZES),
        actions=", ".join(ACTIONS),
        transitions=", ".join(TRANSITIONS),
        effects=", ".join(EFFECTS),
        example=json.dumps(example, ensure_ascii=False, indent=2),
        notes=clean_notes(notes) or "(trống)",
    )


def extract_json(text: str) -> dict | None:
    candidates = re.findall(r"```(?:json)?\s*(\{.*?\})\s*```", text, flags=re.S)
    first, last = text.find("{"), text.rfind("}")
    if first != -1 and last > first:
        candidates.append(text[first : last + 1])
    for c in candidates:
        no_trailing = re.sub(r",\s*([}\]])", r"\1", c)
        for variant in (c, no_trailing, no_trailing.replace("“", '"').replace("”", '"')):
            try:
                obj = json.loads(variant)
            except json.JSONDecodeError:
                continue
            if isinstance(obj, dict) and "beats" in obj:
                return obj
    return None


def parse_answer(text: str) -> ClipScript:
    obj = extract_json(text)
    if obj is None:
        raise ClipError("không tìm thấy khối JSON có trường \"beats\" trong câu trả lời")
    return ClipScript.from_dict(obj)


def check_length(script: ClipScript, min_s: float, max_s: float, wpm: int) -> str | None:
    est = script.word_count() / wpm * 60
    if est < min_s * 0.8:
        return f"kịch bản quá ngắn (~{est:.0f} giây, cần {min_s:.0f}–{max_s:.0f} giây) — viết thêm beat"
    if est > max_s * 1.2:
        return f"kịch bản quá dài (~{est:.0f} giây, cần {min_s:.0f}–{max_s:.0f} giây) — rút gọn"
    return None
