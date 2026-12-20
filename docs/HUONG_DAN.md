# Hướng dẫn sử dụng bookvid — Xưởng video review sách người que

bookvid biến **một cuốn sách** thành **2 video**: TikTok (dọc 9:16) và YouTube (ngang 16:9), dài 5–10 phút,
hình vẽ người que kiểu bảng trắng, giọng đọc AI tiếng Việt, phụ đề chạy theo từng chữ.
Mọi thứ chạy **trên máy bạn, miễn phí** (trừ bước nhờ AI viết kịch bản — dùng Gemini/ChatGPT bản free).

```
 BẠN (≈ 10 phút)                          MÁY TỰ LÀM (≈ 40–60 phút, để đó đi ngủ cũng được)
 ───────────────                          ──────────────────────────────────────────────────
 ① Ghi chú về cuốn sách                   ④ Đọc lời bằng giọng AI
 ② Copy prompt → dán vào Gemini           ⑤ Căn phụ đề theo từng chữ
 ③ Dán câu trả lời của Gemini vào tool    ⑥ Vẽ tranh người que cho từng cảnh
    (duyệt lại, hoặc bật ⚡ Tự động)       ⑦ Xuất video TikTok + YouTube + ảnh bìa + caption
```

---

## 1. Yêu cầu máy

| | Tối thiểu | Khuyên dùng |
|---|---|---|
| Máy | Mac chip Apple (M1/M2/M3/M4) | M1 Pro trở lên |
| RAM | 16 GB | 32 GB |
| Ổ trống | 30 GB (model AI ≈ 14 GB + video) | 50 GB |
| Mạng | Chỉ cần khi cài lần đầu và khi dán prompt vào Gemini | |

