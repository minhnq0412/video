# Đạo cụ + diện mạo đồng nhất — báo cáo đêm 04→05/12/2026

Mục tiêu: thêm thật nhiều đạo cụ, cho rối tương tác đúng với chúng, và đưa toàn khung hình về **một ngôn ngữ vẽ**
(như ảnh mẫu: nền, rối, đạo cụ cùng nét mực, màu xỉn, có hạt grain). Không render lại video thật, không commit, không xoá dữ liệu.

## 1. Kho đạo cụ

- **Số lượng: 574 đạo cụ** = 47 món cũ + 527 món mới trong `studio/src/puppet/sets/` (đếm lại: `cd studio && node scripts/sync-props.mjs`).
  - `home.tsx`: nội thất (ghế bành, ghế xích đu, ghế nhựa đỏ, đôn gỗ, tủ áo, giá sách, đồng hồ quả lắc, lò sưởi, giường tầng, bồn tắm,
    bàn học, bảng đen, bục giảng, đàn piano, bình phong, giường có màn, giường bệnh, xe lăn, quầy bếp, mâm thấp, bàn trà, máy may,
    bàn thờ gia tiên, quạt cây, bể cá, két sắt, tủ kính, máy bán hàng, ATM…; tranh treo tường, đồng hồ treo, lịch, câu đối…).
  - `viet.tsx`: võng, chõng tre, phản, chiếu, chum, cối giã, bếp kiềng, bếp lò, bao tải, thùng gỗ, nơm/lồng tre úp người, lồng gà,
    thúng chai, đò, bè tre, hàng rào tre, nhà tranh, cổng làng, cổng tre, xe bánh mì, gánh phở, quán trà đá, quang gánh, nia,
    đèn lồng, lư hương, miếu, bia đá, trống đồng, trống chùa, chuông chùa, ruộng lúa, ao vịt, nhà gỗ, nhà ống.
  - `nature.tsx`: cây cọ (lá to rủ như ảnh mẫu), dừa, chuối, bụi tre, thông, liễu, cây đa, cây to, cam, xoài, táo, đào, mai, anh đào,
    cây chết, xương rồng, gốc cây, khúc gỗ, luống hoa, hướng dương, cỏ cao, lau sậy, ao sen, tảng đá, đống đá, vách đá, cửa hang,
    thác nước, suối, đồi, bụi cây, bụi hoa, nấm, luống rau, giàn bầu bí, ruộng ngô, mía, người tuyết, ụ mối, cây có tổ chim.
  - `town.tsx`: nhà trắng Địa Trung Hải, nhà đá châu Âu, nhà khung gỗ, nhà Ả Rập, nhà gạch, chung cư, nhà chọc trời, mặt tiền cửa hàng,
    đài phun nước, ghế công viên, trạm xe buýt, đèn giao thông, hòm thư, trụ cứu hoả, thùng rác, bốt điện thoại, sạp báo, bàn cà phê,
    ô chợ, ô bãi biển, đèn phố cổ, cổng vòm, tường thành, cầu gỗ, cầu đá, cầu tàu, hải đăng, cối xay gió, tháp đồng hồ, nhà thờ,
    sạp chợ Ả Rập, đống thảm, đèn đồng, rổ gia vị, biển phòng khám, cổng trường, cột cờ, tượng đồng.
  - `palace.tsx`: cột son, cột rồng, cờ phướn, cờ trận, ngai vàng, bệ rồng, đỉnh đồng, tam quan, chùa tháp, tượng Phật, đèn sen,
    đèn đá Nhật, cổng torii, tháp lâu đài, cầu treo lâu đài, áo giáp, giá binh khí, đống châu báu, gương thần, vạc phù thuỷ, quả cầu
    pha lê, cổng phép thuật, trứng rồng, nhà nấm, nhà bánh kẹo, giếng ước, tượng rồng, sư tử đá, cồng, quan tài, bia mộ thập giá,
    kim tự tháp, nhân sư, cột đá Ai Cập, cột La Mã đổ, tường đổ nát.
  - `rides.tsx`: xích lô, xe bò/trâu, xe ngựa, chiến xa, kiệu, xe buýt, toa tàu, đầu máy hơi nước, xe tải, taxi, xe jeep, xe tay ga,
    máy cày, xe cút kít, xe kéo tay, thuyền chèo, xuồng, thuyền rồng, thuyền buồm, khinh khí cầu, máy bay nhỏ, tên lửa, xe ôm, xe trượt tuyết.
  - `work.tsx`: đe, lò rèn, bàn thợ mộc, bàn xoay gốm, lò nung, xa quay sợi, cối xay, bù nhìn, đống củi, thớt chặt củi, giàn phơi lưới,
    giàn phơi cá, đống muối, xe chở gạo, tổ ong, gà mổ thóc, chuồng chó, nhà kho đỏ, chuồng ngựa, rơm kiện, máng nước, bàn thí nghiệm,
    kính thiên văn, bàn mổ, bàn bác sĩ, tủ thuốc, bình phong bệnh viện, ghế tạ, bao cát, khung thành, rổ bóng rổ, bàn bóng bàn,
    xích đu, cầu trượt, bập bênh, hố cát, giá vẽ, micro, bộ trống, đại dương cầm, bộ ấm trà, loa phường.
  - `places.tsx`: lều mái vòm, túi ngủ, ghế xếp, khăn picnic, bếp nướng, chòi cứu hộ, lâu đài cát, ghế nằm, ván lướt sóng, song sắt nhà tù,
    giường tù, bao cát, tháp canh, đại bác, hàng rào thép gai, bàn văn phòng, bàn họp, tủ khoá, dãy bàn học, cặp sách, kệ thấp;
    Nhật: vách shoji, kotatsu, đệm zabuton, nhà kiểu Nhật, cầu đỏ, hồ cá koi, ống tre; Hàn: cổng hanok, chum onggi, phản pyeongsang;
    thần thoại: đền Hy Lạp, mây Olympus, thuyền Viking, bia đá rune.
  - `more.tsx`: nhà sàn, đình làng, cầu khỉ, guồng nước, cột điện, xe nước mía, xe kem, cây quất, bàn cờ tướng, dây phơi, giếng bơm,
    thuyền đánh cá, cổng cưới, cây thông Noel, quà, bàn sinh nhật, thuỷ đình múa rối nước, sân khấu, giá nhạc, đàn hạc, bàn thư pháp,
    giường vua, quan tài kính, cây đậu thần, tháp Rapunzel, nhà trên cây, nhà gỗ, lều tuyết, lều da đỏ, lều Mông Cổ, chiến luỹ Paris,
    xe cứu thương, xe cảnh sát, xe cứu hoả, trực thăng, tàu hàng, xe tăng, máy nhà xưởng, tủ máy chủ, rô-bốt, đĩa bay, nhà bè,
    ruộng bậc thang, hoa đăng, đèn Trung thu, dây pháo, mâm ngũ quả, chong chóng, nồi phở vỉa hè, lều thầy bói.
  - `extra.tsx`: bục thẩm phán, bục nhân chứng, ghế nhà thờ, bàn thờ nhà thờ, bàn đọc thư viện, bệ trưng bày, dây chắn nhung,
    sạp cá, sạp hoa, ghế cắt tóc vỉa hè, chỗ sửa xe, ma-nơ-canh, hộp đánh giày, chuồng lợn, chuồng trâu, chuồng vịt, tàu đắm, mỏ neo,
    phao cứu sinh, lồng bẫy cua, giếng ốc đảo, yên lạc đà, dây leo rừng rậm, hoa khổng lồ, kẹo gậy, bậc đá, đá kê suối, cầu treo,
    tranh triển lãm, tủ cúp.
  - `extra2.tsx`: bếp củi, chạn bát, rương, mành tre, cửa sắt kéo, bàn thờ thần tài, cửa sổ rèm, quạt trần, bản đồ treo tường,
    cáng, hộp xem phim X-quang, sofa phòng chờ; bãi xe máy, lò ngô nướng, bánh xèo, chồng ghế nhựa, cọc giao thông, rào chắn,
    biển quảng cáo, nắp cống, vũng nước; chòi canh, sân phơi lúa, cây gạo, cây cau, cây me, súng nước, bờ đê; cờ cầu nguyện, tháp Phật,
    vòm đá; xe bí ngô, thảm bay, nhà phù thuỷ, cửa thần tiên, tổ rồng, đèn chùm; san hô, rong biển, trai ngọc, tàu ngầm, đá nàng tiên cá;
    cầu vồng, đá mặt trăng, trăng lớn, mặt trời.
  - `extra3.tsx`: tủ đầu giường, nệm sàn, ghế ăn trẻ em, quây cũi, góc nồi cơm, bếp ga, giá bát, hũ dưa, vòi sen, kệ tạp hoá, tủ mát,
    quầy kẹo có cân, quầy thuốc; hòn non bộ, cổng hoa giấy, chòi nghỉ, đó lờ, gàu sòng, cày, bồ thóc, cây bồ đề, bồ đoàn;
    yatai, rèm noren, suối nước nóng, pojangmacha, diner, jukebox, xích đu hiên nhà, hàng rào trắng, xe cắm trại, hố lửa;
    sàn đấm bốc, dốc trượt ván, bàn cờ vây, bàn bi-a, bảng phi tiêu.
  - `extra4.tsx` (sáng 05/12): luống chè, gùi hái chè, ngô treo hiên, khung dệt thổ cẩm, tường đá xếp, xe rơm, khay mạ, chuồng gà;
    tủ cặp sách, bục giảng thấp, màn chiếu, bàn hai màn hình, quầy cà phê, ghế quầy bar; mâm cỗ dài, cổng bóng bay, đầu lân,
    pháo hoa, bục trao giải; ao cá bống (Tấm Cám), quả bầu khổng lồ, cây khế, bàn thờ nỏ thần, ngựa sắt Thánh Gióng, tre ngà,
    đá Sơn Tinh, sóng lũ Thủy Tinh; xe vé số, người bán bóng bay, ghế đánh giày, sạp chợ đêm.
