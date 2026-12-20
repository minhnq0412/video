"""Prompt builder for `bookvid fact`: Vietnamese comedic, Văn Vở-style storytelling with the classic puppet kit."""

from __future__ import annotations

from ..stories.prompt import FIX_PROMPT, build_prompt as _story_prompt, check_length, parse_answer, thin_chapters  # noqa: F401

VAN_VO_GUIDE = """
PHONG CÁCH BẮT BUỘC CHO KÊNH FACT (kiểu Văn Vở — tếu táo, mặn mà, hài hước Việt Nam):
- Giọng điệu & Main: nhân vật kể chuyện chính (`pov` trong fact.toml, hoặc `narrator`) LUÔN là giọng Hải Đăng. Kể theo kiểu tếu táo, lầy lội, duyên dáng kiểu Gen Z / kênh YouTube Văn Vở — hiện đại hoá tình huống, so sánh bá đạo, tự trào, bóc phốt những pha xử lý đi vào lòng đất.
- Nhịp kể: nhanh, gãy gọn, nhiều câu punchline ngắn gọn chốt hạ (đánh dấu `"pause": true`, `"hit": "từ khoá"`, camera `"punch"` hoặc effect `"shake"`). Không dài dòng, không giảng đạo khô khan.
- BỐI CẢNH ("places") SÁT VÀ ĐA DẠNG — TUYỆT ĐỐI KHÔNG LẶP LẠI CẢNH CHUNG CHUNG:
  + Mỗi video PHẢI khai báo 8–14 bối cảnh cụ thể, tách nhỏ theo từng phân đoạn/tình huống (VD: thay vì dùng 1 phòng chung chung, phải tách rõ `phong-khach-tivi-crt`, `goc-bep-than-to-ong`, `san-truong-gio-ra-choi`, `tiem-tap-hoa-dau-ngo`, `quan-tra-da-via-he`, `quan-net-co-2000s`...).
  + Mô tả `look` tiếng Anh phải đặc tả theo góc nhìn chính diện (straight-on frontal), bố cục kiến trúc/đường phố rõ ràng (tường gạch, lan can, biển hiệu, bàn ghế, quạt con cóc, phích nước, gạch bông cũ...) và khoảng nền phẳng sạch ở phần dưới để đặt nhân vật.
  + Với các beat người dẫn chuyện (`narrator`) xuất hiện, không lặp mãi 1 phông: khai báo thêm 1–2 phòng dẫn chuyện hợp chủ đề trong `places` (VD `host-library`, `host-retro-desk`, `host-chalkboard`, `host-cafe-table`...) và dùng `shot: "medium"` để tích luỹ kho nền dùng dần; các beat `closeup` sẽ tự luân phiên 4 kiểu studio (màn hình máy tính, bảng phấn, giấy ghi chú, so sánh).
- NHÂN VẬT & TRANG PHỤC SÁT BỐI CẢNH (bộ rối classic):
  + Mỗi nhân vật phải có tạo hình, bảng màu, kiểu tóc và trang phục ĐÚNG vai trò/lứa tuổi/thời đại trong chủ đề (không mặc rập khuôn).
  + Tận dụng tối đa 31 kiểu trang phục Việt Nam đời thường & xưa (`tshirt` + `shorts`, `ao_may_o` + `quan_xa_lon`, `ao_hoc_sinh` khăn quàng đỏ, `ao_so_mi_hoa`, `ao_the_thao` + `shorts_striped`, `ao_the_duc`, `ba_ba`, `ao_linh`, `ao_co_tau`, `ao_bong`, `ao_gile`, `ao_toi`, `polo`, `hoodie`, `suit`…).
- ẢNH THẬT MINH HOẠ: nếu chủ đề có ảnh thật/screenshot (game, đồ vật xưa, ảnh tư liệu…), khai báo `place` riêng và đặt `cast: []` ở beat chiếu ảnh để hiện trọn ảnh thật kèm lời bình tếu táo.
- VIDEO SHORT FACT: mở ngay beat s01 bằng một pha "bóc phốt" / câu nói kinh điển / sự thật ngã ngửa (<= 12 từ, `camera: "punch"`), chia 10–15 beat gãy gọn (mỗi beat 1 punchline hoặc 1 tình huống dở khóc dở cười), chuyển `pose` / `action` liên tục, kết bằng một cú quay xe hoặc câu hỏi khơi gợi kỷ niệm để người xem bình luận.
"""


def build_prompt(*, title: str, author: str = "", kind: str = "fact", notes: str,
                 min_m: float, max_m: float, wpm: int, short_min: float = 40, short_max: float = 70,
                 pov: str = "", recent_layouts: list[str] = (), recent_crafts: list[dict] = (),
                 target_m: float = 0) -> str:
    extra_notes = (notes.strip() + "\n\n" if notes.strip() else "") + VAN_VO_GUIDE.strip()
    return _story_prompt(
        title=title,
        author=author,
        kind="folk" if kind not in ("folk", "literature") else kind,
        notes=extra_notes,
        min_m=min_m,
        max_m=max_m,
        wpm=wpm,
        short_min=short_min,
        short_max=short_max,
        pov=pov,
        recent_layouts=recent_layouts,
        recent_crafts=recent_crafts,
        target_m=target_m,
    )
