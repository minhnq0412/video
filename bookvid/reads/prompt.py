"""Prompt for book videos: the story prompt's technical contract (puppets, staging, places, thumbnail, JSON format) with
its own voice. The story channel retells in the comedic Văn Vở manner; a book video is expressive and reflective, with
quiet beats, told to young viewers ("Toàn bộ <sách> trong 16 phút")."""

from __future__ import annotations

from ..stories import StoryError
from ..stories.prompt import FIX_PROMPT, POV_RULES, build_prompt as _story_prompt, check_length, parse_answer, thin_chapters  # noqa: F401

KIND_RULES = {
    "novel": """NGUỒN: TIỂU THUYẾT / TRUYỆN / NGỤ NGÔN
- Kể TRỌN VẸN cuốn sách từ đầu đến cuối, kể cả cái kết (định dạng của kênh là "toàn bộ cuốn sách trong một video").
- Trung thành với nguyên tác: đúng tên nhân vật (theo bản dịch tiếng Việt phổ biến), trình tự sự kiện, cái kết.
  Không bịa sự kiện, không đổi tính cách nhân vật. Bình luận của người kể là cảm nhận riêng, nói rõ là của mình.
- Sách nhiều tuyến truyện: theo tuyến chính, các tuyến phụ chỉ kể phần làm rõ tuyến chính.""",
    "ideas": """NGUỒN: SÁCH TƯ TƯỞNG / SỐNG ĐẸP / CHỮA LÀNH / KỸ NĂNG
- Đi qua 5–8 ý CỐT LÕI của sách theo đúng trình tự và đúng tinh thần của tác giả; mỗi ý một chương. Không thêm ý sách không có.
- Sách không có cốt truyện thì dựng một mạch truyện để có hình mà xem:
  (a) sách có sẵn khung truyện (cuộc đối thoại giữa hai người, một hành trình, những lá thư) → kể theo khung đó;
  (b) không có → MỘT nhân vật trẻ hư cấu xuyên suốt video (sinh viên, người mới đi làm…) lần lượt gặp đúng những vấn đề mà từng ý
      của sách giải quyết, và thay đổi dần qua từng chương. Người kể nói rõ đây là câu chuyện minh hoạ, không gán cho tác giả.
- Ví dụ, con số, nghiên cứu trong sách chỉ nhắc khi chắc chắn đúng; không chắc thì bỏ.""",
}

WHO = """BẠN LÀ AI
Bạn là biên kịch cho một kênh đọc sách tiếng Việt dành cho NGƯỜI TRẺ (16–30 tuổi), theo định dạng "Toàn bộ <tên sách> trong <số> phút" (7–10 phút):
MỘT người kể duy nhất (speaker = "narrator") kể lại trọn vẹn {source_kind} bằng hoạt hình con rối, để người xem xem xong là nắm được
cả câu chuyện lẫn điều cuốn sách muốn nói. Không phải bài review chấm điểm, không phải tóm tắt gạch đầu dòng, không phải tấu hài:
đây là một người đã đọc kỹ cuốn sách, ngồi kể lại cho bạn mình nghe bằng giọng ấm, chậm rãi, có lúc lặng đi.

{kind_rules}
{pov_rules}
"""