- **Xem tất cả bằng mắt:** `docs/props-catalog/page-01.png … page-19.png` (30 món/trang, bóng rối xám đặt cạnh để so tỉ lệ,
  kèm tên và vai trò). Làm lại sau khi thêm món: `cd studio && npx remotion render src/index.ts PropCatalog /tmp/c.mp4` rồi tách
  từng khung (composition `PropCatalog`, mỗi khung một trang).
- Mỗi món khai báo ở **một chỗ**: mô tả (`d`), vai trò (`r`), hình học (`g`), hình phía sau (`b`) và phía trước (`f`).
  `node scripts/sync-props.mjs` ghi mô tả + vai trò vào `vocab.json`, đồng thời kiểm tra món nào thiếu hình học hoặc hình vẽ.
- **Tỉ lệ:** đo trên hình thì một con rối đứng cao khoảng **530 đơn vị đạo cụ** (≈ 1,7 m → 1 m ≈ 310 đơn vị). Các món vẽ hơi to
  được thu nhỏ trong `sets/index.tsx` (bảng SCALE), không cần vẽ lại.

## 2. Vai trò thay cho các list viết cứng

`vocab.json` có thêm `prop_roles` (và `prop_role_doc` giải thích từng vai trò). Stage.ts và `bookvid/stories/cli.py`
(BLOCKING, BG_FURNITURE, TABLES, SEATS) đều đọc từ đó. Hành vi 47 món cũ giữ nguyên (bảng OLD_ROLES), trừ các lỗi đã sửa ở mục 3.

