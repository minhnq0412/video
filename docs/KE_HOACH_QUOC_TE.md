# Kế hoạch kênh Mỹ, Nhật, Hàn

Mục tiêu: các kênh nước ngoài để bật kiếm tiền (YPP) và đăng đều; kênh Việt giữ làm thương hiệu riêng.
Mỗi thị trường là một **tuyến riêng**: chủ đề, dữ liệu, cấu hình, prompt, thư viện hình và trang web riêng, không dùng chung
với nhau và không dùng chung với các kênh Việt. Chỉ phần lõi dựng video (rối vector, dựng cảnh, render) là chung.

Điều kiện YPP: 1.000 người đăng ký + 4.000 giờ xem video dài công khai trong 12 tháng (hoặc 10 triệu lượt xem Shorts trong 90 ngày).
Tiền nằm ở video dài; Short đi kèm mỗi truyện để kéo người xem.

## 1. Ba tuyến

| | Mỹ (`us`) | Nhật (`jp`) | Hàn (`kr`) |
|---|---|---|---|
| Ngách | Thần thoại (Hy Lạp, Bắc Âu, Ai Cập…) và bản gốc u tối của cổ tích | Truyện hoạt hình hả dạ (スカッと) tự sáng tác: công sở, nhà chồng, hàng xóm | Truyện kể 사이다 썰 tự sáng tác: công sở, nhà chồng, người yêu, hàng xóm |
| Dạng | Video dài 10–15 phút + 1 Short | Video dài 12–18 phút + 1 Short | Video dài 10–15 phút + 1 Short |
| Giọng kể | Một người kể ngôi thứ ba, giọng trò chuyện, dừng lại phân tích | Nhân vật chính tự kể ngôi thứ nhất (私), chuẩn của thể loại | Nhân vật chính tự kể ngôi thứ nhất, nhịp 썰 |
| Giọng đọc | Kokoro (Apache 2.0) | VOICEVOX (ghi nguồn "VOICEVOX:tên" trong mô tả) | Chưa chọn: CosyVoice 2 hoặc Chatterbox Multilingual |
| Rối | Classic, trang phục cổ | Chibi, đồ hiện đại | Chibi, đồ hiện đại |
| Nhịp đăng | 2 video/tuần | 2–3 video/tuần | 2 video/tuần |

Quy tắc chung: một giọng kể duy nhất, dựng cảnh liên tục, an toàn cho quảng cáo, truyện Nhật/Hàn phải tự sáng tác (không chép
video, manga, webtoon có sẵn), mỗi video một công thức kể khác nhau.

## 2. Cách dùng

Web: menu **Mỹ / Nhật / Hàn** (trang `#/us`, `#/jp`, `#/kr`), thao tác giống tab Truyện: tạo truyện, copy prompt, dán câu trả lời, làm video.

Dòng lệnh:

    python -m bookvid --track us story new medusa --title "Medusa" --kind myth
    python -m bookvid --track us story prompt medusa
    python -m bookvid --track us story import medusa
    python -m bookvid --track us story make medusa

Dữ liệu: `markets/<us|jp|kr>/stories/<slug>/`. Cấu hình: `markets/<us|jp|kr>/stories.toml` (file đầy đủ, độc lập với `stories.toml`).
Prompt: `bookvid/tracks/us.py`, `jp.py`, `kr.py` (thể loại, giọng kể) + `bookvid/tracks/prompt.py` (phần kỹ thuật chung).

## 3. Việc còn lại

| Bước | Việc | Trạng thái |
|---|---|---|
| 1 | Tuyến riêng cho 3 thị trường (dữ liệu, cấu hình, prompt, web) | Xong |
| 2 | Giọng Anh: Kokoro đã gắn; nghe 5 giọng mẫu để chọn | Chờ chọn giọng |
| 3 | Giọng Nhật: VOICEVOX đã tải và gắn; nghe mẫu để chọn nhân vật giọng | Chờ nghe mẫu |
| 4 | Giọng Hàn: thử CosyVoice 2 và Chatterbox Multilingual, gắn engine được chọn | Chưa làm |
| 5 | Font Nhật/Hàn cho ảnh bìa (Dela Gothic One, Black Han Sans) | Chưa làm |
| 6 | Truyện mẫu đầu tiên mỗi tuyến, đo tốc độ đọc thật, chỉnh `words_per_minute` | Chưa làm |
| 7 | Lập kênh, lịch đăng theo múi giờ từng nước | Sau khi duyệt video mẫu |

Sau mỗi video mẫu, xem số liệu 2–3 tuần (CTR, thời lượng xem trung bình) rồi mới tăng sản lượng.
