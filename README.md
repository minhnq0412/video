# bookvid — video review sách stickman (TikTok + YouTube)

> 📖 **Hướng dẫn sử dụng đầy đủ (tiếng Việt): [docs/HUONG_DAN.md](docs/HUONG_DAN.md)** — cài đặt, làm video từng bước, xử lý sự cố, chạy trên Windows.

Ghi chú đọc sách → AI bất kỳ (Gemini, ChatGPT… miễn phí) viết kịch bản → **bạn duyệt** → giọng **của bạn** (VieNeu clone) →
tranh stickman (Z-Image-Turbo, chạy local) → phụ đề karaoke khớp từng từ → render **9:16 + 16:9 song song**.

```
notes.md ─► script.json/.md ─(bạn duyệt / revise)─► voice.wav ─► alignment ─► images ─► props ─► out/tiktok.mp4
  (bạn)      (AI bất kỳ)                              (VieNeu)    (Whisper)   (Z-Image)  (Remotion) out/youtube.mp4
```

## Cài đặt (một lần)

| Thành phần | Venv | Vai trò |
|---|---|---|
| `.venv` | Python 3.11 + `vieneu` | điều phối + giọng đọc |
| `.venv-align` | `stable-ts` (Whisper, MIT) | thời điểm từng từ |
| `.venv-img` | `mflux` (MLX) | sinh tranh trên Apple Silicon |
| `studio/` | Remotion 4.0.546 | dựng & render video |

```bash
python3.11 -m venv .venv       && .venv/bin/pip install vieneu
python3.11 -m venv .venv-align && .venv-align/bin/pip install stable-ts
python3.11 -m venv .venv-img   && .venv-img/bin/pip install mflux
(cd studio && npm install)
HF_HUB_DISABLE_XET=1 .venv-img/bin/hf download mflux-community/z-image-turbo-mflux-q8 \
    --local-dir models/z-image-turbo-mflux-q8          # 11 GB, một lần
```

> `HF_HUB_DISABLE_XET=1`: giao thức xet của HuggingFace bị treo trên mạng này (0 KB/s);
> HTTP thường chạy bình thường. `bookvid` tự đặt biến này cho mọi tiến trình con.

## Thu giọng của bạn (để clone)

1. Thu **5–8 giây**, phòng yên tĩnh, không nhạc nền, nói tự nhiên như khi kể chuyện.
   Ví dụ: *"Chào các bạn, hôm nay mình sẽ kể cho các bạn nghe về một cuốn sách đã thay đổi cách mình làm việc."*
2. Lưu thành `voices/me.wav` (WAV/M4A đều được — đổi bằng `ffmpeg -i in.m4a voices/me.wav`).
3. Trong `bookvid.toml`: `ref_audio = "voices/me.wav"`.
4. Đo lại tốc độ đọc sau lần `voice` đầu (log in ra *words/min*) và cập nhật `words_per_minute`.

## Quy trình mỗi cuốn sách (100% miễn phí)

```bash
B=atomic-habits
.venv/bin/python -m bookvid new $B --title "Atomic Habits" --author "James Clear"
# 1. Viết ghi chú của bạn vào books/$B/notes.md (tự đọc, tự search — càng cụ thể càng ít bịa)
.venv/bin/python -m bookvid prompt $B          # → books/$B/prompt.txt (đã copy sẵn vào clipboard)
# 2. Dán vào Gemini / ChatGPT / bất kỳ AI nào → lưu câu trả lời vào books/$B/answer.txt
.venv/bin/python -m bookvid import $B          # kiểm tra & chuyển thành script.json + script.md
#    Nếu AI trả sai format: import tự tạo fix_prompt.txt (và copy vào clipboard) → dán lại cho AI.
# 3. Duyệt: mở books/$B/script.md và SỬA TRỰC TIẾP (dạng Markdown dễ đọc) — lần chạy sau tự nhận.
# 4. Sản xuất (chỉ làm lại phần thay đổi):
.venv/bin/python -m bookvid make $B            # → books/$B/out/{tiktok,youtube}.mp4 + caption.txt
.venv/bin/python -m bookvid preview $B         # xem/chỉnh trong Remotion Studio
.venv/bin/python -m bookvid images $B --only s02b03   # vẽ lại 1 tranh không ưng (seed mới)
```

**Chế độ tự động** (bỏ qua bước duyệt): trên giao diện tick **⚡ Tự động** cạnh nút nhập kịch bản,
hoặc dòng lệnh `python -m bookvid import $B --make` → nhập xong tự đọc lời, vẽ tranh, xuất 2 video.

Không muốn dùng AI? Tự viết `script.md` theo format dưới rồi `import`. (Tuỳ chọn trả phí:
`bookvid script` / `revise` gọi Claude API nếu có `ANTHROPIC_API_KEY` — không bắt buộc.)

## Format `script.md` (viết tay hoặc để AI viết)

```markdown
# Vì sao bạn mãi không bỏ được thói quen xấu?
Sách: Atomic Habits — James Clear

## PHƯƠNG PHÁP 1% | mà ít ai chịu làm đến cùng!

### zoom-in
Bạn đã bao giờ quyết tâm học 3 giờ mỗi ngày, rồi bỏ cuộc chỉ sau một tuần chưa?
🎨 the main character sits at a desk piled with books, three wall clocks behind him
🏷 3 giờ @ 3 giờ @ top-left

### pan-right
James Clear nói rằng vấn đề không nằm ở mục tiêu, mà nằm ở hệ thống của bạn.
🎨 the main character looks up at a giant mountain on the left, a small machine with gears on the right

---
Mô tả: Tóm tắt Atomic Habits dễ hiểu nhất.
Hashtag: #reviewsach #atomichabits
```
- `## TIÊU ĐỀ | câu phụ` = một chương (tiêu đề đỏ + chữ viết tay). `###` = một tranh.
- `### <camera>`: zoom-in · zoom-out · pan-left · pan-right · static.
- Dòng thường = lời đọc · `🎨` = mô tả tranh (tiếng Anh, không chữ) · `🏷 chữ @ cụm từ kích hoạt @ vị trí`.
- Sau lần import đầu, beat có id (`### s01b01 · zoom-in`) — giữ nguyên id để cache không bị làm lại.