| vai trò | nghĩa |
|---|---|
| seat | "on" nó mà đang đứng = ngồi lên |
| seat_front | ngồi từ phía trước (chân buông) dù ghế cao |
| table | ngồi sau bàn (ghế khuất, fold 0.2), mặt bàn vẽ đè lên |
| lowtable | ngồi xếp bằng dưới đất sau bàn thấp (mâm cơm, bàn trà, kotatsu) |
| counter | đứng sau quầy |
| inside | ngồi/nằm/đi **trong** nó (thuyền, bồn tắm, xe ngựa, xe buýt, quan tài): phần trước che chân |
| beside | dùng từ bên cạnh (lửa trại, bếp, nôi, TV, bàn thờ): đứng/ngồi/quỳ cạnh và quay mặt vào |
| pillow_left | nằm lên thì đầu bên trái |
| ride, chair, table_set, blocking, bg_furniture | như cũ (cli.py) |

Hình học mới: `spot` = vị trí dùng lệch tâm (bậc trên cùng của cầu thang, ghế đàn piano, ghế xích đu).

Prompt staging (`bookvid/stories/prompt.py`) có thêm một đoạn ngắn để AI biết "on" làm gì với từng loại đạo cụ
(ngồi lên / ngồi sau bàn / ngồi trong thuyền / ngồi cạnh lửa / đứng trên / nấp sau / leo).