> Dùng Windows? Xem [mục 10](#10-chạy-trên-windows).

## 2. Cài đặt lần đầu (macOS, làm một lần)

Mở **Terminal**, chạy lần lượt:

```bash
# Công cụ hệ thống
brew install python@3.11 node ffmpeg

cd ~/Projects/Code/build-video

# 3 môi trường Python riêng (các thư viện AI xung đột nhau nên phải tách)
python3.11 -m venv .venv       && .venv/bin/pip install vieneu fastapi uvicorn python-multipart
python3.11 -m venv .venv-align && .venv-align/bin/pip install stable-ts
python3.11 -m venv .venv-img   && .venv-img/bin/pip install mflux

# Phần dựng video
(cd studio && npm install)

# Model vẽ tranh (11 GB — tải một lần, có thể mất 1–2 giờ)
HF_HUB_DISABLE_XET=1 .venv-img/bin/hf download mflux-community/z-image-turbo-mflux-q8 \
    --local-dir models/z-image-turbo-mflux-q8
```

Giọng đọc (VieNeu, ~1 GB) và model căn phụ đề (Whisper, ~0.5 GB) **tự tải** ở lần chạy đầu tiên.

## 3. Mở giao diện

```bash
cd ~/Projects/Code/build-video
.venv/bin/python -m bookvid ui
```

Trình duyệt tự mở **http://127.0.0.1:8765**. Giữ cửa sổ Terminal mở trong lúc dùng
(tắt Terminal = tắt giao diện; mở lại bằng lệnh trên, dữ liệu không mất).

## 4. Làm một video — từng bước

### Bước 0 · Tạo sách
**Thư viện → + Thêm sách mới** → nhập tên sách, tác giả.

### Bước 1 · Ghi chú & nhờ AI viết kịch bản
Tab **"Ghi chú & kịch bản AI"**.

1. **Viết ghi chú** (ô bên trái, tự lưu). Đây là nguyên liệu cho AI. Quan trọng nhất:
   - **Cảm xúc của tôi** — đoạn mở đầu và kết video lấy từ đây. Viết thật: đọc khi nào, đoạn nào chạm đến bạn,
     đọc xong bạn thay đổi gì. *Không viết phần này thì AI chỉ nói cảm nhận chung, không bịa chuyện đời tư của bạn.*
   - **Trích đoạn / nội dung từ sách** — câu, chi tiết, con số bạn muốn đưa vào.
   - Để trống cũng được: AI sẽ dựa vào nội dung thật của cuốn sách (nhưng kém chính xác hơn).
2. Bấm **"Tạo & copy prompt"** → prompt đã nằm trong clipboard.
3. Bấm **Gemini ↗** (hoặc ChatGPT/DeepSeek), **dán prompt**.
   💡 **Chính xác nhất:** đính kèm luôn **file PDF/EPUB của sách** vào Gemini cùng prompt.
4. Copy **toàn bộ câu trả lời** của Gemini → dán vào ô **"Dán câu trả lời"** → bấm **Nhập kịch bản**.

Tool tự kiểm tra kịch bản. Nếu Gemini trả lời sai định dạng **hoặc độ dài ngoài 5–10 phút**, sẽ hiện lỗi kèm
nút **"Copy prompt sửa lỗi"** → dán lại cho Gemini → nhập câu trả lời mới.

> **⚡ Chế độ tự động:** tick ô *"Tự động: nhập xong làm video luôn"* → bấm **"⚡ Nhập & làm video luôn"**.
> Tool bỏ qua bước duyệt và làm hết đến khi ra video. Tool nhớ lựa chọn này cho lần sau.

### Bước 2 · Duyệt kịch bản (bỏ qua nếu dùng Tự động)
Tab **"Duyệt kịch bản"** — mỗi **thẻ = 1 cảnh = 1 tranh** trên video.

| Trong thẻ | Ý nghĩa | Sửa thế nào |
|---|---|---|
| Ô chữ lớn | **Lời đọc** (giọng AI đọc + phụ đề) | Gõ trực tiếp — **tự lưu** sau 1,5 giây |
| Ô xám (tiếng Anh) | **Mô tả tranh** — AI vẽ theo đúng câu này | Viết tiếng Anh: ai, đang làm gì, đồ vật, cảm xúc, trái/phải |
| 🏷 nhãn | Chữ tiếng Việt bật lên trên tranh **đúng lúc giọng đọc tới cụm từ đó** | "+ nhãn chữ" / ✕ để xoá |
| 🎥 camera | Chuyển động khung hình | Zoom vào/ra, lia trái/phải, đứng yên |
| ↑ ↓ 🗑 | Đổi thứ tự / xoá cảnh | |
| **▶ Nghe** | Nghe giọng đọc của câu này | |
| **↻ Vẽ lại** | Vẽ lại tranh này với kiểu khác (giữ nguyên mô tả) | |

- **Nhân vật trong tranh** (khung phía trên các thẻ): mỗi nhân vật có **tên** (tiếng Anh, VD `the little prince`)
  và **ngoại hình cố định**. Mô tả tranh chỉ cần gọi đúng tên — tool tự gắn ngoại hình vào mọi tranh có nhân vật đó,
  nên nhân vật giống hệt nhau ở mọi khung hình. Sửa ngoại hình → chỉ các tranh có nhân vật đó được vẽ lại.
- Câu vừa sửa có nhãn vàng **"chưa đọc lại" → bấm **"🔊 Đọc lại ngay"** ở thanh trên (≈ 15 giây) để nghe thử.
- Tiêu đề **chữ đỏ** + dòng **chữ viết tay** của mỗi chương sửa ở đầu chương.
- Thích sửa dạng văn bản? Bấm **"Sửa dạng văn bản"** (định dạng ở [mục 8](#8-định-dạng-kịch-bản-dạng-văn-bản)).

### Bước 3 · Sản xuất
Tab **"Sản xuất"** → **🎬 Làm video**. Thanh tiến trình hiện 4 bước: Đọc lời → Căn phụ đề → Vẽ tranh → Xuất video.

- **Chỉ phần bạn sửa mới được làm lại.** Sửa 1 câu → chỉ đọc lại câu đó; sửa 1 mô tả tranh → chỉ vẽ lại tranh đó.
  Làm lại sau khi sửa vài chỗ thường chỉ mất vài phút.
- **Nhạc nền** (tuỳ chọn): "⬆ Tải nhạc lên" — tự nhỏ lại khi có giọng đọc. Dùng nhạc không bản quyền
  (VD: YouTube Audio Library).
- Máy chỉ làm **một video một lúc**. Trong lúc chạy, Mac được giữ không ngủ — **nhớ cắm sạc và không gập máy**.

### Bước 4 · Đăng bài
Tab **"Đăng bài"**: xem 2 video, tải **video + ảnh bìa**, copy **caption TikTok** và **tiêu đề/mô tả YouTube**
(đã có mốc chương `00:00 …` nếu video có ≥ 3 chương). **📂 Mở thư mục** để kéo file đi đăng.

## 5. Cài đặt (menu "Cài đặt")

| Mục | Ghi chú |
|---|---|
| **Giọng đọc** | 24 giọng (13 nam, 11 nữ). ▶ nghe thử, bấm thẻ để chọn. Đổi giọng → lần làm video sau đọc lại toàn bộ. |
| **Thời lượng** | Mặc định 5–10 phút. AI tự chọn độ dài trong khoảng này tuỳ cuốn sách. |
| **Tốc độ đọc (từ/phút)** | Chỉ dùng để ước lượng độ dài kịch bản. |
| **Tên kênh** | Hiện ở lời kêu gọi theo dõi cuối video. |
| **Người kể chuyện** | Nhân vật người que cố định của kênh (kính tròn, tóc dựng, cà vạt xanh) — giống nhau ở mọi video, không đổi được ở đây. |

**Phong cách hình (cố định cho mọi video):** nét mực đen trên nền trắng kiểu bảng trắng; người kể chuyện là nhân vật
cố định; nhân vật trong truyện (hoàng tử, con cáo, ông vua…) do AI thiết kế theo từng cuốn sách và giữ nhất quán
trong cùng video. Tranh **không chứa chữ** — mọi chữ tiếng Việt đều do tool chèn lên nên luôn đúng dấu.

## 6. Thời gian ước tính (M1 Pro 32 GB)

| Bước | Thời gian |
|---|---|
| Đọc lời | ≈ 2 giây / câu (≈ 2–3 phút / video) |
| Căn phụ đề | ≈ 1 giây / câu |
| Vẽ tranh | ≈ 37 giây / tranh (video 6 phút ≈ 55–60 tranh ≈ 35 phút) |
| Xuất 2 video | ≈ 3 phút cho video 6 phút |

Mẹo cho nhanh: đóng bớt Chrome/IntelliJ khi vẽ tranh (thiếu RAM làm chậm đáng kể).

## 7. Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Không mở được http://127.0.0.1:8765 | Chạy lại `.venv/bin/python -m bookvid ui` trong thư mục project. |
| Sửa lời mà video vẫn đọc câu cũ | Câu sửa phải "✓ đã lưu" → bấm **Đọc lại ngay** hoặc **Làm video**. Video cũ chỉ đổi khi xuất lại. |
| "AI trả lời chưa đúng định dạng" / "quá ngắn / quá dài" | Bấm **Copy prompt sửa lỗi** → dán lại cho Gemini. |
| "Model vẽ tranh chưa sẵn sàng" | Model chưa tải xong — chạy lại lệnh tải ở mục 2 (tự tải tiếp phần còn thiếu). |
| Tải model đứng ở 0 KB/s | Luôn có `HF_HUB_DISABLE_XET=1` trước lệnh tải. |
| Một tranh xấu / sai | Tab Duyệt kịch bản → **↻ Vẽ lại**, hoặc sửa mô tả tranh rồi **Làm video**. |
| Làm video báo lỗi | Tab Sản xuất → đọc **Nhật ký**. Bấm Làm video lần nữa (làm tiếp từ chỗ dừng). |
| Lỡ xoá sách | Sách "Lưu trữ" nằm ở `books/.trash/` — chuyển thư mục về `books/` là khôi phục. |

## 8. Định dạng kịch bản dạng văn bản

Dùng khi sửa ở chế độ "Sửa dạng văn bản", hoặc tự viết kịch bản không cần AI:

```markdown
# Tiêu đề video
Sách: Tên sách — Tác giả

👤 the little prince = a small boy with spiky golden hair and a long yellow scarf

## TIÊU ĐỀ CHƯƠNG IN HOA | dòng chữ viết tay

### zoom-in
Lời đọc của cảnh này, 1–2 câu.
🎨 the narrator sitting at a desk reading a book, a lamp on the left
🏷 chữ hiện trên tranh @ cụm từ kích hoạt trong lời đọc @ top-left

### pan-right
Lời đọc cảnh tiếp theo.
🎨 the little prince sitting on a tiny planet watching the sunset

---
Mô tả: Mô tả bài đăng.
Hashtag: #reviewsach #sachhay
```

- `##` = chương · `###` + camera = cảnh · dòng thường = lời đọc · `🎨` = mô tả tranh · `🏷` = nhãn chữ
- Camera: `zoom-in` `zoom-out` `pan-left` `pan-right` `static`
- Vị trí nhãn: `top-left` `top-right` `center-left` `center-right` `bottom-left` `bottom-right` `center`
- `👤 tên = ngoại hình` (đặt trước chương đầu tiên) khai báo nhân vật; trong `🎨` chỉ cần gọi đúng tên.
- Trong mô tả tranh, chỉ cần viết **`the narrator`** cho người kể chuyện (hồi nhỏ: `the narrator as a small child`);
  nhân vật khác mô tả trong ngoặc và **lặp lại y nguyên** mỗi lần xuất hiện.

## 9. Dùng bằng dòng lệnh (không cần giao diện)

```bash
.venv/bin/python -m bookvid new ten-sach --title "Tên sách" --author "Tác giả"
.venv/bin/python -m bookvid prompt ten-sach                # tạo prompt (đã copy vào clipboard)
.venv/bin/python -m bookvid import ten-sach answer.txt     # nhập câu trả lời của AI
.venv/bin/python -m bookvid import ten-sach answer.txt --make   # ⚡ nhập + làm video luôn
.venv/bin/python -m bookvid make ten-sach                  # làm / làm lại video
.venv/bin/python -m bookvid images ten-sach --only s02b03  # vẽ lại 1 tranh
```

Kết quả nằm trong `books/<tên-sách>/out/`.

## 10. Chạy trên Windows

**Hiện tại bookvid chưa chạy được trên Windows** — phần vẽ tranh dùng MLX, công nghệ chỉ có trên chip Apple.
Các phần khác (giọng đọc, phụ đề, dựng video, giao diện) đều chạy được trên Windows.

### Máy Windows cần có

| | Yêu cầu | Lý do |
|---|---|---|
| **Card đồ hoạ** | **NVIDIA, ≥ 12 GB VRAM** (RTX 3060 12GB, 4070, 4080…). 8 GB chạy được nhưng chậm hơn | Vẽ tranh bằng PyTorch + CUDA. Không có card NVIDIA thì vẽ bằng CPU mất nhiều phút/tranh — không dùng được |
| RAM | 16 GB (khuyên 32 GB) | |
| Ổ trống | 50 GB | Model bản Windows lớn hơn (≈ 20–33 GB) |
| Phần mềm | Python 3.11, Node.js 20, FFmpeg, Git, driver NVIDIA mới | `winget install Python.Python.3.11 OpenJS.NodeJS.LTS Gyan.FFmpeg Git.Git` |

### Phần code cần sửa (ước tính ½–1 ngày)

| # | Việc | Chi tiết |
|---|---|---|
| 1 | **Bộ vẽ tranh cho NVIDIA** | Viết worker mới dùng `diffusers` (`ZImagePipeline`, model `Tongyi-MAI/Z-Image-Turbo`) + PyTorch CUDA thay cho `mflux`. Tự chọn worker theo hệ điều hành. Phong cách + người kể chuyện giữ nguyên. |
| 2 | Đường dẫn môi trường Python | Windows dùng `.venv\Scripts\python.exe` thay cho `.venv/bin/python` (2 chỗ trong `bookvid/__main__.py`). |
| 3 | Lệnh dựng video | `studio\node_modules\.bin\remotion.cmd` thay cho `remotion`. |
| 4 | Giữ máy không ngủ khi làm video | Thay `caffeinate` bằng API `SetThreadExecutionState` của Windows. |
| 5 | Copy vào clipboard / mở thư mục | Thay `pbcopy` → `clip`, `open` → `explorer` (trên giao diện web đã dùng clipboard của trình duyệt nên không ảnh hưởng). |
| 6 | Lệnh cài đặt | Bản hướng dẫn cài riêng cho Windows (PowerShell). |

Giọng đọc VieNeu, căn phụ đề Whisper và Remotion chạy được trên Windows mà **không cần sửa code**.
