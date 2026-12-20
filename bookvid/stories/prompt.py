"""Prompt for any chatbot (Gemini, ChatGPT, …) + parsing its answer into a StoryScript.

One voice tells the whole story, the way the Văn Vở channel retells literature ("Chí Phèo trong 25 phút", 2026-12):
spoken register, reported speech instead of character voices, on-the-spot glosses, deadpan modern comparisons,
stops to analyse why a character acts, verbatim quotes of the best passages. Scenes stay continuous on screen.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from . import StoryError
from .schema import ACTIONS, CAMERAS, EFFECTS, EMOTIONS, GHOST_SFX, MOODS, POSES, SHOTS, CAST_SLOTS, StoryScript, spoken_len

KIND_RULES = {
    # tuổi thơ: chuyện trẻ trâu ngày xưa, giọng hài bựa (user 2026-12-14: "phải hài hài bựa bựa tý chứ ko phải như kịch bản của AI")
    "tuoitho": "NGUỒN: TRUYỆN TUỔI THƠ TỰ SÁNG TÁC (chuyện trẻ trâu ở quê ngày bé — không gắn với thế hệ nào)\n"
               + (Path(__file__).with_name("giong_tuoitho.txt")).read_text(encoding="utf-8"),
    "folk": """NGUỒN: TRUYỆN DÂN GIAN / CỔ TÍCH / NGỤ NGÔN / TRUYỀN THUYẾT
- Giữ ĐÚNG cốt truyện và các chi tiết kinh điển mà người Việt đều nhớ (tên nhân vật, vật thần kỳ, câu nói nổi tiếng, cái kết).
- Có nhiều dị bản thì theo bản phổ biến nhất (sách giáo khoa); chi tiết nào khác bản quen thuộc thì người kể nói rõ ("có bản kể rằng…").
- Câu vè, câu nói kinh điển trong truyện ("Bống bống bang bang…", "Ăn một quả, trả cục vàng…") người kể dẫn nguyên văn trong lời kể.
- Được thêm bình luận, giải thích cho sống động, nhưng KHÔNG bịa thêm sự kiện làm đổi cốt truyện.""",
    "literature": """NGUỒN: TÁC PHẨM VĂN HỌC (truyện ngắn, tiểu thuyết, truyện vừa…)
- Tóm lược TRUNG THÀNH với nguyên tác: đúng tên nhân vật, trình tự sự kiện, cái kết; nhắc tên tác giả ở đoạn mở đầu.
- Lời nhân vật: người kể thuật lại theo ý trong tác phẩm, bằng khẩu ngữ; câu kinh điển thì dẫn nguyên văn.
- Bình luận của người kể là góc nhìn riêng — nói rõ đó là ý kiến, không gán cho tác giả.
- Chủ đề nặng (chiến tranh, cái chết, bất công): vẫn hài ở chỗ được, nhưng không chế giễu nỗi đau; để những khoảnh khắc đó lắng xuống.
- CẤU TRÚC kiểu kênh bình luận văn học: (1) hook → (2) người kể ngồi ở "narrator-room" giới thiệu ngắn tác giả, hoàn cảnh ra đời,
  tác phẩm nằm trong tập nào → (3) kể chuyện theo diễn biến, xen các đoạn phân tích →
  (4) chương cuối: người kể ở "narrator-room" phân tích 2–3 ý nghĩa/giá trị của tác phẩm và chi tiết đắt giá nhất (như bài giảng
  dễ hiểu, có ví dụ đời thường), kết bằng cảm nhận riêng.
- Trích NGUYÊN VĂN 3–8 câu hoặc đoạn nổi tiếng, đắt giá của tác phẩm (người kể đọc nguyên văn trong lời kể, chỉ khi nhớ chính xác).""",
    "history": """NGUỒN: CHUYỆN CÓ THẬT / TIỂU SỬ MỘT NHÂN VẬT LỊCH SỬ (chính sử, không phải truyền thuyết)
- CHỈ kể những gì các nhà sử học và tiểu sử chuẩn mực đã xác nhận: năm tháng, nơi chốn, tên người, tên sách, chức vụ, con số.
  KHÔNG bịa sự kiện, không bịa lời thoại, không bịa cảm xúc gán cho nhân vật như thể đó là sự thật. Điều gì không chắc thì bỏ.
- Giai thoại nổi tiếng nhưng còn tranh cãi (VD quả táo rơi): nói rõ nguồn gốc của giai thoại và mức độ tin được
  ("chuyện này do chính ông kể lại khi về già, qua lời…"), phân biệt rõ đâu là sử liệu, đâu là truyền miệng, đâu là hiểu lầm phổ biến.
- Lời nhân vật: chỉ dẫn nguyên văn câu nói / đoạn viết có thật và đã được ghi lại (thư từ, sổ tay, sách), dịch sát nghĩa;
  còn lại kể gián tiếp theo đúng ý trong sử liệu. Suy đoán của người kể phải nói rõ là suy đoán ("tôi đoán là…", "có lẽ…").
- Giải thích khoa học / bối cảnh thời đại bằng lời dễ hiểu, ví dụ đời thường, ĐÚNG về khoa học (không đơn giản hoá đến mức sai).
- Mặt tối, tranh cãi, thói xấu của nhân vật: kể thẳng thắn, công bằng, có dẫn chứng, không bôi nhọ cũng không tô hồng.
- KHÔNG kể kiểu biên niên "năm này… năm sau…". Chọn 6–9 BƯỚC NGOẶT trả lời câu hỏi xuyên suốt (craft.question), mỗi bước ngoặt
  là một chương dựng thành CẢNH có người, có việc, có đồ vật; những sự kiện không phục vụ câu hỏi thì bỏ hẳn, dù có thật.
- CẤU TRÚC: hook → người kể giới thiệu ngắn ông / bà là ai và đặt câu hỏi → các bước ngoặt, mỗi chương một bước, phân tích ngay
  trong cảnh → chương cuối: trả lời câu hỏi, điều người ta hay hiểu sai, cảm nhận riêng.
- Khoa học / phát minh: KHÔNG chỉ nói tên định luật. Cho thấy nó bằng một thí nghiệm, một vật, một ví dụ đời thường mà mắt thấy được
  (nhân vật cầm lăng kính, tia sáng hắt lên tường; so sánh với việc đẩy xe đạp), mỗi ý một câu.
- Chỉ 4–6 người có tên. Người phụ chỉ xuất hiện một hai lần thì gọi theo vai ("ông thầy hiệu trưởng", "anh trợ lý", "một nhà thiên văn trẻ"),
  KHÔNG đọc tên phiên âm dài. Người có tên phiên âm theo quy tắc TÊN NƯỚC NGOÀI.""",
    "ghost": """NGUỒN: TRUYỆN MA / KINH DỊ / TRUYỀN THUYẾT RÙNG RỢN (tự sáng tác, truyền thuyết dân gian hoặc giai thoại bí ẩn)
- Dựng không khí từ đời thường trước (nhà trọ đêm khuya, đường đèo vắng, ca trực bệnh viện, ngôi nhà cũ) rồi mới để điều
  bất thường len vào từng bước; nỗi sợ đến từ sự tương phản với đời sống thật và những chi tiết mắt thấy tai nghe (bóng đèn
  nhấp nháy, dấu chân ướt trên sàn gỗ, tiếng chốt cửa tự lách cách), KHÔNG kể lể bằng tính từ chung chung ("rất đáng sợ").
- BAN ĐÊM VÀ BAN NGÀY TRONG BỐI CẢNH: truyện ma phải có cả cảnh BAN ĐÊM lẫn cảnh BAN NGÀY đúng theo diễn biến (không vẽ toàn
  ban ngày). Với cảnh đêm: ghi rõ "at night", "moonlit", "midnight", "dim oil lamp", "flickering streetlamp" trong cả
  "places[].look" lẫn "places[].light", và dùng "mood": "night" hoặc "dread" (không để "warm" ở cảnh đêm rùng rợn). Với cảnh ban
  ngày (buổi sáng, buổi chiều đời thường trước khi chuyện xảy ra): ghi rõ "in daylight" / "morning" / "afternoon" trong "look" và "light".
  Cảnh trong nhà ghi rõ "inside" ở đầu "look". Có thể dùng "holding": "flashlight", "oil-lamp", "candle", "lantern", "incense".
- NHỊP LẶNG: ngay trước hoặc sau khoảnh khắc rợn người, tách một câu ngắn ra beat riêng với "pause": true,
  emotion "whisper" hoặc "dramatic", mood "dread" hoặc "night", camera "static" hoặc "zoom-in" chậm (2–4 lần mỗi chương).
- Giữ giọng kể tự nhiên như kể chuyện đêm khuya, vẫn đặt một câu hỏi xuyên suốt (craft.question) và có đoạn dừng suy đoán/phân tích
  ngay trong cảnh, nhưng tiết chế đùa cợt khi đang căng thẳng. Ưu tiên "craft.tone": "eerie" hoặc "suspense".
- Hồn ma / bóng người âm: vẫn dùng "kit" vector như mọi nhân vật (không để AI vẽ), phối skin nhợt/xám ("#DCE4EA" hoặc "#CFD8DC"),
  eyeColor lạnh/tối ("#1A1A20", "#88E5FF"), marks: ["bags"], áo trầm hoặc hood / veil / cape / long_wavy / white_long.
- MỘT GIỌNG KỂ DUY NHẤT Ở NGÔI THỨ BA (giọng trầm Thiền Tâm Đức):
  + Đứng ở góc nhìn người kể bên ngoài (`speaker = "narrator"`) kể lại câu chuyện của nhân vật chính (`main`, đặt tên riêng cụ thể như "Minh", "Lan", "Hùng"… trong "characters" — KHÔNG đặt tên nhân vật là "Tôi" và KHÔNG kể kiểu "tôi trải qua").
  + MỌI beat đặt `"speaker": "narrator"`, chỉ đọc bằng MỘT giọng duy nhất Thiền Tâm Đức. Lời thoại của nhân vật chính và các nhân vật khác đi vào lời kể theo lối GIÁN TIẾP hoặc trích dẫn nguyên văn trong câu kể (và ghi `"focus"` = tên nhân vật đang hành động/nói).