## 3. Tương tác đã tinh chỉnh (Stage.ts)

- Ghế rất thấp (chiếu, thảm, đệm): ngồi xếp bằng trên nó. Ghế nhựa, đôn: co gối (fold 0.5), không trông như đang đứng.
- `inside`: ngồi trong thuyền / bồn / xe, phần trước che chân; nằm trong bồn tắm hay quan tài thì chỉ thò đầu.
- `beside`: không còn ngồi đè lên lửa trại hay che TV.
- Cầu thang: đứng ở bậc trên cùng, không lơ lửng.
- Đi xe (`riding` trên xe đạp, xe máy…): gập chân, **không ép dẹt người** nữa.
- Ô tô: thêm gầm xe tối màu để người nấp phía sau không lộ chân.
- Ngồi sau bàn cao (bục thẩm phán): người được nâng lên theo độ cao bàn. Máy tính: người ngồi lệch sang trái, không che màn hình.
- Lưới kiểm tra 47 món cũ chạy lại sau khi sửa: hành vi giữ nguyên, trừ các lỗi đã sửa nêu trên.

## 4. Diện mạo đồng nhất (như ảnh mẫu)

1. **Đi mực nền AI** — `bookvid/stories/inkbg.py`, bật bằng `[render] ink_bg = true` (stories.toml, reads.toml):
   (các track thị trường cũng có `ink_bg = true`, `bg_mode = "ai"`). Nét nâu mảnh của ảnh AI → mực gần đen dày như nét rối, kẻ thêm viền ranh giới mảng màu, làm phẳng bề mặt, giảm bão hoà nhẹ.
   Lưu cache `bg/<tên>.ink.png` cạnh ảnh gốc, ảnh gốc giữ nguyên. Khoảng 3 giây mỗi nền.
2. **Prompt nền** (stories.toml, reads.toml, markets/{us,jp,kr}/stories.toml, art.py framing_hint): "bold near-black ink outlines of one even weight", nhìn gần
   chính diện. ⚠️ Prompt đổi thì khoá cache đổi: truyện cũ mà chạy lại bước vẽ nền sẽ sinh nền mới.
3. **Lớp hoàn thiện chung** (StoryVideo.tsx + Mood.tsx `FinishOverlay`): giấy + hạt grain mịn, một bộ lọc màu chung cho cả khung
   (`GRADE`), đạo cụ có nét hơi run tay (displacement cố định theo từng món, không rung).
   Bỏ bóng viền mờ quanh đạo cụ, giảm bóng viền của rối (chính bóng viền làm hình trông như dán đè); vệt bóng dưới chân giữ nguyên.
4. **Nền vector** — `[image] bg_mode = "vector"` (mặc định vẫn `"ai"`): `bookvid/stories/vectorbg.py` đọc mô tả địa điểm →
   BgSet (trong nhà/ngoài trời, màu đất/trời, dải xa: bụi cây, đồi, cồn cát, biển, phố, rừng, núi; ngày/đêm; các món đặt trong cảnh),
   `studio/src/story/VectorBg.tsx` vẽ từ kho đạo cụ. Địa điểm trong script có thể tự ghi `"set": {...}` để ghi đè.
   Phòng người dẫn chuyện vẫn dùng ảnh. Ở chế độ này chỉ sinh ảnh AI cho phòng người dẫn chuyện và **một** địa điểm làm thumbnail
   (`cli.bg_beats`), nên nhanh hơn nhiều.
   - Món chính (cây đa, cây cọ…) được đặt to, gần, lệch tâm ngay sau nhân vật như ảnh mẫu; các món khác xếp theo bề rộng
     (`prop_size` trong vocab) để không đè nhau.
   - Mặt đất theo loại: cỏ / đất / cát / đá lát / tuyết; dải xa: bụi cây, đồi, cồn cát, biển-sông, phố cổ, thành phố, rừng, núi.
   - Trong nhà: tường trơn / ván / gạch / đá / giấy / vách hang (có thạch nhũ); đồ trang trí theo thời đại (cung đình, hiện đại, nhà cổ).
   - Bối cảnh đặc biệt có bảng màu riêng: dưới đáy biển / thuỷ cung, mặt trăng / vũ trụ.
   - Tán lá có nét gạch lá như ảnh mẫu; cỏ mặt đất dày hơn, mỗi búi số nét khác nhau.
   - Đã thử trên chính các beat của **Thạch Sanh** (dàn rối, đạo cụ, tư thế thật; chỉ nền đổi sang vector): ảnh `renders/ts-big.png`.