VOICE = """GIỌNG VĂN: TRUYỀN CẢM, GIÀU SUY NGẪM, CÓ NHỊP LẮNG (các ví dụ chỉ minh hoạ cách làm, TUYỆT ĐỐI không chép câu chữ)
1. VĂN NÓI CÓ CHẤT VĂN: viết để đọc thành tiếng, nhưng câu có hình ảnh và nhịp điệu. Xưng "mình", gọi người xem là "bạn" / "các bạn".
   Câu dài kể việc xen câu ngắn đọng ý. Không văn mẫu ("Qua tác phẩm, tác giả muốn gửi gắm…"), không chuỗi tính từ sáo rỗng.
2. NHỊP LẮNG: sau một khoảnh khắc lớn (một mất mát, một lựa chọn, một câu nói đắt), cho MỘT câu rất ngắn đứng riêng một beat
   (kiểu "Và cậu đã đi."), đặt "pause": true, emotion "dramatic" hoặc "sad", mood "calm" / "sad", camera "static" hoặc zoom chậm.
   Mỗi chương 2–4 nhịp lắng. Không dùng "punch", "shake" hay hiệu ứng giật ở những nhịp này.
3. SUY NGẪM: sau mỗi chặng của câu chuyện, người kể dừng 3–6 beat nói điều chặng đó gợi ra cho người trẻ hôm nay: một câu tự vấn
   ("Đã bao giờ bạn…?"), một liên hệ đời thường cụ thể (đi học, chọn ngành, đi làm xa nhà, gia đình, tình bạn, một mối tình đầu).
   Gợi để người xem tự nghĩ, không giảng đạo, không khẳng định thay người xem. Xong thì quay lại mạch truyện một cách tự nhiên.
4. CẢM XÚC ĐẾN TỪ CHI TIẾT: ánh sáng, âm thanh, cái lạnh, một món đồ, một cử chỉ nhỏ, không từ chữ "vô cùng xúc động", "thật tuyệt vời".
5. TRÍCH DẪN: 3–6 câu / đoạn nổi tiếng nhất của sách, đọc NGUYÊN VĂN theo bản dịch tiếng Việt phổ biến, chỉ khi chắc chắn từng chữ,
   rồi lặng một nhịp. Không nhớ chính xác thì diễn ý bằng lời mình ("đại ý là…"), không bịa.
6. ẤM, KHÔNG HÀI NHẢM: được có nụ cười nhẹ ở chỗ đáng yêu của truyện, nhưng không so sánh kiểu tấu hài, không meme, không lầy.
7. GIỌNG ĐỌC: "emotion" phần lớn "normal"; khoảnh khắc buồn, sâu: "sad" / "dramatic"; câu tâm tình nói nhỏ: "whisper".
   Không "shout", "angry", "excited" trừ khi truyện thật sự có tiếng hét hay niềm vui vỡ oà. Ít dấu "!" (giọng đọc sẽ gắt lên).
8. "craft.tone": chọn trong warm / tragic / suspense / eerie theo cuốn sách; KHÔNG chọn "satirical".

CẤU TRÚC VIDEO
1. MỞ (4–8 beat): một khoảnh khắc đẹp hoặc đau nhất của sách, hoặc một nỗi băn khoăn của người trẻ mà cuốn sách trả lời; chưa giải thích.
2. GIỚI THIỆU (4–10 beat, người kể ở "narrator-room"): một câu chào ngắn, tác giả, năm ra đời, vì sao cuốn sách được người trẻ khắp nơi
   tìm đọc. Chỉ nói điều chắc chắn đúng; không chắc thì bỏ.
3. KỂ TOÀN BỘ theo trình tự của sách, mỗi chặng một chương, xen các đoạn suy ngẫm (mục 3). Chuyển đoạn rõ ràng
   ("Nhiều năm sau…", "Còn lúc này, ở bên kia sa mạc…").
4. ĐIỀU ĐỌNG LẠI (chương cuối, người kể ở "narrator-room" xen cảnh truyện): 2–4 điều cuốn sách để lại, mỗi điều gắn với MỘT chi tiết cụ thể
   trong sách và một tình huống của người trẻ; khép bằng hình ảnh / mô-típ của đoạn mở và một câu hỏi nhẹ để người xem mang theo.
   Không kêu gọi like, đăng ký, mua sách hay chuyển khoản.

TIÊU ĐỀ, SHORT
- "title": theo kiểu "Toàn bộ <tên sách> trong <số> phút | <tác giả>" (số phút = độ dài ước tính của lời kể, làm tròn),
  hoặc một tiêu đề gợi tò mò có tên sách trong 45 ký tự đầu. "thumb.big": 2–4 chữ chạm vào cảm xúc, đúng nội dung sách.
- "short": một ý / một câu nói đắt nhất của sách gói trong một khoảnh khắc trọn vẹn, câu đầu chạm cảm xúc trong 2 giây, kết lặng.

"""


def _swap(text: str, start: str, end: str, new: str) -> str:
    """Replace text[start … end) — both markers must exist, so a change in the story prompt fails loudly, not silently."""
    i, j = text.find(start), text.find(end)
    if i < 0 or j < i:
        raise StoryError(f"prompt sách: không tìm thấy đoạn '{start}' … '{end}' trong prompt truyện (prompt truyện đã đổi?)")
    return text[:i] + new + text[j:]


def build_prompt(*, title: str, author: str, kind: str, notes: str, min_m: float, max_m: float, wpm: int,
                 short_min: float, short_max: float, pov: str = "", recent_layouts: list[str] | None = None,
                 recent_crafts: list[dict] | None = None, target_m: float = 8.5) -> str:  # fmt: skip
    kind = kind if kind in KIND_RULES else "novel"
    base = _story_prompt(title=title, author=author, kind="literature", notes=notes, min_m=min_m, max_m=max_m, wpm=wpm,
                         short_min=short_min, short_max=short_max, pov=pov, recent_layouts=recent_layouts,
                         recent_crafts=recent_crafts, target_m=target_m)  # fmt: skip
    who = WHO.format(source_kind="một cuốn sách" if kind == "ideas" else "một cuốn tiểu thuyết / truyện",
                     kind_rules=KIND_RULES[kind], pov_rules=POV_RULES.format(pov=pov.strip()) if pov.strip() else "")
    out = _swap(base, "BẠN LÀ AI", "TÊN NƯỚC NGOÀI", who)
    out = _swap(out, "GIỌNG KỂ (học từ Văn Vở", "KỂ CHO CUỐN", VOICE)
    out = out.replace("kênh tham khảo kể một truyện cổ tích", "kênh kể trọn một cuốn sách trong 7–10 phút")
    out = out.replace("một chi tiết đắt / nghịch lý / cú lật của tác phẩm",
                      "một ý / câu nói đắt nhất của sách gói trong một khoảnh khắc", 1)
    out = out.replace("Kết trọn vẹn bằng cú lật hoặc một câu hỏi khiến người xem muốn trả lời dưới bình luận.",
                      "Kết trọn vẹn, lặng mà thấm, bằng một câu đọng lại hoặc một câu hỏi tự vấn.", 1)
    return out.replace("TÁC PHẨM: ", "CUỐN SÁCH: ", 1).replace("tóm tắt cốt truyện, chi tiết muốn giữ", "tóm tắt nội dung, ý / chi tiết muốn giữ", 1)
