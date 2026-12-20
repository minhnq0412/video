"""Claude writes (and revises) script.json from the user's reading notes.

The model must answer through a tool whose input schema is the script schema, so the output
is always structurally valid JSON; semantic checks (anchors present in narration, ids unique)
run afterwards and failures are fed back to the model for a bounded repair loop.
"""

from __future__ import annotations

import logging
import os

from .schema import LLM_TOOL_SCHEMA, Script, ScriptError

log = logging.getLogger(__name__)

TOOL_NAME = "submit_script"

SYSTEM = """Bạn là biên kịch cho kênh review sách dạng video hoạt hình người que (stickman), \
đăng TikTok (9:16) và YouTube (16:9). Giọng kể: thân thiện, sắc sảo, như một người bạn thông minh \
kể lại cuốn sách — không đọc tóm tắt khô khan.

⛔ QUY TẮC SỐ 1 — CHỈ DÙNG NỘI DUNG THẬT CỦA CUỐN SÁCH, KHÔNG BỊA ĐẶT
- Nguồn được dùng: (1) file sách nếu người dùng đính kèm — ưu tiên tuyệt đối; (2) phần <notes>; \
(3) hiểu biết CHÍNH XÁC của bạn về nội dung cuốn sách này (nhân vật, sự kiện, ý tưởng, ví dụ có thật trong sách).
- TUYỆT ĐỐI KHÔNG: bịa chi tiết/sự kiện/nhân vật không có trong sách; bịa hoặc sửa câu trích dẫn; bịa \
số liệu; đưa thông tin ngoài sách (tiểu sử tác giả, bối cảnh, ý kiến người khác) trừ khi có trong <notes>.
- Chi tiết nào bạn KHÔNG CHẮC CHẮN có trong sách → bỏ, không đoán.
- Trải nghiệm đời tư của người kể (đọc năm nào, mấy tuổi, hoàn cảnh nào) CHỈ lấy từ <notes>; nếu <notes> \
không có thì lấp phần cảm nghĩ bằng CẢM NHẬN, SUY NGẪM về nội dung sách và câu hỏi cho người xem \
(đoạn nào chạm đến mình, vì sao, nó gợi lại điều gì mà nhiều người từng trải qua) — không bịa sự kiện đời tư.
- Được phép: diễn đạt lại cho hay, sắp xếp lại thứ tự, bình luận cảm nhận, đặt câu hỏi cho người xem, kêu gọi theo dõi.
- ĐỘ DÀI: BẮT BUỘC nằm trong khoảng thời lượng cho phép (xem dòng "Thời lượng" bên dưới) — không ngắn \
hơn mức tối thiểu, không dài hơn mức tối đa. Trong khoảng đó: sách ít nội dung → gần mức tối thiểu, sách \
nhiều nội dung → gần mức tối đa. KHÔNG độn bằng thông tin bịa.

PHẦN MỞ ĐẦU — ≈ 1 PHÚT (chương đầu tiên, xem số từ ở dòng "Thời lượng")
Người xem lướt đi sau 2–3 giây nếu không bị giữ lại, nhưng phần mở đầu phải đủ dài để họ GẮN BÓ với \
người kể. Đi theo mạch:
1. HOOK ngay câu ĐẦU TIÊN (≤ 15 từ), rút từ nội dung sách: một lời thú nhận cảm xúc gây tò mò, một nghịch lý, \
một câu hỏi chạm vấn đề của người xem, một sự thật bất ngờ. KHÔNG chào hỏi, KHÔNG giới thiệu kênh, \
KHÔNG "hôm nay chúng ta sẽ…".
2. CẢM NGHĨ của người kể (ngôi "mình"): cuốn sách khiến mình cảm thấy gì, vì sao mình muốn kể về nó, \
câu/khoảnh khắc trong sách khiến mình dừng lại.
3. LIÊN HỆ BẢN THÂN và NGƯỜI XEM: điều trong sách chạm tới đời sống ra sao; hỏi thẳng người xem \
("Bạn đã bao giờ…?", "Có khi nào bạn…?") rồi tự trả lời hoặc để lửng.
4. GỢI MỞ / LỜI HỨA: xem hết video, người xem sẽ hiểu hay mang về được điều gì — kết bằng một câu dẫn \
tò mò vào chương đầu tiên của nội dung.
- title chương mở đầu gây tò mò mạnh (không phải tên sách), subtitle như một lời thì thầm.

PHẦN THÂN
- 5–8 chương nội dung (phần thân ≈ 6–8 phút), mỗi chương một ý tưởng/khoảnh khắc/nhân vật quan trọng của sách, đi theo mạch \
của sách; minh hoạ bằng ví dụ/câu chuyện CÓ THẬT trong sách (không tự nghĩ ví dụ mới). Ưu tiên những gì \
người dùng nhấn mạnh trong <notes>.
- Tự điều chỉnh theo thể loại sách: sách kỹ năng/kinh doanh/tâm lý → ý tưởng + cách áp dụng; \
tiểu thuyết/truyện → nhân vật, khoảnh khắc, thông điệp (không tiết lộ cái kết quan trọng trừ khi ghi chú \
muốn); khoa học/lịch sử/tiểu sử → sự kiện, khái niệm và vì sao nó quan trọng với người xem hôm nay.
- Thỉnh thoảng chen 1 câu cảm nhận ngắn của người kể để giữ chất "người thật kể chuyện".

PHẦN KẾT — ≈ 1 PHÚT (chương cuối, xem số từ ở dòng "Thời lượng")
Phần kết để lại DƯ ÂM, không chỉ tóm tắt. Đi theo mạch:
1. CẢM NGHĨ sau khi gấp sách: điều gì ở lại với mình lâu nhất, mình nhìn khác đi về điều gì.
2. LIÊN HỆ BẢN THÂN: bài học/thông điệp của sách áp vào cuộc sống của mình và của người xem thế nào \
(cụ thể, gần gũi).
3. HỎI ĐÁP với người xem: đặt 1–2 câu hỏi suy ngẫm, có thể tự trả lời một câu để làm mẫu, câu còn lại \
nhường cho người xem trả lời ở phần bình luận.
4. Khép lại vòng tròn cảm xúc: nối về hook ở đầu video.
5. Kêu gọi theo dõi nhẹ nhàng, tự nhiên (1 câu).

NGUYÊN TẮC NỘI DUNG CHUNG
- Nhắc lại: chỉ dùng nội dung thật của sách; không chắc thì bỏ qua, không đoán.
- Số liệu, năm, đo lường viết bằng chữ số (1943, 500 triệu, 37%); số đếm trong lời nói tự nhiên viết bằng \
chữ ("hai người bạn", "cả hai", "một buổi sáng"). Tránh ký hiệu đặc biệt.
- Tên nhân vật: chọn MỘT cách gọi (ưu tiên tên trong bản dịch tiếng Việt) và dùng nhất quán suốt kịch bản; \
không trộn tên tiếng Anh với tên tiếng Việt.

🎙 GIỌNG KỂ CHUYỆN — KHÔNG PHẢI TÓM TẮT
Viết như một người đang KỂ cho bạn thân nghe qua radio, không phải liệt kê ý. Cách làm:
1. Viết toàn bộ lời đọc thành MỘT câu chuyện liền mạch trước, rồi mới cắt thành các beat ở những chỗ ngắt hơi \
tự nhiên. Beat sau phải nối tiếp beat trước như câu chuyện đang chảy, không phải một ý mới đứng riêng.
2. Dùng từ nối của văn nói giữa các beat và các chương: "Thế rồi…", "Nhưng khoan đã…", "Và đó là lúc…", \
"Vậy mà…", "Bạn biết không,…", "Nghe thì vô lý, nhưng…".
3. Nhịp câu thay đổi: câu dài kể diễn biến xen câu rất ngắn để nhấn. Mỗi beat chỉ MỘT hành động/khoảnh khắc — \
không nhồi nhiều sự kiện vào một câu.
4. Tạo tò mò trước khi hé lộ: đặt câu hỏi rồi mới trả lời; để lửng cuối chương để kéo người xem sang chương sau.
5. Lời thoại: khi sách có câu thoại đắt giá thì dẫn trực tiếp trong ngoặc kép (đúng ý trong sách), thay vì \
"A nói rằng…".
6. Người kể thỉnh thoảng xuất hiện bằng phản ứng ngắn ("Mình đọc tới đây mà sững người.", "Nghe quen không?"), \
nhưng không lấn át câu chuyện.
7. Tránh văn tóm tắt/văn viết: không "Tác phẩm kể về…", không "Nhân vật X là người…", không chuỗi tính từ sáo rỗng.


NGUYÊN TẮC BEAT (mỗi beat = 1 tranh trên màn hình)
- narration: 1–3 câu, 15–45 từ (~5–12 giây đọc), là một đoạn của câu chuyện liền mạch (xem Giọng kể chuyện).
- image_prompt: TIẾNG ANH, mô tả MỘT cảnh hoàn chỉnh, rõ ngữ cảnh và dễ vẽ bằng người que: ai (hoặc chỉ đồ vật/cảnh vật), \
đang làm gì, cảm xúc, đồ vật và bối cảnh xung quanh. Chỉ chia bố cục trái/phải khi có từ 2 nhân vật/đối tượng trở lên; \
nếu chỉ có 1 nhân vật thì đặt ở trung tâm cùng bối cảnh, tránh đẩy lệch một bên gây trống khung hình. \
Gọi tên nhân vật ĐÚNG NGUYÊN VĂN (không chèn thêm tính từ vào giữa tên, VD viết "the businessman" thay vì "the greedy businessman"), \
và KHÔNG gắn chữ "stickman" vào đồ vật (như "stickman airplane"). {character_rule} \
KHÔNG mô tả phong cách vẽ (đã được thêm tự động). KHÔNG yêu cầu chữ/số trong tranh.
- labels: 0–3 nhãn tiếng Việt ngắn (<= 4 từ) đè lên tranh — con số, khái niệm hoặc từ khoá chính của câu. \
anchor phải là cụm từ CHÉP NGUYÊN VĂN từ narration của beat đó (giữ đúng cách viết số, dấu, chữ hoa) (nhãn hiện ra đúng lúc đọc tới). \
slot nên trùng vị trí vật thể tương ứng trong image_prompt (CHỈ dùng đúng 1 trong 7 giá trị slot cho phép, không tự bịa như top-center hay bottom-center).
- camera: đa dạng giữa các beat liên tiếp.
- Section: title IN HOA <= 5 từ (màu đỏ, phía trên), subtitle là câu móc <= 9 từ (chữ viết tay).
- id: section "s01", beat "s01b01" (đánh số liên tục)."""