**Bật thử cho một truyện:** trong `stories/<slug>/story.toml` thêm
```toml
[image]
bg_mode = "vector"
```
rồi chạy lại như thường. Muốn thay cả mặc định thì sửa `bg_mode` trong `stories.toml` / `reads.toml`.
Ở chế độ `"ai"` (mặc định), nền vẫn được đi mực (`[render] ink_bg`), grain và chỉnh màu chung vẫn áp dụng.

Ảnh kiểm tra nằm trong scratchpad của phiên (`renders/*.png`), gồm lưới các món mới, nền đi mực và nền vector.

## 5. Còn tồn tại / việc tiếp theo

- Đi mực nền: vết loang/bóng mờ trên mặt phẳng đôi khi bị kẻ viền lăn tăn (cồn cát, tấm gỗ). Có thể chỉnh `border_diff`.
- Nền vector: trong nhà còn trống; bố cục ngoài trời đặt theo khe cố định, chưa xét độ rộng từng món (đôi khi chồng nhau).
- Vector mode: trang sổ tay (page) ghim "ảnh cảnh vừa rồi": với nền vector, ảnh ghim là nền AI của địa điểm thumbnail.
- Một số món vẽ còn đơn giản (trống đồng, tượng rồng, nhân sư); nên vẽ lại kỹ hơn ở lượt sau.
- Prompt staging hiện chỉ liệt kê tên đạo cụ (~370 tên); có thể nhóm theo loại cho AI dễ chọn.

## 6. Lượt sáng 05/12 (từ 05:07)

- Vẽ lại kỹ: **trống đồng** (mặt trống có ngôi sao, vành hoa văn, quai), **tượng rồng** (thân uốn khúc, vây lưng, râu, sừng),
  **nhân sư** (khăn nemes sọc xanh, chân trước). Bù nhìn giữ nguyên vì trông đã ổn trên lưới.
- Nền vector: thêm dải xa **ruộng bậc thang**, **đồi chè** (có vạch luống), **lũy tre làng** (một dải ngọn tre răng cưa
  liền với đường chân trời); trời **mây xám, dày** khi mô tả có mưa / âm u / bão; trong nhà có **cửa ra vào ở tường sau**
  (khoảng một nửa số phòng ở, phòng ngủ, quán, tiệm).
- Thêm đợt `extra4` (31 món, xem trên) kèm từ khoá dựng nền: đồi chè, chợ đêm, Tấm Cám, Thánh Gióng, Sơn Tinh – Thủy Tinh, cây khế,
  lễ hội, pháo hoa giao thừa.
- Kiểm tra: lưới render đợt mới + 4 cảnh nền vector mới đã xem và sửa (lũy tre ban đầu lơ lửng, hở trời bên dưới → đã sửa).
  `tsc` sạch, `python -m bookvid story --help` chạy được. Bảng tra cứu làm lại: 19 trang.

## 6b. Nâng độ chín (sáng 05/12, theo yêu cầu "làm hết")

- **Bóng khối cho mọi đạo cụ** (`InkFilter` trong `sets/kit.tsx`): tính từ hình bóng của món nên áp được cho cả 564 món mà không
  phải vẽ lại. Phía xa ánh sáng có một vệt tối mềm bên trong viền, cùng nét run tay. Dùng cho đạo cụ trên sân khấu và trong nền vector.
- **Bóng tiếp đất:** vệt tối dưới chân mỗi món đứng trên nền; đồ treo tường, cửa sổ, ao, ruộng thì không có (`grounded()` trong Props.tsx).
- **Tán lá có mép lá** (`Scallop`): mọi tán cây, bụi dựng từ `Blobs` giờ có viền gợn, không còn là hình tròn trơn.
- **Đất có vệt loang**, trong nhà có vết ố tường, góc phòng tối, bóng chân tường, mảng sàn sáng tối khác nhau.
- **Lớp tiền cảnh** (`VectorFg`): bụi cây hoặc tàu lá ở góc dưới khung, vẽ ĐÈ lên rối như ảnh mẫu, chỉ ở 1–2 góc ngoài
  vùng đứng của nhân vật nên không che mặt. Chỉ có ở cảnh ngoài trời của nền vector; tắt bằng `"fg": false` trong set.