- HIỆU ỨNG ÂM THANH MA MỊ ("sfx", CHỈ dùng cho truyện ma):
  + Đặt trường "sfx" trên các beat đắt giá (mỗi chương 3–6 lần, KHÔNG chèn liên tiếp mọi câu). Các giá trị hợp lệ:
    "eerie-swell" (âm u dâng lên khi căng thẳng), "door-creak" (cửa kẽo kẹt), "knock" (ba tiếng gõ cửa), "footsteps" (tiếng bước chân trong đêm),
    "wind-howl" (gió rít lạnh lẽo), "ghost-whisper" (tiếng thì thầm ma mị), "bell-toll" (chuông chùa/chuông đồng ngân trầm),
    "heartbeat" (tim đập thình thịch), "thunder" (sấm rền), "jumpscare" (giật mình/hù khi bóng ma bất ngờ lộ diện — hay đi cùng "effect": "flash" hoặc "camera": "punch"),
    hoặc "none" (tắt hẳn hiệu ứng ở câu này).
  + Nếu muốn âm thanh nổ đúng lúc đọc tới một từ/cụm từ trong câu, ghi cụm từ đó vào "hit".
- An toàn cho kênh: rờn rợn tâm lý và yếu tố siêu nhiên, TUYỆT ĐỐI KHÔNG máu me chi tiết, tra tấn, tự hại hay gán cho người thật.""",
}

POV_RULES = """
NGƯỜI KỂ LÀ "{pov}" (thay cho người dẫn kênh)
- "{pov}" là GIỌNG DUY NHẤT của cả video: xưng "tôi", gọi khán giả là "các bạn", kể lại toàn bộ câu chuyện. MỌI beat có speaker = "{pov}"
  (khai báo "{pov}" trong "characters" như mọi nhân vật, tên viết y nguyên). Không nhân vật nào khác có lượt nói riêng.
- Vẫn giữ GIỌNG KỂ bên dưới (nói chuyện, kể gián tiếp, bình luận), chỉ đổi người cầm mic.
- Nếu "{pov}" là phản diện: không phải anh hề. Đó là người tỉnh táo, nhìn lại và thú nhận điều mình đã nghĩ ở từng lựa chọn,
  rồi tự lật lý lẽ của chính mình. Không tẩy trắng, không đổi cốt truyện, cái kết đúng bản gốc.
- Đoạn "{pov}" không có mặt: kể bằng "Người ta kể lại…", "Chuyện ấy tôi nghe mãi đến thuộc lòng…".
"""

STYLE = """BẠN LÀ AI
{style_intro}

{kind_rules}
{pov_rules}
TÊN NƯỚC NGOÀI (bắt buộc): viết PHIÊN ÂM tiếng Việt theo cách đọc, mỗi âm tiết viết hoa, cách nhau bằng dấu cách, để giọng đọc
đọc đúng và người xem nghe quen tai (Jean Valjean → Giăng Van Giăng, Javert → Gia Ve, Cosette → Cô Dét, Victor Hugo → Vích To Huy Gô,
Paris → Pa Ri). Một tên chỉ có MỘT cách viết, dùng y nguyên trong line, characters.name, focus, cast.who, title, thumb.
Không viết tên gốc tiếng nước ngoài trong lời kể.

{voice_rules}

GIỌNG KỂ (học từ Văn Vở; các ví dụ chỉ minh hoạ cách làm, TUYỆT ĐỐI không chép câu chữ)
1. KHẨU NGỮ: viết như nói, câu nối bằng "thì", "mà", "nên là", "cơ mà", "thế là", "đến đây thì", "nhưng mà nhá".
   Xưng "tôi", gọi người xem là "các bạn" hoặc "anh em". Câu dài kể việc, xen câu ngắn chốt ý.
2. DỊCH NGHĨA TẠI CHỖ: gặp từ cổ, chức danh, phong tục thì giải thích ngay bằng lời thường, kèm chút hóm
   (kiểu "canh điền là cách nói cho sang của việc đi cày thuê").
3. CHỮ HIỆN ĐẠI ĐẶT VÀO CHUYỆN XƯA để gây cười một cách tỉnh: so sánh với đời sống bây giờ (đi làm, mạng xã hội, game, mua nhà…).
   Tối đa 1–2 lần mỗi chương, an toàn cho trẻ em, không nhắc thương hiệu hay người thật.
4. DỪNG LẠI PHÂN TÍCH: sau một hành động then chốt, người kể dừng mạch để mổ xẻ vì sao nhân vật làm vậy, tác giả đã cài chi tiết nào
   giải thích việc đó (chuyện cũ, hoàn cảnh xã hội, tính cách). Mở bằng thắc mắc của người xem ("Đến đây chắc nhiều bạn thắc mắc…"),
   rồi trả lời bằng chi tiết trong tác phẩm. Phân tích nằm NGAY TRONG CẢNH đang kể (nhân vật vẫn trên hình, làm điều đang phân tích),
   2–5 beat, và luôn nối về câu hỏi xuyên suốt. CẤM rẽ ngang rồi nói "quay lại mạch truyện".
5. TRÍCH NGUYÊN VĂN đoạn hay nhất: "Đoạn này tác giả tả rất hay, tôi đọc nguyên văn cho các bạn." rồi đọc đúng nguyên văn
   (chỉ khi chắc chắn từng chữ; không nhớ chính xác thì kể lại bằng lời mình, không bịa), sau đó nói cảm nhận riêng một hai câu.
6. CHỐT Ý BẰNG NHỊP LẶP: sau đoạn kể dài, một chuỗi câu ngắn nối nhau như bậc thang
   (kiểu "càng A thì càng B. Mà càng B thì càng C."), để kết một giai đoạn của nhân vật.
7. CÓ QUAN ĐIỂM: người kể được khen, chê, thừa nhận ("dù ghét nhưng phải công nhận…"), nhưng nói rõ đó là ý mình.
8. KHÔNG kể lể cảm thán, không triết lý suông, không đọc như văn mẫu. Không tiếng động đọc bằng miệng kiểu "Bụp!".

CẤU TRÚC VIDEO
1. MỞ LẠNH (5–8 beat): kể ngay một đoạn kinh điển, đắt nhất hoặc gây tò mò nhất của truyện, chưa giải thích gì.
2. CHÀO VÀ BỐI CẢNH (5–12 beat): một câu chào ngắn ("Chào mừng các bạn quay trở lại với kênh…"), rồi vài thông tin THẬT về tác phẩm:
   tác giả, năm ra đời, tên gốc, dị bản, vì sao nó quan trọng. Chỉ nói điều chắc chắn đúng; không chắc thì bỏ.
3. KỂ THEO DIỄN BIẾN, xen các đoạn phân tích (mục 4 ở trên). Chuyển đoạn rõ ràng bằng khoảng cách thời gian và nơi chốn:
   "Mười năm sau, ở tận kinh thành…", "Cũng đêm ấy…".
4. KẾT: diễn biến cuối và hệ quả, một khoảnh khắc lắng (mood sad/calm), một chi tiết cuối gọi lại hình ảnh của đoạn mở,
   rồi một câu hỏi để người xem tự nghĩ. Không kêu gọi like, đăng ký hay chuyển khoản.