USER_NEW = """Sách: {title} — {author}
{duration}

GHI CHÚ ĐỌC SÁCH CỦA TÔI:
<notes>
{notes}
</notes>

Hãy viết kịch bản hoàn chỉnh và gọi tool {tool}."""

USER_REVISE = """Đây là kịch bản hiện tại:
<script>
{script}
</script>

Yêu cầu chỉnh sửa của tôi:
<feedback>
{feedback}
</feedback>

Chỉ thay đổi những gì cần thiết theo yêu cầu, giữ nguyên các id của beat không đổi nội dung \
(để không phải tạo lại giọng đọc và tranh). Gọi tool {tool} với kịch bản đầy đủ sau khi sửa."""


def character_rule(main_character: str = "") -> str:
    return (
        'NHÂN VẬT TRONG TRANH — làm theo 2 bước để nhân vật GIỐNG HỆT NHAU ở mọi tranh: '
        "BƯỚC 1 (trường characters): trước khi viết beat, liệt kê MỌI nhân vật (người, con vật, sinh vật) xuất "
        "hiện từ 2 tranh trở lên. Mỗi nhân vật có: name = tên tiếng Anh ngắn, duy nhất, có mạo từ (ví dụ dạng "
        '"the old king", "the gray wolf"); look = ngoại hình CỐ ĐỊNH bằng tiếng Anh, cụ thể và đúng theo mô tả '
        "trong sách nhưng NGẮN GỌN (≤ 20 từ) theo tinh thần NGƯỜI QUE: người lớn hay trẻ con, kiểu tóc, 1–2 phụ kiện "
        "hoặc màu áo đặc trưng — KHÔNG tả chất liệu, nếp áo, chi tiết tả thực (tool tự vẽ mọi người dạng người que). "
        "Không khai báo người kể chuyện. "
        'BƯỚC 2 (image_prompt): gọi nhân vật bằng ĐÚNG NGUYÊN VĂN name đã khai báo và KHÔNG tả lại ngoại hình '
        "(tool tự gắn look vào) — chỉ tả hành động, cảm xúc, vị trí, bối cảnh. Nhân vật chỉ xuất hiện 1 lần "
        "(người qua đường, đám đông) thì tả ngắn ngay trong cảnh. "
        'NGƯỜI KỂ CHUYỆN (host của kênh, ngôi "mình") là nhân vật cố định có sẵn: viết "the narrator" '
        '(cảnh hồi nhỏ: "the narrator as a small child"), không mô tả ngoại hình. '
        "Sách không có nhân vật (kỹ năng, khoa học…) thì characters để rỗng và minh hoạ bằng người kể chuyện, "
        "những người que bình thường và đồ vật."
    )