- Render bản dài: đã thử rồi **dừng theo yêu cầu**, chưa có file `long-vector.mp4`.

## 6c. Làm đẹp cây – nhà – cỏ (theo nhận xét "nhìn rất giả")

Render bản dài đã **dừng** theo yêu cầu (không để lại file dở); chỉ kiểm tra bằng ảnh tĩnh.
- **Tán lá** (`Foliage` trong `sets/kit.tsx`): mọi cụm tán (`Blobs` màu xanh, cây `tree`, `bush` cũ) giờ là MỘT khối viền lá gợn,
  có mảng tối dưới-phải, mặt sáng trên-trái, đốm sáng và nét gân lá, không còn là các hình tròn chồng nhau.
- **Thân cây**: chân rễ loe, nửa phải tối, vân vỏ. **Cây thông**: nửa tối, vệt sáng.
- **Nhà gỗ** vẽ lại: móng đá, ván tường đậm nhạt khác nhau, cửa hai cánh có ô và bậc thềm, cửa sổ chấn song có cánh và bậu,
  bóng dưới mái hiên, mái ngói hai tông có hàng ngói, đầu đao, đèn lồng. **Nhà tranh**: vách nứa, mảng vá đất, mái rơm nhiều lớp.
- **Đống rơm**: cột giữa, các lớp rơm, mặt tối, rơm vương dưới chân.
- **Cỏ**: búi lá cỏ có hình (thon, cong, đậm nhạt), mọc thành cụm, to dần về phía trước; viền cỏ dọc chân trời;
  đất đậm dần về phía người xem; trời chuyển màu nhẹ.
- **Dải cây xa** (bụi / rừng) vẽ bằng cùng kiểu tán lá; **tiền cảnh** dùng tán lá thật, màu xanh cố định.
- **Đêm**: trăng và sao. Sửa lỗi "under the moon" bị hiểu thành cảnh mặt trăng (mọc tên lửa).
- **Trong nhà**: vết ố tường vẽ trước cửa (cửa không còn bị mờ); cung điện / đền không đặt cửa ở giữa tường.

## 6d. Trong nhà + các món ngoài trời cũ

- **Trong nhà** (`VectorBg.tsx` Indoor, `style` do `vectorbg.py` chọn theo mô tả):
  - nhà cổ: khung gỗ (cột hai bên, xà trần có đầu kèo, thanh chống), chân tường tối, sàn ván từng tấm đậm nhạt có mắt gỗ,
    thảm giữa phòng (màu ngẫu nhiên theo truyện);
  - cung điện / đền: cột và xà sơn son, diềm vàng, thảm đỏ viền vàng chạy từ cửa vào;
  - hiện đại (bệnh viện, văn phòng, lớp học…): ốp tường có ô, phào trần, sàn gạch;
  - chung: tường tối dần lên trần, góc phòng tối, bóng chân tường, vệt nắng xiên (ngày) hoặc quầng đèn ấm (đêm), cửa có ô.
- **Vẽ lại có khối:** tảng đá, lều, quầy chợ (mái sọc có diềm, hàng treo, bóng dưới mái), giếng, hàng rào gỗ, ô bãi biển.
- Sự cố trong lúc sửa: một lệnh thay thế đã xoá nhầm phần vẽ "front" của 5 món cũ trong `Props.tsx`; đã khôi phục nguyên văn
  và kiểm tra đủ 47 món cũ có phần vẽ, 7 món có phần "front" như trước.

## 6e. Dùng chung cho mọi truyện, không trùng lặp

**Độ phủ:** đã chạy bộ dựng nền qua cả 66 địa điểm của 8 truyện hiện có (stories, reads, markets). Mọi địa điểm đều ra đúng loại
cảnh (trong nhà / ngoài trời / bầu trời / biển khơi), đúng văn hoá và thời đại. Các lỗi tìm thấy và đã sửa:
- mô tả có câu phủ định ("NO ground, NO walls") bị đọc như từ khoá → bỏ cụm phủ định trước khi so khớp;
- trong nhà hay ngoài trời: danh từ đứng trước quyết định ("tiệm pha lê ở đầu phố" = trong tiệm; "giếng trong sân thành" = ngoài trời);
- văn hoá và thời đại (`_localise`): truyện Hy Lạp, châu Âu, Trung Đông không còn bàn thờ gia tiên, đèn sen, nhà ống; truyện cổ không có
  cột điện, đèn đường, nhà ống. Văn hoá đọc theo **cả truyện** (tên + mọi địa điểm), nên một hòn đảo trong truyện Hy Lạp vẫn ra cảnh Hy Lạp;