### Cache — sửa gì thì làm lại cái đó
- Sửa `narration` của 1 beat → chỉ beat đó được đọc lại + căn chỉnh lại.
- Sửa `image_prompt` → chỉ tranh đó được vẽ lại.
- Sửa `labels` / `title` / `camera` → chỉ render lại (vài phút).

## Truyện: hiệu ứng âm thanh (tự động)

Video truyện tự chèn tiếng động **chỉ ở câu có gọi tên một tiếng động thật**, phát đúng vào chữ đó. Không có nhạc nền rờn rợn, không chèn tràn lan. Tiếng sau chỉ kêu khi tiếng trước đã dứt.

- **Bật/tắt và âm lượng:** `stories.toml` → `[sfx] story_enabled`, `story_volume`.
- **Mã nguồn:** `bookvid/stories/sfx.py` (luật chung) và `bookvid/stories/sfxlib.py` (thư viện khoảng 130 tiếng, mỗi tiếng đi kèm các từ kích hoạt).
- **File âm thanh:** máy tự tạo vào `music/sfx/story/*.wav` ở lần dùng đầu tiên, không cần tải gì.
- **Câu phủ định và câu so sánh không kêu**, ví dụ "đừng có hắt hơi", "không có tiếng nổ", "nóng như nồi nước sôi".

| Nhóm | Tiếng (từ kích hoạt ví dụ) |
|---|---|
| Con vật | chó sủa, gà gáy, cục tác, bò/trâu rống, mèo kêu, vịt kêu, ếch kêu, dế/ve kêu, chim hót, cú kêu, sói hú, muỗi vo ve, lợn eng éc, vó ngựa |
| Nhà cửa, làng xóm | chuông kêu boong boong, trống đình, gõ nồi/kẻng, gõ cửa, kẽo kẹt, đóng sầm, vỡ choang, vỗ tay, huýt sáo/thổi còi, điện thoại reo, chuông cửa, chuông xe đạp, tích tắc, cồng chiêng, bóp còi, nổ máy, nhỏ giọt, rót nước, lật trang, đồng xu, chụp ảnh, gõ phím |
| Người | tát, đấm, hắt xì, ho sù sụ, ngáy, bụng sôi, rau ráu, bỏ chạy, rón rén, ngã/rơi trúng |
| Thiên nhiên | mưa rơi, sấm, gió rít, sóng vỗ, róc rách, lửa cháy lách tách, động đất/ầm ầm, ngã ùm/rơi tõm |
| Cổ trang | rút gươm, bắn tên, tù và |
| Bếp núc | xèo xèo, thái/băm, ấm reo, sôi sùng sục, rơi nồi chảo, nuốt ực, húp xì xụp, sủi bọt |
| Nghề làng, dụng cụ | giã gạo, gõ mõ, lạch cạch tre, chèo thuyền, cưa, đóng đinh/lò rèn, chặt cây/bổ củi, cây đổ, đào đất, quét sân, cắt kéo, mở khóa, kéo ghế, cầu thang |
| Xe cộ, máy móc | tàu hỏa xình xịch, còi tàu, còi xe cứu thương/cứu hỏa, máy bay, trực thăng, đồng hồ báo thức, đài rè rè, trống trường, bíp |
| Viễn tưởng | tia laser bắn, đĩa bay hạ xuống/kêu u u, dịch chuyển, rô-bốt kêu, biến thân, trả lời đúng/sai |
| Lễ hội, đám đông | đốt pháo, pháo hoa, múa lân, chũm chọe, reo hò, xì xào bàn tán, há hốc, em bé khóc oa oa |
| Thêm con vật | ngựa hí, voi rống, hổ gầm, khỉ chí chóe, rắn phì phì, dê be be, gà con chiêm chiếp, quạ kêu, tắc kè |
| Hài, phép thuật | bùm/nổ tung, đổ sầm, đứt phựt, nảy lên, bật dậy, xẹp lép, lấp lánh/phép màu, chợt nhận ra, công cốc, bụp, tim đập thình thịch |

Muốn thêm một tiếng: viết hàm tạo âm trong `sfxlib.py` rồi thêm một dòng `(tên, hàm, r"từ kích hoạt")` vào `LIB`.

## Hiệu năng đo trên M1 Pro 32 GB
| Bước | Tốc độ |
|---|---|
| Giọng (VieNeu, CPU) | ~1.5 s / beat (nhanh hơn thời gian thực) |
| Căn chỉnh (Whisper small) | ~1 s / beat |
| Render 9:16 + 16:9 song song | ~0.7× thời lượng video |
| Tranh (Z-Image Q8) | _đo sau khi tải model xong_ |

## Giấy phép các thành phần
VieNeu-TTS: Apache-2.0 · Z-Image-Turbo: Apache-2.0 · Whisper / stable-ts: MIT · mflux: MIT ·
Remotion: miễn phí cho cá nhân & công ty ≤ 3 người (xem remotion.dev/license).
Đã **loại** model căn chỉnh wav2vec2 tiếng Việt vì giấy phép CC-BY-NC (cấm thương mại).