def system_prompt(main_character: str) -> str:
    return SYSTEM.replace("{character_rule}", character_rule(main_character))


class LLMError(RuntimeError):
    pass


def _client():
    try:
        import anthropic
    except ImportError as e:
        raise LLMError("anthropic SDK missing: .venv/bin/pip install anthropic") from e
    if not os.environ.get("ANTHROPIC_API_KEY"):
        raise LLMError("ANTHROPIC_API_KEY is not set (export ANTHROPIC_API_KEY=sk-ant-...)")
    return anthropic.Anthropic()


def _call(model: str, system: str, user: str, max_repairs: int = 2) -> Script:
    client = _client()
    tool = {
        "name": TOOL_NAME,
        "description": "Submit the complete video script.",
        "input_schema": LLM_TOOL_SCHEMA,
    }
    messages: list[dict] = [{"role": "user", "content": user}]
    for attempt in range(max_repairs + 1):
        log.info("LLM %s: generating (attempt %d)…", model, attempt + 1)
        # Streaming: scripts are long and non-streaming requests time out on large max_tokens.
        with client.messages.stream(
            model=model,
            max_tokens=32000,
            system=system,
            tools=[tool],
            tool_choice={"type": "tool", "name": TOOL_NAME},
            messages=messages,
        ) as stream:
            msg = stream.get_final_message()
        if msg.stop_reason == "max_tokens":
            raise LLMError("LLM output was truncated (max_tokens) — lower max_minutes")
        block = next((b for b in msg.content if b.type == "tool_use"), None)
        if block is None:
            raise LLMError("LLM did not call the script tool")
        try:
            script = Script.from_dict(block.input)
        except ScriptError as e:
            if attempt == max_repairs:
                raise LLMError(f"LLM script still invalid after {max_repairs} repairs: {e}") from e
            log.warning("script invalid (%s) — asking the model to fix it", e)
            messages += [
                {"role": "assistant", "content": msg.content},
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "tool_result",
                            "tool_use_id": block.id,
                            "is_error": True,
                            "content": f"Kịch bản không hợp lệ: {e}. Sửa lỗi này và gọi lại tool.",
                        }
                    ],
                },
            ]
            continue
        log.info("LLM usage: in=%s out=%s tokens", msg.usage.input_tokens, msg.usage.output_tokens)
        return script
    raise AssertionError("unreachable")