- cảnh mới: **bầu trời trên mây** (biển mây, biển xa bên dưới) và **giữa biển khơi** (mặt nước có sóng chuyển động);
- từ khoá mới: dinh thự, phòng trà, sân nhà tù, trạm xá, phòng xử án, cống ngầm, cầu, tường thành, phế tích.

**Không trùng lặp:**
- Hạt ngẫu nhiên = `<truyện>:<địa điểm>`, nên hai truyện cùng có "làng" vẫn ra hai cảnh khác nhau.
- Biến thể (`VARIANTS`): cây, bụi, nhà, đồ trang trí đổi sang món cùng vai trò (cây to ↔ me, bồ đề, xoài, gạo…), trừ khi mô tả gọi đích danh
  ("cây đa" thì giữ cây đa). Màu trời, đất, tường, sàn, thảm lệch nhẹ theo từng truyện; đôi khi món phụ thành món chính.
- Kho chung `<bộ truyện>/_bgsets.json`: lưu mọi cảnh đã dựng và 60 "dấu vân tay" gần nhất (loại cảnh + dải xa + danh sách món).
  Địa điểm mới mà trùng một trong 30 cảnh gần nhất thì tự thử hạt khác (tối đa 8 lần).

**Lấy lại và dùng được:**
- `<truyện>/work/bgsets.json` giữ cảnh của từng địa điểm: chạy lại hay render lại sau này vẫn ra đúng cảnh cũ. Muốn dựng lại thì xoá
  mục đó, hoặc sửa mô tả địa điểm.
- Mượn cảnh của truyện khác: trong script, đặt `"set": "<truyện>:<địa điểm>"` cho địa điểm, ví dụ `"set": "thach-sanh:banyan-tree"`.
  Cảnh mượn luôn được **biến tấu** (`vary`): lật bố cục, xê dịch món, đổi ít nhất một món sang biến thể, đổi dải xa, lệch màu.
  Cùng một kiểu nơi chốn nhưng không bao giờ là cùng một bức tranh.
- Vẫn có thể tự ghi cả cảnh trong script: `"set": {"mode": "out", "pieces": [{"kind": "banyan-tree", "x": 0.3, "d": 0.4}], ...}`.

Kiểm tra trên bản sao Thạch Sanh và Cây khế trong scratchpad: chạy lại ra y hệt; hai truyện có 0 cảnh trùng nhau; cảnh mượn khác bản gốc.
Chưa có file `bgsets.json` nào trong thư mục truyện thật: các file này sinh ra khi bạn chạy một truyện với `bg_mode = "vector"`.

## 6f. Cho mọi truyện sau này + thử thật với "Không gia đình"

**Truyện mới bối cảnh lạ vẫn ra cảnh hợp lý**, ba lớp:
1. Bảng từ khoá (`OUT_PIECES` / `IN_PIECES`), nay rộng hơn nhiều.
2. **So khớp theo nghĩa** (`_semantic`): khi từ khoá không đủ món, mô tả địa điểm được so với mô tả tiếng Anh của cả kho (từ hiếm nặng ký
   hơn). Món mới thêm vào kho tự được dùng, không phải viết thêm quy tắc. Trong nhà không lấy cây, xe, nhà (nhờ `prop_group` trong vocab).
3. **Văn hoá + thời kỳ** (`_localise`): phương Tây, Trung Đông, cổ xưa, và mới thêm **thế kỷ 17–19** (`HISTORIC`: không quầy bếp hiện đại,
   cột điện, ô tô… trong truyện năm 1870).
Ngoài ra script vẫn có thể tự ghi `set` cho địa điểm (dict, hoặc `"<truyện>:<địa điểm>"` để mượn).

**`make --which short|long`** (stories và reads): chỉ dựng một bản để thử nhanh; mặc định vẫn làm cả hai.