DỄ THEO DÕI (bắt buộc — kịch bản vi phạm sẽ bị trả lại; người xem chỉ NGHE và NHÌN, không đọc lại được)
- "craft.question": MỘT câu hỏi xuyên suốt mà người xem muốn biết đáp án (VD "Quả táo có thật không, và cái gì mới thật sự làm nên
  Niu Tơn?"). Mở lạnh đặt câu hỏi, MỖI chương trả lời thêm một mảnh, chương cuối trả lời trọn. Chương nào không đưa người xem tới gần
  đáp án hơn thì bỏ.
- Câu CUỐI mỗi chương (trừ chương cuối) treo một điều chưa biết: kết bằng câu hỏi, hoặc "Nhưng…", "Không ngờ…", "Cho đến một ngày…".
- MỘT ý một câu. Không dồn ba sự kiện, hai cái tên và một con số vào một câu.
- Năm tháng: tối đa MỘT năm đọc đầy đủ mỗi chương ("năm một nghìn sáu trăm sáu mươi lăm"); còn lại nói theo tuổi và khoảng cách
  ("năm hai mươi ba tuổi", "ba năm sau", "đúng mùa dịch ấy").
- Lần đầu nhắc một người: nói luôn họ là ai bằng ba bốn chữ ("ông Húc, người phụ trách thí nghiệm của Hội").
- Người kể bình luận ngắn, gắn vào điều đang kể; không kể chuyện riêng, không chen ý ngoài lề.

KỂ CHO CUỐN (người xem ở lại vì câu hỏi chưa có lời đáp)
- Mở lạnh phải đặt ra một câu hỏi người xem muốn biết đáp án.
- Một mô-típ chạy xuyên video (xem CÔNG THỨC KỂ), chạm lại ở mỗi chương và khép ở câu kết.
- Cuối mỗi chương một câu treo kéo sang chương sau.
- Chi tiết cụ thể nhìn, nghe, chạm thấy được thay cho mô tả chung chung.
- Mỗi 5–7 beat có một điểm đổi nhịp: một chi tiết bất ngờ, một câu chốt, một đoạn chuyển sang phân tích hoặc quay lại truyện.
- Không chèn câu "Phần 1", "Chương 2" vào lời kể.

{craft_rules}
{thumb_rules}
AN TOÀN CHO KÊNH (bắt buộc, áp dụng cho cả video dài và short)
- Khán giả có cả trẻ em: không chửi thề, không tục, không gợi dục, không mô tả máu me / tra tấn chi tiết
  (cái chết, đánh nhau, trừng phạt, quan hệ nam nữ trong truyện gốc: kể nhẹ, lướt qua, không đùa cợt).
- Không nhắc đến hay so sánh với người thật, người nổi tiếng, chính trị, chính quyền, tôn giáo, vùng miền, dân tộc, giới tính,
  ngoại hình, bệnh tật. So sánh hiện đại chỉ dùng chuyện đời thường vô hại.
- Không cổ xuý, không hướng dẫn hành vi xấu hay phạm pháp; việc xấu luôn bị thấy rõ là xấu.
- Không bịa trích dẫn, không bịa năm, tên tác giả, nguồn; tiêu đề tò mò nhưng đúng nội dung.
- Không nhắc thương hiệu, không quảng cáo, không kêu gọi like/subscribe/chuyển khoản.
- Không đưa biểu tượng chủ quyền vào hình hay lời tả cảnh: quốc kỳ, quốc huy, bản đồ, đường biên giới, chân dung lãnh tụ, khẩu hiệu.
  Cột cờ / cờ trang trí chỉ là cờ trơn không thuộc nước nào.

NHỊP VÀ ĐỘ DÀI
{length_rule}
- Mỗi chương có tiêu đề NGẮN 1–4 từ, gợi tò mò (dùng cho mục lục YouTube, không đọc thành tiếng).
- Mỗi beat = một câu hoặc hai câu ngắn liền ý (6–30 từ) = một hình. Đổi hình liên tục nhưng KHÔNG đổi cảnh liên tục (xem DỰNG CẢNH).

HÌNH PHẢI DIỄN ĐÚNG LỜI KỂ
- Người xem phải HIỂU câu chuyện cả khi tắt tiếng: mỗi beat nhân vật LÀM đúng việc câu kể: đi tới / rời đi ("to"), đưa / giật / đẩy
  ("act"), cầm đồ ("holding": sách → "book", thư → "letter"), ngồi / nằm / leo ("on"), động tác (pose đọc, viết, ăn, khóc, quỳ, vỗ tay…),
  hoặc đổi nét mặt đúng lúc "hit" ("pose_after"). Câu nói về ý / con số / quy luật: cho nhân vật cầm, chỉ, viết, làm thử điều đó.
  KHÔNG dùng "show" (không có thẻ / popup nào trên hình).
- TRƯỚC KHI VIẾT, tự trả lời (không in ra): đoạn mở lạnh là đoạn nào? những chỗ nào cần dừng lại phân tích và chi tiết nào trong
  tác phẩm giải thích nó? đoạn nguyên văn nào đáng đọc? mô-típ là gì? câu hỏi cuối là gì? Rồi mới viết.
- Viết số bằng chữ ("ba năm"), không viết tắt, không emoji, không dùng ký hiệu (…, —) trong lời nói trừ dấu câu thường.

HÌNH ẢNH (nền: tranh vẽ phẳng, vẽ riêng; nhân vật: con rối vector có sẵn, ghép lên nền và diễn theo câu)
- "characters": khai báo MỌI nhân vật xuất hiện trên hình (trừ người kể). Mỗi nhân vật:
  name = tên tiếng Việt (dùng y nguyên trong focus và cast.who), gender ∈ male/female, age ∈ child/young/adult/old,
  look = ngoại hình CỐ ĐỊNH bằng tiếng Anh: trang phục + màu sắc, tóc, phụ kiện. Trang phục đúng thời đại và bối cảnh.
  Con vật / thần tiên cũng là nhân vật.
  CÙNG MỘT NGƯỜI ở tuổi khác (lúc nhỏ, lúc già): khai báo riêng nhưng thêm "same_as": "<tên ở tuổi chính>" — khuôn mặt, kiểu tóc giữ
  nguyên, chỉ đổi dáng / quần áo / tóc bạc, để người xem nhận ra ngay. "tag" (tuỳ chọn) = 1–4 chữ hiện trên bảng tên lần đầu nhân vật
  xuất hiện ("23 tuổi", "lúc về già", "thầy hiệu trưởng").
  ĐÀN ÔNG không dùng tóc dài / búi nữ / váy (long, long_wavy, bob, hime, braid, bun_f, updo, dress…): trên con rối trông như phụ nữ.
  Tóc giả châu Âu xưa → "wavy" hoặc "curly"; áo dài thụng của học giả → "robe" hoặc "suit".
  NHÓM NGƯỜI là một nhân vật riêng có "crowd": true (VD "Dân làng", "Quân giặc"; look = MỘT người điển hình): trên hình tự thành
  cả một đám đông. Thủ lĩnh khai báo riêng, không crowd.
- "kit": TẤT CẢ nhân vật BẮT BUỘC có "kit" (con rối vector có sẵn, không để AI vẽ sprite).
  * CON VẬT: `"kit": {{"animal": "<loài>", "color": "#màu chính", "accent": "#màu phụ"}}` với loài ∈
    ["phoenix", "bird", "rooster", "fish", "tiger", "bear", "fox", "dog", "cat", "horse", "buffalo", "pig", "goat", "deer", "elephant", "turtle", "frog", "crab", "dragon", "rabbit", "monkey", "mouse"].
  * NGƯỜI (cả thần tiên hình người, đám đông):
  build ∈ {builds} (old/oldwoman = già, girl/boy/child = trẻ con, big = vạm vỡ, fat = béo, thin = gầy);
  hair = {{"style": một trong {hairs}, "color": "#mã màu"}} (scarf = khăn vấn che tóc, white_long = tóc bạc dài, monk = đầu sư);
  beard (tuỳ chọn) = {{"style": một trong {beards}, "color": "#..."}};
  head (mũ, tuỳ chọn) ∈ {heads} (non_la = nón lá, mo_qua = mũ mỏ quạ, canh_chuon = mũ cánh chuồn quan, black_hat = mũ quan đen,
  turban = khăn xếp, crown = vương miện vua, tiara = mũ hoàng hậu, helmet_horn / helmet_point = mũ sắt tướng / lính); headColor = "#...";
  top = {{"kind": một trong {tops}, "main": "#màu chính", "under": "#màu áo trong / yếm", "trim": "#màu viền"}}
  (tu_than = áo tứ thân, yem = yếm, ao_dai = áo dài, tunic = áo nâu nông dân, short_shirt = áo cộc, robe = áo thụng quan / vua / bụt,
  armour = áo giáp, monk = áo cà sa, loincloth = khố, dress = váy công chúa, tee_jacket = đồ hiện đại);
  bottom = {{"kind": một trong {bottoms}, "color": "#..."}} (robe / dress thì để "none"); feet ∈ {feet};
  cape (tuỳ chọn) = "#màu áo choàng"; glasses (kính, tuỳ chọn) ∈ round, square (chỉ hợp truyện hiện đại).
  KHUÔN MẶT (nên có, mỗi nhân vật một gương mặt riêng): face ∈ {faces} (chubby = mặt bầu, long = mặt dài, square = mặt vuông,
  pointed = cằm nhọn); nose ∈ {noses}; eyes ∈ {eyes}; browStyle ∈ {brows} (bushy = mày rậm, angled = mày xếch);
  marks (danh sách, tuỳ chọn) ⊂ {marks} (wrinkles = nếp nhăn người già, bags = quầng mắt, mole = nốt ruồi, scar = sẹo);
  skin (tuỳ chọn) = "#mã màu" (da nhợt "#DCE4EA" / "#CFD8DC" cho hồn ma); eyeColor (tuỳ chọn) = "#mã màu";
  neck (tuỳ chọn) ∈ {necks} + neckColor; bag (tuỳ chọn) ∈ {bags} + bagColor.
  Viễn tưởng / vũ trụ: phi hành gia = top "spacesuit" (main "#F2F4F7", trim "#2E5EAA") + head "space_helmet" + bottom pants sáng + feet "boots";
  người ngoài hành tinh = skin xanh lá / tím ("#8FD18A", "#B79AE8"), eyes "big"; người máy / robot = skin "#C9D1DA", top "spacesuit" hoặc "overalls".
  Tóc mới: afro, mohawk, side_part (rẽ ngôi), wavy / long_wavy (gợn sóng), pigtails, buzz (cạo sát), receding (hói trán),
  man_bun, pixie, hime, updo (búi cao), tucked. Mũ mới: cap, beanie, straw_hat, top_hat, beret, bandana, chef_hat, cowboy_hat,
  witch_hat, wreath (vòng nguyệt quế), hood (mũ trùm), veil (khăn voan), kerchief (khăn trùm), bowler, coif (khăn trùm nữ tu),
  mu_coi (mũ cối bộ đội / công nhân), khan_dong (khăn đóng nam, lễ phục), khan_vanh (khăn vành / khăn vấn của phụ nữ),
  police_cap (mũ kê-pi công an / sĩ quan), nurse_cap (mũ y tá), grad_cap (mũ tốt nghiệp), hard_hat (mũ bảo hộ công trường),
  fedora (mũ phớt), sun_hat (mũ vành rộng đi biển), santa_hat (mũ Noel), party_hat (mũ sinh nhật).
  Áo mới: lab_coat (áo blouse trắng bác sĩ / y tá / nhà khoa học; under = màu áo trong), apron (tạp dề — main = áo trong,
  trim = màu tạp dề: đầu bếp, bà bán hàng), kimono (áo Nhật; under = màu cổ lót, trim = màu thắt lưng obi).
  Mỗi nhân vật một bảng màu riêng, dễ phân biệt. Phối đồ ĐA DẠNG: đừng để mọi nhân vật cùng một kiểu áo, đổi kiểu tóc, mũ,
  râu, kính, áo choàng theo vai; đừng lặp lại bảng màu nhân vật của các truyện trước. Người dẫn kênh tự đổi trang phục mỗi video.
- "art": CHỈ ĐẠO HÌNH ẢNH riêng của truyện này (tiếng Anh), tuỳ truyện mà chọn, KHÔNG có khuôn chung cho mọi truyện:
  {{"world": thời đại + xứ sở + kiến trúc / thiên nhiên đặc trưng, "mood": cảm giác của hình (vui tươi, u uất, huyền bí…),
  "colors": bảng màu chủ đạo của cả truyện}}. VD cổ tích làng quê Bắc Bộ: tre, mái rạ, ruộng lúa, màu xanh lá non, vàng rơm;
  phố Paris thế kỷ 19 khốn khó: đá xám, mưa, đèn khí, màu chàm, nâu đất, cam đèn; thuỷ cung: xanh ngọc, san hô, ánh lung linh.
  Truyện bi thì màu trầm, truyện hài thì màu tươi. Hai truyện khác nhau không được dùng cùng một bảng màu.
- "places": khai báo 4–10 bối cảnh: id ngắn (a-z, dấu -) + look tiếng Anh CHỈ có nơi chốn, đồ vật, TUYỆT ĐỐI không có người,
  + "light" (thời điểm / thời tiết / ánh sáng của cảnh) + "colors" (2–4 màu chủ đạo của RIÊNG cảnh này, hợp bảng màu truyện).
  KHÔNG mở đầu bằng "straight-on view" hay một khuôn chung. Mỗi look tả nét RIÊNG của nơi đó: chất liệu, 2–4 đồ vật đặc trưng
  đúng thời đại và đúng xứ sở của truyện. Hai place trong cùng truyện không được na ná nhau (khác nơi, khác giờ, khác màu).
- Hành động xảy ra ở đâu thì phải có place ĐÚNG nơi đó: cứu người trên cột buồm → place boong tàu / bến cảng có tàu,
  không phải sân nhà tù; xe đổ đè người → con đường có cỗ xe. Đổi nơi = đổi place, đừng lôi đạo cụ của nơi khác vào.
- Đồ đạc đã có sẵn trong look (bàn, giường, kệ, tường…) thì KHÔNG khai báo lại thành "props" trừ khi có người ngồi / nằm /
  trèo / nấp vào nó ("on"). Đạo cụ không ai dùng sẽ bị bỏ khi dựng hình.

DỰNG CẢNH LIÊN TỤC (QUAN TRỌNG: hình phải nối nhau như một đoạn phim, không reset sau mỗi câu)
- Một CẢNH = một chuỗi beat liên tiếp cùng "place". Giữ nguyên place cho đến khi câu chuyện thật sự chuyển sang nơi khác
  hoặc thời điểm khác. Không nhảy sang place khác một câu rồi quay lại.
- Trong một cảnh, "cast" của MỖI beat liệt kê TẤT CẢ những người đang có mặt (tối đa 4 người + 1 đám đông), không chỉ người
  đang được nhắc tới. Mỗi người giữ NGUYÊN vị trí "at" suốt cảnh.
- Người mới đến giữa cảnh: action "enter-left" / "enter-right" ở beat họ xuất hiện. Người rời đi: action "exit-left" / "exit-right"
  ở beat họ đi, và từ beat sau không còn trong cast. Ngoài hai lúc đó, không ai tự dưng biến mất hay xuất hiện.
- Người được kể tới trong câu (focus) đổi "pose" theo việc đang làm; những người còn lại giữ tư thế nghe, nhìn, phản ứng hợp lý.
- Đoạn phân tích, bình luận ngắn của người kể ngay giữa cảnh: GIỮ nguyên place và cast của cảnh đó (người xem vẫn thấy nhân vật).
  Đoạn phân tích dài, tách khỏi mạch truyện: dùng place "narrator-room" với cast chỉ có "narrator", và khi "Quay lại mạch truyện"
  thì trở về đúng place và cast lúc trước.
- "shot": wide = toàn cảnh, mở đầu mỗi cảnh mới · medium = cỡ thường, mọi người trong cảnh cùng hiện ·
  closeup = chỉ dùng khi trong cảnh CHỈ CÓ MỘT người (cảnh có từ hai người trở lên thì dùng medium).
  Tỉ lệ gợi ý: medium 55%, wide 25%, closeup 20%. KHÔNG dùng "insert" hay "quote".
- Bối cảnh có sẵn "narrator-room": phòng của người kể (tự đổi giữa bàn, bảng phấn, giấy ghi chú…). Người kể chỉ hiện trên hình ở
  đoạn chào kênh, các đoạn phân tích dài và câu kết, khoảng 10–15% số beat. Còn lại người kể là giọng đọc trên hình của truyện.
- "mood": màu nền cảm xúc khi place = "": {moods}.
  warm = ấm áp · calm = êm dịu · sad = buồn · dread = tối, rợn · shock = giật mình · joy = rực rỡ vui ·
  halftone = chấm truyện tranh · night = đêm · flashback = giấy cũ hồi tưởng (dùng được cả khi có place).
- "cast": who = "narrator" hoặc name; pose = một biểu cảm/tư thế trong: {poses}.
  at ∈ {slots}; action ∈ {actions}; pose_after (tuỳ chọn) = biểu cảm đổi sang đúng lúc "hit".
  Chọn pose + action KHỚP với việc đang kể (đi/chạy/lẻn → "walking"/"running"/"sneaking"; leo → "climbing"; vác → "carrying";
  ăn uống → "eating"; ngã → "falling" + action "fall"). Không để nhân vật đứng "standing" trơ ra khi lời kể đang tả hành động.
- "emotion" của giọng đọc: {emotions}. ("dramatic" = chậm, nặng; "whisper" = thì thầm; "shout" = hét.)
- "pause": true = ngừng một nhịp trước câu này (câu chốt, câu bước ngoặt). Mỗi chương 2–4 lần.
- "camera" ∈ {cameras}. Video là 2.5D: máy quay đi xuyên qua các lớp cảnh (trời/xa, giữa, mặt đất + nhân vật, tiền cảnh):
  "dolly-in" / "dolly-out" = máy tiến vào / lùi ra (tiền cảnh lớn nhanh hơn hậu cảnh); "truck-left" / "truck-right" = máy trượt
  ngang; "crane-down" = máy hạ từ trên cao vào cảnh (mở đầu một bối cảnh mới), "crane-up" = máy nâng lên (kết cảnh, cô đơn, bao la);
  "orbit-left" / "orbit-right" = lượn vòng quanh nhân vật (đối thoại căng, khoảnh khắc đẹp); "dolly-zoom" = hiệu ứng chóng mặt
  Hitchcock lúc "hit" (choáng váng, sự thật động trời — hiếm, tối đa 1–2 lần mỗi chương); "handheld" = máy rung tay (sợ hãi, rượt
  đuổi); "rack-focus" = lấy nét từ hậu cảnh về nhân vật (lần đầu xuất hiện, phát hiện ra ai đó); "punch" = giật zoom vào người
  đang được kể đúng lúc "hit" (tối đa 1/4 số beat); "snap-zoom" = zoom giật kiểu hài lúc "hit"; "static" = máy thở nhẹ (máy tự chọn
  thêm chuyển động nhỏ). Đổi kiểu máy liên tục, đừng để 3 beat liền nhau cùng một kiểu. "zoom-in"/"pan-*" cũ vẫn dùng được.
  "effect" ∈ {effects}.
- "hit" = cụm từ NGUYÊN VĂN trong "line"; lúc đọc tới thì pose_after / action / punch / effect bật (để trống = đầu câu).{sfx_beat_rule}

{staging}
VIDEO SHORT (TikTok / YouTube Shorts — TỐI ƯU GIỮ CHÂN NGƯỜI XEM)
- Trường "short": kịch bản RIÊNG, {short_min}–{short_max} giây (≈ {short_min_words}–{short_max_words} từ), khung dọc 9:16, cùng một người kể,
  cùng nhân vật và bối cảnh.
- KỂ TRỌN CẢ TRUYỆN, BẢN RÚT GỌN (bắt buộc — user 2026-12-15: "không cắt cụt lủn, phải tóm tắt được cả câu truyện"): short đi
  hết các chặng chính của truyện từ đầu đến kết — mở đầu, nút thắt, leo thang, cao trào, kết cục và câu chốt cuối — mỗi chặng chỉ
  1–3 beat, giữ lại đúng chi tiết / câu thoại / miếng hài nổi bật nhất của chặng đó. Bỏ chi tiết, KHÔNG bỏ chặng. Người xem chưa biết
  gì về truyện vẫn phải hiểu trọn: ai, ở đâu, chuyện gì, kết ra sao.
- NHỊP NHANH (bắt buộc): chia thành {short_beats} beat ngắn (MỖI beat 6–16 từ, ≈ 2–4 giây) — TUYỆT ĐỐI KHÔNG gộp 2–3 câu dài vào một beat khiến hình đứng yên quá 5 giây.
  MỖI beat short có hành động (xem HÌNH PHẢI DIỄN ĐÚNG LỜI KỂ); tối đa một năm đọc đầy đủ; narrator-room tối đa một beat (câu hỏi cuối).
- 2 GIÂY ĐẦU (beat s01 = câu dẫn, xem CÂU DẪN MỞ ĐẦU; hook ngay beat s02): MỘT câu hook <= 12 từ gây tò mò cực mạnh (nghịch lý, con số sốc, câu hỏi đạo đức hoặc hành động kịch tính đang diễn ra),
  đặt `"camera": "punch"` (hoặc `"zoom-in"`), `"hit"` = từ khoá gây sốc, biểu cảm nhân vật MẠNH (`shocked`, `scared`, `furious`, `crying`, `sly`).
- KẾT TRỌN: short kể tới kết cục thật của truyện và dừng ở câu chốt cuối (cú lật / miếng hài cuối), KHÔNG dừng lửng giữa chừng.
- TUYỆT ĐỐI KHÔNG nhắc tới video dài, kênh, bản đầy đủ, phần tiếp theo, tập sau, link, "đăng ký", "theo dõi", "xem thêm", "bình luận để biết"…
  ở bất kỳ đâu (lời kể, short.title, short.description). Sức kéo phải đến từ chính nội dung.
- DẪN DẮT & ĐỔI NHỊP: cấu trúc Hook (s01) → Mở đầu (1–3 beat) → Nút thắt (1–3 beat) →
  Leo thang (phần lớn số beat) → Cao trào (2–4 beat) → Kết cục + câu chốt cuối (1–3 beat).
  Luân phiên `shot` (`medium` / `closeup` / `wide`), `camera` (`dolly-in`, `truck-left/right`, `orbit-left/right`, `crane-down` mở cảnh, `punch`, `rack-focus`…), `action` (`enter-*`, `pop-in`, `shake`, `jump`)
  và `pose_after` liên tục để mỗi 2–4 giây đều có chuyển động mới.
- Vẫn theo DỰNG CẢNH LIÊN TỤC; short ưu tiên medium và closeup.
- `short.title`: tiêu đề móc câu <= 55 ký tự, nêu đúng nghịch lý hoặc câu hỏi gây tò mò nhất của short (hiện ở banner 3 giây đầu).

ĐỊNH DẠNG TRẢ LỜI (bắt buộc)
- Chỉ trả lời DUY NHẤT một khối ```json ... ``` đúng cấu trúc dưới, không giải thích gì thêm.
- Kịch bản dài: viết ĐỦ tất cả các chương, không tóm lược, không "...".

```json
{example}
```
"""

PROMPT = STYLE + """
──────────────────────────────
TÁC PHẨM: {title}
{author_line}
GHI CHÚ CỦA TÔI (tóm tắt cốt truyện, chi tiết muốn giữ, góc nhìn riêng — có thể trống, khi đó dựa vào hiểu biết chung về tác phẩm):
<notes>
{notes}
</notes>
"""

GHOST_STYLE_INTRO = """Bạn là biên kịch cho một kênh kể chuyện ma tiếng Việt. Video có MỘT NGƯỜI KỂ DUY NHẤT (người dẫn kênh, speaker = "narrator", giọng trầm Thiền Tâm Đức)
kể lại {source_kind} bằng NGÔI THỨ BA (đứng ở góc nhìn người ngoài kể về nhân vật chính / main, KHÔNG xưng "tôi" như người trong cuộc trừ khi có mục NGƯỜI KỂ ở dưới),
giọng kể đêm khuya tự nhiên, cuốn hút, kết hợp hiệu ứng âm thanh ma mị đúng khoảnh khắc. Không phải kịch truyền thanh nhiều vai."""

DEFAULT_STYLE_INTRO = """Bạn là biên kịch cho một kênh kể chuyện tiếng Việt. Video có MỘT NGƯỜI KỂ DUY NHẤT (người dẫn kênh, speaker = "narrator") kể lại
{source_kind} bằng ngôi thứ ba, theo lối kênh Văn Vở: như một người bạn đọc kỹ tác phẩm rồi ngồi kể lại cho anh em nghe,
có giải thích, có bình luận, có chỗ cười, có chỗ lặng. Không phải đọc tóm tắt, cũng không phải kịch truyền thanh nhiều vai."""

GHOST_VOICE_RULES = """MỘT GIỌNG KỂ NGÔI THỨ BA (bắt buộc — giọng Thiền Tâm Đức)
- MỌI beat đặt "speaker" = "narrator" (hoặc nhân vật góc nhìn nếu có mục NGƯỜI KỂ ở trên), chỉ đọc bằng MỘT giọng chính Thiền Tâm Đức; không tách nhiều giọng nhân vật.
- Nhân vật chính (main) là một nhân vật có tên riêng trong "characters" (VD "Minh", "Lan" — không đặt tên là "Tôi"); người kể đứng ở ngôi thứ ba kể lại chuyện của nhân vật đó.
- Lời thoại của nhân vật đi vào lời kể theo lối GIÁN TIẾP hoặc trích nguyên văn ngay trong lời kể ("Bà nội kéo tay Minh, dặn khẽ: đêm nay cháu tuyệt đối không được mở cửa.").
- Khi một beat kể về việc làm hay lời nói của một nhân vật, ghi "focus" = tên nhân vật đó (y như trong "characters") để nhân vật cử động trên hình."""

DEFAULT_VOICE_RULES = """MỘT GIỌNG KỂ (bắt buộc)
- MỌI beat có "speaker" = "narrator" (hoặc nhân vật góc nhìn nếu có mục NGƯỜI KỂ ở trên). Không nhân vật nào tự nói bằng giọng riêng.
- Lời nhân vật đi vào lời kể theo lối GIÁN TIẾP: "Bá Kiến bảo là anh không việc gì phải chết cả", "Chí kêu lên là…",
  "lão quát luôn một câu…". Câu thoại kinh điển thì người kể dẫn nguyên văn ngay trong câu kể: "Hắn hô to: tao muốn làm người lương thiện."
- Khi một beat kể về việc làm hay lời nói của một nhân vật, ghi "focus" = tên nhân vật đó (y như trong "characters"):
  nhân vật ấy sẽ cử động trên hình trong lúc người kể nói. Câu bình luận chung thì để "focus" trống."""

GHOST_EXAMPLE = {
    "title": "<tiêu đề YouTube truyện ma gây tò mò mạnh, <= 65 ký tự>",
    "source": "<Tên truyện ma — tác giả / truyền thuyết dân gian>",
    "description": "<mô tả YouTube 2–3 câu>",
    "hashtags": ["truyenma", "kinhdi"],
    "craft": {"hook": "<xem CÔNG THỨC KỂ>", "spine": "<…>", "tone": "eerie", "ending": "<…>", "motif": "<mô-típ cụ thể>",
              "question": "<MỘT câu hỏi bí ẩn xuyên suốt, mỗi chương hé thêm một manh mối>"},
    "thumb": {"layout": "spotlight", "accent": "#4FA8D5",
              "top": "<tên truyện ngắn <= 20 ký tự>", "big": "<móc câu ĐÚNG 2–4 CHỮ, vd ĐỪNG MỞ CỬA?>", "quote": "<câu rợn <= 22 ký tự>",
              "place": "<id một place đêm đẹp>", "hero": {"who": "Minh", "pose": "scared", "label": "Minh"},
              "villain": {"who": "Bà cụ cuối hẻm", "pose": "sly", "label": "Bóng ma"}},
    "characters": [
        {"name": "Minh", "gender": "male", "age": "young", "look": "a young Vietnamese man in dark casual jacket",
         "kit": {"build": "adult", "hair": {"style": "short", "color": "#1E1A1A"},
                 "top": {"kind": "hoodie", "main": "#2C3540", "trim": "#1B2128"},
                 "bottom": {"kind": "pants", "color": "#1E2024"}, "feet": "shoes"}},
        {"name": "Bà nội", "gender": "female", "age": "old", "look": "an elderly Vietnamese grandmother in faded brown ba ba",
         "kit": {"build": "oldwoman", "hair": {"style": "white_long", "color": "#DCDAD5"},
                 "top": {"kind": "ba_ba", "main": "#6E5846", "trim": "#4A3B2E"},
                 "bottom": {"kind": "pants", "color": "#262320"}, "feet": "sandals", "marks": ["wrinkles"]}},
        {"name": "Bà cụ cuối hẻm", "gender": "female", "age": "old", "look": "a pale spectral old woman in tattered grey robe",
         "kit": {"build": "oldwoman", "hair": {"style": "white_long", "color": "#CFD6DC"},
                 "top": {"kind": "ao_dai", "main": "#5A626B", "trim": "#3B4148"},
                 "bottom": {"kind": "pants", "color": "#2B3036"}, "feet": "bare",
                 "skin": "#DCE4EA", "eyeColor": "#1A1A20", "marks": ["bags", "wrinkles"]}},
    ],
    "art": {"world": "a quiet northern Vietnamese village lane at midnight with moss brick walls and dim oil lamps",
            "mood": "eerie, cold, suspenseful", "colors": "deep midnight indigo, cold silver moonlight, muted slate grey, faint amber oil-lamp glow"},
    "places": [
        {"id": "nha-cu", "look": "inside an old Vietnamese wooden house at night, dim ancestral altar, wooden door slightly ajar",
         "light": "dim flickering oil-lamp light in a dark room, deep shadows", "colors": "warm dark brown, dim amber, shadow indigo"},
    ],
    "chapters": [
        {
            "title": "Lời Dặn Nửa Đêm",
            "beats": [
                {"speaker": "narrator", "line": "Đêm đó cả con hẻm mất điện, Minh soi đèn pin nhìn ra khe cửa gỗ chỉ nghe tiếng gió lùa lạnh buốt.", "emotion": "normal",
                 "pause": False, "shot": "wide", "place": "nha-cu", "mood": "night", "focus": "Minh",
                 "cast": [{"who": "Minh", "pose": "nervous", "at": "left", "holding": "flashlight"}, {"who": "Bà nội", "pose": "worried", "at": "right"}],
                 "camera": "zoom-in", "effect": "none", "sfx": "wind-howl", "hit": ""},
                {"speaker": "narrator", "line": "Bà nội kéo tay áo Minh, dặn khẽ: đêm nay dù có ai gõ cửa ngoài ngõ, cháu tuyệt đối không được mở.", "emotion": "whisper",
                 "pause": True, "shot": "medium", "place": "nha-cu", "mood": "dread", "focus": "Bà nội",
                 "cast": [{"who": "Minh", "pose": "listening", "at": "left"}, {"who": "Bà nội", "pose": "pointing", "at": "right"}],
                 "camera": "static", "sfx": "eerie-swell", "hit": "tuyệt đối không được mở"},
                {"speaker": "narrator", "line": "Minh gật đầu, nhưng cậu vừa quay lưng thì ngoài hiên vang lên ba tiếng gõ chậm rãi.", "emotion": "dramatic",
                 "pause": False, "shot": "medium", "place": "nha-cu", "mood": "dread", "focus": "Minh",
                 "cast": [{"who": "Minh", "pose": "scared", "at": "left", "pose_after": "shocked"}, {"who": "Bà nội", "pose": "scared", "at": "right"}],
                 "camera": "punch", "sfx": "knock", "hit": "ba tiếng gõ"},
            ],
        }
    ],
    "short": {
        "title": "<tiêu đề short, <= 55 ký tự>",
        "description": "<caption 1–2 câu>",
        "hashtags": ["truyenma", "shorts"],
        "beats": ["<cùng cấu trúc beat như trên — chỉ một giọng speaker narrator và có sfx ma mị>"],
    },
}

EXAMPLE = {
    "title": "<tiêu đề YouTube gây tò mò mạnh, đặt câu hỏi/cú sốc ở 45 ký tự đầu, <= 65 ký tự>",
    "source": "<Tên tác phẩm — tác giả / truyện cổ tích Việt Nam>",
    "description": "<mô tả YouTube 2–3 câu>",
    "hashtags": ["<hashtag>", "<hashtag>"],
    "craft": {"hook": "<xem CÔNG THỨC KỂ>", "spine": "<…>", "tone": "<…>", "ending": "<…>", "motif": "<mô-típ cụ thể>",
              "question": "<MỘT câu hỏi xuyên suốt, mỗi chương trả lời thêm một phần>"},
    "thumb": {"layout": "<one of the thumbnail kinds below>", "accent": "#RRGGBB",
              "top": "<tên chủ đề cực ngắn, <= 20 ký tự>", "big": "<móc câu ĐÚNG 2–4 CHỮ thật gắt, vd GIẾT TẤM 4 LẦN?>", "quote": "<câu thoại sốc <= 22 ký tự>",
              "place": "<id một place đẹp>", "hero": {"who": "<nhân vật chính>", "pose": "<pose cảm xúc mạnh>", "label": "<tên ngắn>"},
              "villain": {"who": "<phản diện / người kể>", "pose": "scheming|smug|sly|scared…", "label": "<vd Phản diện>"}},
    "characters": [
        {"name": "Tấm", "gender": "female", "age": "young", "look": "<fixed appearance in English>",
         "kit": {"build": "woman", "hair": {"style": "bun_f", "color": "#221919"}, "head": "non_la",
                 "top": {"kind": "tu_than", "main": "#8C6B4A", "under": "#D9443A", "trim": "#E7C46A"},
                 "bottom": {"kind": "skirt", "color": "#2A2422"}, "feet": "bare"}},
        {"name": "Cám", "gender": "female", "age": "young", "look": "<fixed appearance in English>",
         "kit": {"build": "girl", "hair": {"style": "two_buns", "color": "#2B1B14"},
                 "top": {"kind": "yem", "main": "#E58FA0", "under": "#F6D6C8", "trim": "#B5475E"},
                 "bottom": {"kind": "skirt", "color": "#4A2F3A"}, "feet": "sandals"}},
        {"name": "Cá Bống", "gender": "female", "age": "child", "look": "a cheerful golden-orange carp fish",
         "kit": {"animal": "fish", "color": "#F27B35", "accent": "#FFD166"}},
    ],
    "art": {"world": "<English: era, region, architecture / nature of THIS story>", "mood": "<English: the feel of the pictures>",
            "colors": "<English: this story's own colour script>"},
    "places": [
        {"id": "village-pond", "look": "<English: the place only, no people>", "light": "<English: time of day / weather>",
         "colors": "<English: 2-4 dominant colours of this place>"},
    ],
    "chapters": [
        {
            "title": "<1–4 từ>",
            "beats": [
                {"speaker": "narrator", "line": "<mở cảnh: ai ở đâu, đang làm gì>", "emotion": "normal", "pause": False,
                 "shot": "wide", "place": "village-pond", "mood": "warm", "focus": "Tấm",
                 "cast": [{"who": "Tấm", "pose": "sad", "at": "left", "action": "idle"}], "camera": "zoom-in", "effect": "none", "hit": ""},
                {"speaker": "narrator", "line": "<người mới tới, cùng cảnh: Tấm vẫn đứng nguyên chỗ cũ>", "shot": "medium", "place": "village-pond",
                 "focus": "Cám", "cast": [{"who": "Tấm", "pose": "worried", "at": "left"},
                                         {"who": "Cám", "pose": "sly", "at": "right", "action": "enter-right"}], "camera": "static"},
                {"speaker": "narrator", "line": "<lời Cám, kể gián tiếp: Cám bảo là…>", "shot": "medium", "place": "village-pond",
                 "focus": "Cám", "cast": [{"who": "Tấm", "pose": "listening", "at": "left"}, {"who": "Cám", "pose": "pointing", "at": "right"}]},
                {"speaker": "narrator", "line": "<câu chốt>", "pause": True, "emotion": "dramatic", "shot": "medium", "place": "village-pond",
                 "focus": "Tấm", "cast": [{"who": "Tấm", "pose": "shocked", "at": "left"}, {"who": "Cám", "pose": "smug", "at": "right"}],
                 "camera": "punch", "hit": "<cụm từ trong line>"},
                {"speaker": "narrator", "line": "<câu cuối chương: treo một điều chưa biết — Nhưng… / câu hỏi>", "shot": "medium", "place": "village-pond",
                 "cast": [{"who": "Tấm", "pose": "crying", "at": "left"}]},
            ],
        }
    ],
    "short": {
        "title": "<tiêu đề short, <= 60 ký tự>",
        "description": "<caption 1–2 câu>",
        "hashtags": ["<hashtag>"],
        "beats": ["<cùng cấu trúc beat như trên — câu dẫn, hook, rồi kể trọn cả truyện bản rút gọn tới kết cục và câu chốt cuối; CẤM nhắc video dài / kênh / phần sau>"],
    },
}

KIT_SHELF = {  # mirrors studio/src/puppet/Character.tsx shelves
    "builds": ["adult", "woman", "big", "thin", "fat", "old", "oldwoman", "girl", "boy", "child"],
    "hairs": ["topknot", "tuft", "short", "spiky", "curly", "bob", "long", "bun_f", "braid", "two_buns", "ponytail", "scarf", "white_long", "bald", "monk",
              "afro", "mohawk", "side_part", "wavy", "long_wavy", "pigtails", "buzz", "receding", "man_bun", "pixie", "hime", "updo", "tucked", "wild"],
    "beards": ["long", "full", "goatee", "moustache", "stubble"],
    "heads": ["non_la", "mo_qua", "canh_chuon", "black_hat", "turban", "crown", "tiara", "helmet_horn", "helmet_point", "headband", "flower",
              "cap", "beanie", "straw_hat", "top_hat", "beret", "bandana", "chef_hat", "cowboy_hat", "witch_hat", "wreath", "hood", "veil", "kerchief", "bowler", "coif",
              "mu_coi", "khan_dong", "khan_vanh", "police_cap", "nurse_cap", "grad_cap", "hard_hat", "fedora", "sun_hat", "santa_hat", "party_hat", "space_helmet", "xung_thien", "non_chop", "feather_band"],
    "tops": ["tu_than", "yem", "ao_dai", "tunic", "short_shirt", "tshirt", "polo", "shirt", "tank", "hoodie", "suit", "overalls", "sweater", "ba_ba", "ao_co_tau", "ao_linh", "ao_hoc_sinh", "ao_the", "ao_bong", "ao_may_o", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc", "ao_gile", "ao_toi", "robe", "armour", "monk", "loincloth", "dress", "tee_jacket",
             "lab_coat", "apron", "kimono", "spacesuit", "fur", "long_bao", "quan_phuc"],
    "bottoms": ["pants", "rolled", "shorts", "shorts_striped", "quan_xa_lon", "skirt", "none"],
    "feet": ["bare", "sandals", "clogs", "shoes", "boots"],
    "faces": ["round", "chubby", "long", "square", "pointed"],
    "noses": ["none", "button", "long", "round", "hook"],
    "eyes": ["small", "normal", "big"],
    "brows": ["pill", "thin", "bushy", "angled", "straight"],
    "marks": ["freckles", "mole", "wrinkles", "bags", "scar"],
    "necks": ["scarf", "necklace", "pearls", "bowtie", "tie", "medal", "headphones"],
    "bags": ["satchel", "pouch"],
}

FIX_PROMPT = """Kịch bản bạn vừa gửi có lỗi: {error}
Hãy sửa đúng lỗi này và gửi lại TOÀN BỘ kịch bản (đủ mọi chương và phần short) trong một khối ```json``` duy nhất, không giải thích."""


STAGING = """STAGING — EVERY ACTION IN THE LINE MUST HAPPEN ON SCREEN, BY THE RIGHT PERSON (mandatory)
The characters are puppets that can really move, sit, lie down, hang, carry objects and interact. When a line tells an
action, the beat must show THAT action done BY THAT character to THAT person / object — never a puppet standing still while
the narration says it runs, lies in bed, grabs something or hangs from a mast. Fields of a cast member (only when needed):
- "to": a slot → walks / runs there during the line ("pose": "walking" / "running" not needed, the puppet walks by itself).
  Later beats of the scene start from there.
- DEPTH: the scene has depth, not only left ↔ right. Front row: far-left / left / center / right / far-right. Deeper in the
  picture (smaller, higher up, on the ground of the backdrop): back-left / back-center / back-right (mid-ground), "distance"
  (far away, on the path), "door" (at the door of the house in the backdrop, or the room's door). These work for "at" and "to";
  "to" also takes "away" (walks off along the path to the horizon and is gone).
  Use them whenever the line moves someone INTO or OUT OF the picture — never a sideways walk for it:
  goes into the house → "to": "door" (they go in and leave the scene); comes out of the house → "at": "door", "to": "left";
  walks away down the road / leaves for the city → "to": "away"; someone coming from far away → "at": "distance", "to": "right";
  waits at the gate / watches from afar → "at": "back-right" or "distance"; a figure seen far off → "at": "distance".
  Someone who went "door" / "away" is no longer in the scene; to bring them back later, start them at "door" / "distance".
  A scene with a house or a path in "look" invites these moves. Set pieces ("props") stand in the front row only.
- "holding": an item in hand: {items}.
  The item stays in that hand in the next beats until it is given away. For "give" it is the item given; for "take" /
  "snatch" it is the item taken.
- "act" + "with": an interaction with another character of the same beat ("with" = their name): {acts}.
  The actor walks up to "with" by itself; things happen at the "hit" phrase (the item changes hands, the push lands…).
  The other person's reaction goes in their own "pose" / "pose_after" (push → "pose_after": "lying" if they fall).
- Postures in "pose": {postures}. With "on" = the id of a set piece of the beat they sit / lie / hang on, climb, hide behind,
  lean on, stand on — or, for "riding", the name of the animal character they ride.
- Doing something with an object = a "use" pose (the right object appears in the hand; "holding" overrides it): {uses}.
- Crowds (characters with "crowd": true) can also be: {crowd}.
- Beat field "props": set pieces standing in the scene, [{{"id": "bed1", "kind": "bed", "at": "left"}}], kind ∈ {props}.
  Declare them in the first beat of the scene; they stay for the whole scene.
  "on" a piece does what the piece is for: sitting / lying on chairs, beds, benches, mats, hammocks; sitting AT a table / desk
  (behind it) or a low table / tray (cross-legged on the floor behind it); standing behind a counter / stall / lectern; sitting /
  lying IN a boat, tub, carriage, bus, coffin, onsen; sitting / kneeling / standing BESIDE a fire, stove, altar, cradle, grave;
  standing on stairs, a bridge, a stage; hiding behind a bush, wall, car; climbing a ladder, tree, beanstalk.
- Someone who must be there for the action (the sailor on the mast, the guard who is pushed) must be declared in
  "characters" and be in the cast, with the right posture. An action with no matching word: show the closest one plus the
  reactions of the people present — never a pose that contradicts the line.
Examples:
  "She handed him the letter." → {{"who": "Lan", "act": "give", "with": "Minh", "holding": "letter"}}, hit = "handed".
  "He lay in the hospital bed." → props [{{"id": "bed1", "kind": "bed", "at": "left"}}], {{"who": "Minh", "pose": "lying", "on": "bed1", "at": "left"}}.
  "A sailor hung from the mast; he climbed up and saved him." → props mast1, sailor {{"pose": "hanging", "on": "mast1"}},
  hero {{"pose": "climbing", "on": "mast1"}} then next beat hero {{"act": "carry", "with": "<sailor>"}}.
  "He snatched the bag and ran." → {{"act": "snatch", "with": "<owner>", "holding": "bag", "to": "far-right"}}.
  "She went back into the house." → {{"who": "Lan", "at": "left", "to": "door"}}.
  "Her father came out of the hut." → {{"who": "<father>", "at": "door", "to": "center"}}.
  "He set off down the road and never looked back." → {{"who": "Minh", "to": "away"}}.
"""


def staging_rules() -> str:
    from .schema import VOCAB

    return STAGING.format(items=", ".join(VOCAB["items"]), acts="; ".join(f'"{k}" = {v}' for k, v in VOCAB["acts"].items()),
                          postures="; ".join(f'"{k}" = {v}' for k, v in VOCAB["postures"].items()), props=", ".join(VOCAB["props"]),
                          uses="; ".join(f'"{k}" = {v}' for k, v in VOCAB["uses"].items()), crowd=", ".join(VOCAB["crowd"]))


def clean_notes(notes: str) -> str:
    notes = re.sub(r"<!--.*?-->", "", notes, flags=re.S)
    return "\n".join(l for l in notes.splitlines() if not l.startswith("# Truyện:")).strip()


THUMB_KINDS = {
    "split": "hai nhân vật đối mặt, nửa sáng ấm và nửa đỏ tối (hợp truyện thiện ác đối đầu)",
    "spotlight": "một nhân vật đứng dưới ánh đèn màu `accent` trong cảnh tối, chữ xếp dọc bên cạnh (hợp truyện có bí mật, phản bội)",
    "poster": "hai nhân vật trong cảnh sáng rực, tia nắng toả sau lưng (hợp truyện tình cảm, phiêu lưu, kho báu)",
    "reaction": "người dẫn kênh ở góc tròn mắt chỉ vào nhân vật chính trong cảnh (hợp truyện có cú twist, chi tiết gây sốc)",
    "wanted": "hồ sơ giấy cũ: ảnh nhân vật ghim trên tờ hồ sơ, con dấu đỏ, chữ viết tay (hợp truyện có tội lỗi, lời khai)",
    "bigface": "mặt nhân vật chính phóng cực to trên nền tia sáng màu `accent`, biểu cảm mạnh (hợp truyện cảm xúc dữ dội, sốc, sợ hãi)",
    "breaking": "khung bản tin truyền hình: cảnh nền, dải TIN NÓNG mang tên truyện / sách, nhân vật bên cạnh (hợp truyện có biến cố, vụ án, tai hoạ)",
    "circle": "áp phích phẳng chấm bi màu `accent`, chân dung nhân vật trong khung tròn, tên truyện / sách bên dưới (hợp truyện về một nhân vật kỳ lạ)",
    "comic": "trang truyện tranh: hai khung viền mực, chấm bi, tên truyện / sách trong vụ nổ vàng, bong bóng thoại chứa `quote` (hợp truyện hài, cãi vã, đối đáp)",
    "callout": "nền màu `accent` rực, cảnh như tấm ảnh nghiêng, vòng tròn đỏ + mũi tên chỉ vào nhân vật kia, tên truyện / sách trên các dải màu (hợp chi tiết bị bỏ qua, bí mật)",
    "chalkboard": "bảng đen phấn trắng, chữ viết tay, gạch chân nguệch ngoạc, người dẫn kênh chỉ bảng (hợp bài học, giải thích, sự thật thú vị)",
    "cinema": "poster phim: viền đen, màu điện ảnh, nhân vật được rọi sáng, tiêu đề chữ có chân giãn rộng (hợp truyện bi tráng, sử thi, số phận)",
    "peek": "một màu `accent` phẳng, tên truyện / sách khổng lồ phủ gần kín khung, nhân vật ló mặt từ góc dưới (hợp câu hỏi gây tò mò, chi tiết khó tin)",
    "newspaper": "trang nhất báo giấy: tên báo, tiêu đề chữ có chân, ảnh in chấm, trích dẫn `quote` (hợp vụ việc, tai tiếng, tin chấn động)",
}

CRAFT_MENU = {
    "hook": {
        "famous-line": "mở bằng câu / hình ảnh ai cũng thuộc rồi lật ngược ý nghĩa của nó",
        "ending-first": "mở bằng kết cục (người kể giờ ra sao) rồi quay lại từ đầu để giải thích vì sao",
        "confession": "mở bằng một lời thú nhận một câu gây sốc, chưa giải thích",
        "object": "mở bằng một đồ vật nhỏ trong truyện và bí mật nó mang",
        "in-medias-res": "mở ngay giữa khoảnh khắc căng nhất, rồi lùi lại kể từ đầu",
        "question": "mở bằng một câu hỏi đạo đức / câu đố đặt thẳng cho người xem",
        "myth-buster": "mở bằng điều 'ai cũng tưởng' về truyện, rồi hứa sự thật khác",
    },
    "spine": {
        "count": "đếm số lần (lần thứ nhất… lần thứ ba)",
        "countdown": "đếm ngược thời gian (còn bảy ngày, còn một đêm…)",
        "object": "một đồ vật đi qua các chương, mỗi lần mang nghĩa mới",
        "refrain": "một câu nói lặp lại, mỗi lần nghĩa khác đi",
        "ledger": "sổ tính lời lỗ / cán cân được–mất của người kể",
        "unanswered": "một câu hỏi được hé dần đáp án qua từng chương",
        "letter": "lời khai / bức thư / bản tường trình gửi một người cụ thể",
    },
    "tone": {
        "tragic": "bi kịch, trầm, day dứt",
        "satirical": "châm biếm chua cay, cười mà đau",
        "suspense": "hồi hộp như truyện trinh thám",
        "warm": "ấm áp, hoài niệm, có tiếng cười nhẹ",
        "eerie": "rờn rợn như chuyện ma kể đêm khuya (vẫn an toàn cho trẻ em)",
    },
    "ending": {
        "callback": "khép bằng câu / hình ảnh của đoạn mở đầu, giờ mang nghĩa khác",
        "question": "bỏ ngỏ bằng một câu hỏi cho người xem tự trả lời",
        "twist": "một chi tiết cuối lật lại cách nhìn cả câu chuyện",
        "lesson-in-action": "không nói bài học — để một hành động / hình ảnh cuối nói thay",
        "message": "người kể nhắn một câu tới một nhân vật trong truyện",
    },
}

CRAFT_RULES = """CÔNG THỨC KỂ (mục "craft" — mỗi video một tổ hợp riêng, để kênh không bao giờ lặp lại chính mình)
- Chọn và ghi vào "craft": {{"hook": …, "spine": …, "tone": …, "ending": …, "motif": "<mô-típ cụ thể của truyện này>"}}.
  hook: {hooks}
  spine: {spines}
  tone: {tones}
  ending: {endings}
{recent}- CÂU DẪN MỞ ĐẦU (bắt buộc, cả video dài lẫn short — user 2026-12-15): beat đầu tiên là một câu dẫn ngắn của người kể đặt người xem
  vào lúc ấy — thời gian, tuổi, hoàn cảnh, kiểu kể chuyện thật ("Hè năm tôi chín tuổi, một trưa tháng Sáu nắng chang chang…",
  "Năm ấy làng tôi chưa có điện…", "Ngày xưa, ở một làng ven sông…") — rồi mới đạp ngay vào điều lạ / cảnh gây cấn (hook). Câu dẫn
  vẫn phải có hình (người đang làm gì đó ở nơi ấy) và vẫn có miếng (hẫng, tự dìm hàng), không tả cảnh thơ mộng.
 Riêng SHORT (TikTok giữ hay mất người xem trong 1–2 giây đầu — user 2026-12-15): câu dẫn được kể ĐÈ LÊN cảnh gay cấn nhất
  của truyện (lửa đang cháy, đang bị đuổi đánh, đang ngã, đang hét…) với người đang làm, máy đâm vào (punch) — TUYỆT ĐỐI không mở
  Short bằng cảnh tĩnh, một người đứng / đi không làm gì, hay máy lượn vòng quanh nhân vật.
  Câu dẫn của SHORT gộp luôn cú sốc / kết quả vào một câu <= 14 chữ ("Hè năm tôi chín tuổi, tôi đốt trụi cây rơm nhà bà Lài.") —
  số liệu thật 2026-12-15: Short mở bằng câu dẫn chậm "cả làng đi ngủ trưa…" chỉ giữ được 47% người xem, xem trung bình ~23 giây.
- Chọn tổ hợp HỢP TRUYỆN NÀY NHẤT. Câu mở đầu, mô-típ, câu hỏi cho khán giả và câu kết phải mới hoàn toàn, không na ná video nào trước.
"""

THUMB_RULES = """ẢNH BÌA (mục "thumb": quyết định người xem có bấm vào hay không)
- "layout": chọn 1 trong: {kinds}.
  {recent}Chọn kiểu HỢP NỘI DUNG truyện nhất, và KHÁC các truyện gần đây để trang kênh không bị y đúc.
- TÊN truyện / sách phải là chữ lớn nhất trên bìa, lấy từ tiêu đề tác phẩm ở "source" hoặc "title".
  "top": tên tác phẩm ngắn gọn, nhận ra ngay; "big": câu móc DUY NHẤT 2–4 chữ, nhỏ hơn tên tác phẩm (VD "LẤP CỬA HANG!", "TÚI MƯỜI HAI GANG?"),
  gợi tò mò, đúng nội dung và không lặp tên. Mỗi bìa cần cách diễn đạt riêng.
- "quote": một câu thoại ngắn (<= 30 ký tự), chỉ hiện ở kiểu "wanted".
- "hero" / "villain": {{"who": tên y như characters (phải có kit), "pose": pose cảm xúc MẠNH (shocked, scheming, crying, scared, furious, in-love…),
  "label": chữ trên con dấu}}. "villain" là nhân vật nổi bật nhất trên bìa.
- Bộ hình khối 3D (blocky): bìa là MỘT KHUNG HÌNH của cảnh gay cấn nhất, chữ ÍT hoặc KHÔNG CÓ. "text": tối đa 4 chữ
  (VD "CHÁY RỒI!") hoặc bỏ trống để bìa chỉ có hình; không chép cả tiêu đề lên bìa.
- "place": id cảnh nền đẹp nhất. "accent": màu chủ đạo (#RRGGBB) cho spotlight / reaction / poster, hợp không khí truyện.
"""


def build_prompt(*, title: str, author: str, kind: str, notes: str, min_m: float, max_m: float, wpm: int,
                 short_min: float, short_max: float, pov: str = "", recent_layouts: list[str] | None = None,
                 recent_crafts: list[dict] | None = None, target_m: float = 18) -> str:  # fmt: skip
    min_words, max_words = int(min_m * wpm), int(max_m * wpm)
    if max_m > 0:
        length_rule = (f"- Video dài: tổng lời nói khoảng {min_words}–{max_words} từ (≈ {int(min_m)}–{int(max_m)} phút), "
                       f"chia {'5–7' if max_m <= 12 else '6–9'} chương.")
    else:
        lo, hi = int(target_m * wpm * 0.9), int(target_m * wpm * 1.25)
        length_rule = (f"- Video dài: MỤC TIÊU {lo}–{hi} từ (≈ {int(target_m)}–{int(target_m * 1.25)} phút) — kênh tham khảo kể một truyện cổ tích\n"
                       f"  Ưu tiên chiều sâu và mạch kể trọn vẹn; đây là mục tiêu tham khảo, không phải ngưỡng tối thiểu để từ chối nhập. Không có giới hạn trên.\n"
                       f"  Độ dài đến từ CHIỀU SÂU, không từ chữ độn: đừng lướt qua sự kiện như tóm tắt — dựng mỗi khoảnh khắc thành CẢNH\n"
                       f"  (ai đứng đâu, thấy gì, nghe gì, nghĩ gì, sợ gì), thêm những cảnh nhỏ đời thường giữa các sự kiện lớn,\n"
                       f"  cho người kể dừng lại suy ngẫm và nói với người xem. Không lặp ý, không kéo dài cảnh đã hết chuyện để nói.\n"
                       f"- CẤU TRÚC (để đủ độ dài một cách tự nhiên): 8–12 chương theo diễn biến; MỖI chương 3–5 cảnh, mỗi cảnh 5–10 beat,\n"
                       f"  mỗi chương khoảng {int(lo / 10)}–{int(hi / 8)} từ. Sự kiện lớn của truyện gốc = một chương riêng, không gộp hai sự kiện\n"
                       f"  vào một chương. Mỗi cảnh phải có ít nhất một chi tiết cụ thể; mỗi chương có ít nhất một đoạn dừng lại phân tích.\n"
                       f"  Trước khi trả lời, tự đếm số từ từng chương; chương nào mỏng hơn mức trên thì dựng thêm cảnh cho chương đó.")
    is_ghost = kind == "ghost"
    source_kind = ("một truyện dân gian" if kind == "folk"
                   else "cuộc đời có thật của một nhân vật lịch sử" if kind == "history"
                   else "một câu chuyện ma / bí ẩn rùng rợn" if is_ghost
                   else "một tác phẩm văn học")
    ex_obj = GHOST_EXAMPLE if is_ghost else EXAMPLE
    example = json.dumps(ex_obj, ensure_ascii=False, indent=1).replace('"<cùng cấu trúc beat như trên>"', "{ … }").replace('"<cùng cấu trúc beat như trên — chỉ một giọng speaker narrator và có sfx ma mị>"', "{ … }")
    sfx_beat_rule = (f'\n- "sfx" (tuỳ chọn, CHỈ dùng cho truyện ma): {", ".join(GHOST_SFX)} hoặc "none". '
                     f'Đặt ở khoảnh khắc rợn người / tiếng động thật trong cảnh; nổ đúng lúc "hit".' if is_ghost else "")
    return PROMPT.format(
        style_intro=(GHOST_STYLE_INTRO if is_ghost else DEFAULT_STYLE_INTRO).format(source_kind=source_kind),
        voice_rules=GHOST_VOICE_RULES if is_ghost else DEFAULT_VOICE_RULES,
        sfx_beat_rule=sfx_beat_rule,
        source_kind=source_kind,
        kind_rules=KIND_RULES[kind],
        **{k: ", ".join(v) for k, v in KIT_SHELF.items()},
        pov_rules=POV_RULES.format(pov=pov.strip()) if pov.strip() else "",
        craft_rules=CRAFT_RULES.format(
            hooks="; ".join(f'"{k}" = {v}' for k, v in CRAFT_MENU["hook"].items()),
            spines="; ".join(f'"{k}" = {v}' for k, v in CRAFT_MENU["spine"].items()),
            tones="; ".join(f'"{k}" = {v}' for k, v in CRAFT_MENU["tone"].items()),
            endings="; ".join(f'"{k}" = {v}' for k, v in CRAFT_MENU["ending"].items()),
            recent=("  Các video gần đây (mới nhất trước) — KHÔNG lặp lại hook, spine của video gần nhất, và không trùng cả tổ hợp với video nào:\n"
                    + "".join(f"   · {c.get('title', '')}: hook={c.get('hook')}, spine={c.get('spine')}, tone={c.get('tone')}, ending={c.get('ending')},"
                              f" motif=\"{c.get('motif', '')}\", câu mở=\"{c.get('opening', '')}\""
                              + (f", màu=\"{c['colors']}\" (art.colors của truyện mới phải KHÁC)" if c.get("colors") else "") + "\n"
                              for c in recent_crafts or [])
                    if recent_crafts else "")),
        thumb_rules=THUMB_RULES.format(
            kinds="; ".join(f'"{k}" = {v}' for k, v in THUMB_KINDS.items()),
            recent=(f"Các truyện gần đây đã dùng (mới nhất trước): {', '.join(recent_layouts)} — KHÔNG dùng lại kiểu của truyện gần nhất.\n  "
                    if recent_layouts else "")),
        min_words=min_words,
        max_words=max_words,
        length_rule=length_rule,
        moods=", ".join(MOODS),
        poses=", ".join(POSES),
        slots=", ".join(CAST_SLOTS),
        actions=", ".join(ACTIONS),
        emotions=", ".join(EMOTIONS),
        cameras=", ".join(CAMERAS),
        effects=", ".join(EFFECTS),
        staging=staging_rules().replace("{", "{{").replace("}", "}}").format(),
        short_min=int(short_min),
        short_max=int(short_max),
        short_beats=f"{max(9, int(short_min / 4.5))}–{max(14, int(short_max / 3.5))}",
        short_min_words=int(short_min / 60 * wpm),
        short_max_words=int(short_max / 60 * wpm),
        example=example,
        title=title.strip(),
        author_line=f"TÁC GIẢ: {author.strip()}" if author.strip() else "",
        notes=clean_notes(notes) or "(trống)",
    )


def extract_json(text: str) -> dict | None:
    candidates = re.findall(r"```(?:json)?\s*(\{.*\})\s*```", text, flags=re.S)
    first, last = text.find("{"), text.rfind("}")
    if first != -1 and last > first:
        candidates.append(text[first : last + 1])
    parse_error = None
    for c in candidates:
        no_trailing = re.sub(r",\s*([}\]])", r"\1", c)
        for variant in (c, no_trailing, no_trailing.replace("“", '"').replace("”", '"')):
            try:
                obj = json.loads(variant)
            except json.JSONDecodeError as e:
                parse_error = parse_error or e
                continue
            if isinstance(obj, dict) and "chapters" in obj:
                return obj
    if parse_error and re.search(r'"chapters"\s*:', text):
        raise StoryError(
            f'JSON có trường "chapters" nhưng sai cú pháp ở dòng {parse_error.lineno}, '
            f'cột {parse_error.colno}: {parse_error.msg}'
        ) from parse_error
    return None


def parse_answer(text: str) -> StoryScript:
    obj = extract_json(text)
    if obj is None:
        hint = " (câu trả lời có vẻ bị cắt giữa chừng — AI hết độ dài; thử Gemini 2.5 Pro trong AI Studio)" if text.count("{") > text.count("}") + 2 else ""
        raise StoryError('không tìm thấy khối JSON có trường "chapters" trong câu trả lời' + hint)
    return StoryScript.from_dict(obj)


def thin_chapters(script: StoryScript, cfg: dict) -> str:
    """The chapters furthest below an even share of the target length, thinnest first: 'Tên (n từ, cần ~m)'."""
    wpm = int(cfg["pacing"]["words_per_minute"])
    L = cfg["length"]
    goal = float(L.get("target_minutes", L["min_minutes"])) * wpm / max(1, len(script.chapters))
    sizes = sorted(((sum(spoken_len(b.line) for b in c.beats), c.title) for c in script.chapters))
    return "; ".join(f'"{t}" ({n} từ, cần ~{int(goal)})' for n, t in sizes if n < goal * 0.85) or "mọi chương đều cần thêm cảnh"


def check_length(script: StoryScript, cfg: dict) -> str | None:
    wpm = int(cfg["pacing"]["words_per_minute"])
    L = cfg["length"]
    est = script.word_count() / wpm
    min_m, max_m = float(L["min_minutes"]), float(L["max_minutes"])
    span = (f"{min_m:g}–{max_m:g} phút" if min_m > 0 and max_m > 0 else
            f"tối đa {max_m:g} phút" if max_m > 0 else
            f"ít nhất {min_m:g} phút" if min_m > 0 else
            "không giới hạn")
    if min_m > 0 and est < min_m * 0.95:
        thin = thin_chapters(script, cfg)
        return (f"kịch bản dài quá ngắn (~{est:.1f} phút, cần {span}, mục tiêu ~{L.get('target_minutes', L['min_minutes'])} phút). "
                f"Đừng thêm chương độn — đào sâu các chương mỏng nhất bằng CẢNH mới (chi tiết cụ thể, nội tâm, cảnh nhỏ giữa các sự kiện, "
                f"đoạn nói với người xem): {thin}")
    if max_m > 0 and est > max_m * 1.15:
        return f"kịch bản dài quá dài (~{est:.1f} phút, cần {span}) — rút gọn"
    if script.short:
        s = script.short_word_count() / wpm * 60
        if s > float(L["short_max_seconds"]) * 1.35:
            return f"phần short quá dài (~{s:.0f} giây, cần {L['short_min_seconds']}–{L['short_max_seconds']} giây) — rút gọn short"
    return None