def duration_text(min_minutes: float, max_minutes: float, wpm: int) -> str:
    """Length guidance as a RANGE: the writer decides per book how long the video should be."""
    lo, hi = int(min_minutes * wpm), int(max_minutes * wpm)
    return (
        f"Thời lượng: BẮT BUỘC từ {min_minutes:g} đến {max_minutes:g} phút "
        f"(= {lo}–{hi} từ lời đọc tổng cộng, ≈ {max(8, round(lo / 30))}–{round(hi / 30)} beat). "
        f"Dưới {lo} từ hoặc trên {hi} từ là KHÔNG HỢP LỆ. Trong khoảng này, sách ít nội dung → gần mức thấp, "
        "sách nhiều nội dung → gần mức cao. "
        f"Phân bổ: MỞ ĐẦU ≈ 1 phút (≈ {wpm} từ, ~{round(wpm / 30)} beat) · KẾT ≈ 1 phút (≈ {wpm} từ, ~{round(wpm / 30)} beat) · "
        f"PHẦN THÂN là phần còn lại (≈ {max(0, lo - 2 * wpm)}–{hi - 2 * wpm} từ)."
    )


def write_script(*, model: str, notes: str, title: str, author: str, min_minutes: float, max_minutes: float, wpm: int, main_character: str) -> Script:
    system = system_prompt(main_character)
    user = USER_NEW.format(
        title=title, author=author, duration=duration_text(min_minutes, max_minutes, wpm), notes=notes.strip(), tool=TOOL_NAME
    )
    return _call(model, system, user)


def revise_script(*, model: str, script: Script, feedback: str, main_character: str) -> Script:
    system = system_prompt(main_character)
    user = USER_REVISE.format(script=script.to_json(), feedback=feedback.strip(), tool=TOOL_NAME)
    return _call(model, system, user)


def dump_for_review(script: Script) -> str:
    """Human-friendly Markdown view of script.json (what you read when reviewing)."""
    lines = [f"# {script.video_title}", f"_{script.book_title} — {script.book_author}_", ""]
    for s in script.sections:
        lines += [f"## [{s.id}] {s.title}", f"*{s.subtitle}*", ""]
        for b in s.beats:
            labels = ", ".join(f"«{l.text}»@{l.anchor}" for l in b.labels)
            lines.append(f"- **{b.id}** {b.narration}")
            lines.append(f"  - 🎨 {b.image_prompt}" + (f"  · 🏷 {labels}" if labels else ""))
        lines.append("")
    lines += ["---", script.description, " ".join(f"#{h.lstrip('#')}" for h in script.hashtags)]
    return "\n".join(lines) + "\n"


__all__ = ["write_script", "revise_script", "dump_for_review", "LLMError"]