**Thử thật:** tạo truyện mới `stories/khong-gia-dinh` (Không gia đình, Héc To Ma Lô), `story.toml` có `[image] bg_mode = "vector"`.
Kịch bản do tôi viết theo đúng `prompt.txt` (script dựng ở scratchpad `build_kgd.py` → `answer.txt` → `story import`):
12 chương, 155 câu, 3.715 từ (~18 phút) + short 9 câu; công thức kể famous-line / refrain "Tiến lên!" / warm / callback.
Vẽ thêm 10 món cho truyện (`sets/extra5.tsx`): lều xiếc, xe gánh hát, cửa hầm mỏ, cột chống hầm, xe goòng, sà lan, cây dương,
cột mốc, cửa sổ xà lim, đàn hạc rong. 10 cảnh nền đều khớp bối cảnh Pháp / Anh thế kỷ 19 (kiểm tra bằng bảng in ra trước khi make).

## 6g. Người kể và phòng người kể mới

- **Người kể** (`studio/src/puppet/Presenter.tsx`, KitFigure chuyển mọi `spec.host` sang đây): mặt bo tròn cân đối, đầu to, tóc mái chải lệch,
  kính (tròn/vuông theo tủ đồ), lông mày dày đổi theo cảm xúc, miệng mở có lưỡi khi nói, vest mở và áo thun (màu theo tủ đồ mỗi video).
  **Tư thế giữ yên**: giơ ngón tay, xoè tay giảng giải, chống hông, khoanh tay, tay đỡ cằm, nhún vai, mời, vẫy, đếm, buồn…
  Mỗi câu vào thế trong khoảng 0,25 giây rồi đứng yên; chỉ miệng nói và mắt chớp. Bỏ hẳn các động tác lặp và nhún nhảy của Host cũ.
  Câu nói thường (talking / standing) xoay vòng giữa vài tư thế theo câu, nên các câu khác nhau mà không lắc lư.
- **Phòng người kể**: trang người kể mặc định là kiểu **"shelf"** (cả bức tường giá sách màu dịu, người kể từ thắt lưng trở lên, ở giữa);
  các kiểu cũ (bàn, bảng…) thỉnh thoảng mới xuất hiện. Ở chế độ vector, phòng người kể cũng vẽ bằng vector, **không còn ảnh AI**:
  chỉ còn một ảnh AI cho cảnh làm thumbnail.

## 6h. Sau khi xem "Không gia đình"

- Trang người kể chỉ còn **phòng giá sách** hoặc **màn hình TV**; bỏ các kiểu bảng ghim ảnh, giấy, bục… Màn hình TV chiếu đúng **cảnh vector**
  vừa xem (`photoSet`), không còn ảnh AI lệch tông.
- **Chó, mèo, cáo** vẽ riêng kiểu bốn chân nhìn nghiêng (thân tròn, mõm, tai cụp / nhọn, vòng cổ, đuôi vẫy), không còn đứng thẳng như người.
  **Khỉ**: tai to hai bên, mặt hình tim.
- **Nhà đá, nhà khung gỗ, nhà gạch, nhà trắng** vẽ lại bằng bộ "house kit" (`sets/town.tsx`: Window, Door, PitchRoof, WallFinish).
- Hầm mỏ / hang / cống: không khung xà, không thảm. Kịch bản: bếp nhà Rê Mi dùng lò sưởi thay bếp kiềng.

## 7. Việc cho lượt sau

1. Thêm đạo cụ theo đợt mới (`sets/extra5.tsx`…), mỗi đợt: sync → tsc → render lưới → xem → sửa.
2. Các món còn đơn giản: bù nhìn, cối xay gió, tàu hàng; quả bầu khổng lồ, đầu lân (nét còn thô).
3. Nền vector: cảnh đêm có trăng/sao, cảnh trong nhà có cửa sổ nhìn ra ngoài theo mô tả.
4. Làm lại bảng tra cứu `docs/props-catalog/` sau mỗi đợt.

## (cũ) Việc cho lượt làm tiếp (05:07)

1. Thêm đạo cụ theo đợt mới (`sets/extra4.tsx`…), mỗi đợt: sync → tsc → render lưới → xem → sửa.
2. Vẽ lại kỹ hơn các món còn sơ sài: trống đồng, tượng rồng, nhân sư, bù nhìn (cây chuối, bụi tre, lá dừa đã vẽ lại lúc 03:25).
3. Nền vector: thêm vài kiểu dải xa (ruộng bậc thang, đồi chè, rặng tre), mây theo thời tiết; trong nhà thêm cửa ra vào ở tường sau.
4. Làm lại bảng tra cứu `docs/props-catalog/` sau mỗi đợt.
