# Song Nguyệt: ghi chú để làm tiếp ở máy khác (24/12/2026)

## Đang ở đâu
- Bản người chơi đang cài: 0.2.0 beta (`song_nguyet.zip`). Mã trong `mods/song_nguyet/` mới hơn, **chưa phát hành**, `mod.yaml` chưa nâng số bản.
- Xong sự kiện **1.1 Ba bước**: hai thẻ tranh, ba câu trả lời, giọng tiếng Trung.
- Kiếp mới có cốt truyện; kiếp bắt đầu từ bản 0.2.0 giữ hai nhân vật cũ.

## Đã chốt
- Lời kể 1–2 câu chỉ nằm trong thẻ tranh; khung đối thoại chỉ có lời nói. Hai nhân vật đứng yên. Không có vòng trang trí sau lưng.
- Câu suy nghĩ: đặt trong ngoặc, chữ nghiêng (`tham: 1`), **không có giọng**.
- Không đổi luật, không khóa Tỉ thí, không gắn cờ vào kiếp. Giọng tiếng Trung.
- Khoảng nghỉ (`nghi`): LL1 sau 1.1 một tháng, TD2 sau LL2 hai tháng, MO1 sau TD2 sáu tháng (người dùng chốt 25/12/2026), TD4 sau MO1 một tháng. Cộng lại 10 tháng: ngày giỗ phải rơi vào năm đầu, dài hơn thì một lần giỗ đã trôi qua mà không ai nhắc. Chương 2 nối ngay sau TD4 ("Ngày mai là giỗ"); chương 3 cũng nối ngay; các chương sau nữa cách nhau 1 năm; cảnh nối ngay thì không nghỉ. Cửa sổ `choi_thu_moi.bat` bỏ chờ; `CHO=1` thì chờ như thật.
- Chỉ nhân vật chính có giọng. Giọng cần nhấn nhá: ghi lời dặn cách đọc vào `cach` cạnh `thieu`. Giọng Khuynh Thành: Julytus chốt 25/12/2026 kiểu trầm khàn, lười biếng (`kt_goc.wav`); ba câu 2.2 cắt thẳng từ tệp gốc này. Các câu sau tên `kt_...` tự nhân theo nó.
- Tranh QCBH có sẵn mà hợp thì dùng thẳng.
- **Bỏ TD1 Vỏ kiếm.** TD5 và 5.2 còn nhắc buổi tập kiếm, phải sửa; tính lại điểm thân.
- Tranh do Julytus tạo từ prompt; prompt phải kỹ ngay lần đầu, mẫu ở `tranh_dan_truyen.md`.

## Đang chờ
| Cảnh | Tranh | Lời |
|---|---|---|
| LL1, LL2 Lịch luyện (giữa 1.1 và TD2) | Dùng thẳng `xiangzhidianhuo` của QCBH, `tranh/ll.png`, Julytus chọn 25/12/2026 | Đã nối vào `truyen.js`, **lời chờ Julytus chơi thử rồi duyệt**. LL1 hẹn trong tông; LL2 mở ở vùng hoang gần tông nhất (đã mở mây), trước khi lại gần cô thì hỏi được đồng môn (`dm`, không có giọng: chỉ nhân vật chính có giọng), lại gần rồi thì thôi; **không tự đưa người chơi đi** (Julytus chốt 25/12/2026): bản đồ hiện dấu mặt Tuyết Dao kèm "!" ở nơi có chuyện (`dau.js`, dùng cho mọi sự kiện), người chơi tự tới. Giọng đủ 5 câu, tạo bằng `giong_mau/giong_web.py` (trang VoxCPM, xếp hàng chừng 3 phút mỗi câu), kiểm lời bằng `giong_mau/chep_loi.py`. Thử: `KB=ll bash cong_cu_song_nguyet/thu54.sh ll` |
| TD2 Bát canh | Xong, `tranh/td2.png` (tranh cũ: `td2_cu.png`) | Đã duyệt, đã nối vào `truyen.js`, mở bằng dòng "có chuyện" ở cột Trước mắt hoặc Trò chuyện, sau LL2. Giọng: đã có 2 câu, câu vị gừng là suy nghĩ nên không cần, `td_2b` tạo bằng trang VoxCPM. Chơi thử: `choi_thu_moi.bat`. Thử: `KB=td2 bash cong_cu_song_nguyet/thu54.sh td2` |
| TD3 Găng tay | Bỏ | **Bỏ hẳn** (Julytus chốt 25/12/2026). Các cảnh sau còn nhắc đôi găng (TD5, TD6, kết) phải sửa khi viết tới |
| TD4 Trước ngày giỗ | Dùng thẳng `shuangshengbingdi13` của QCBH, `tranh/td4.png` | Đã duyệt, đã nối vào `truyen.js`, sau MO1 một tháng. Thử: `KB=td4 bash cong_cu_song_nguyet/thu54.sh td4` |
| MO1 Hai bài vị | Người dùng làm bằng Gemini từ tranh `jianzhiqian` của QCBH (bản đầu trông giống con gái), đã xóa logo, `tranh/mo1.png` | Đã nối vào `truyen.js`, sau TD2 và **trước TD4** (TD4 kết bằng "Ngày mai là giỗ" nên phải là cảnh cuối chương 1). Chờ người dùng chơi thử. Chơi thử thẳng cảnh này: `choi_thu_mo1.bat`. Thử: `KB=mo1 bash cong_cu_song_nguyet/thu54.sh mo1`. Mộ trưởng lão là NPC thật bậc trưởng lão, hình `npc/6110`; giọng nhân từ `giong_mau/mo_goc.wav`, tạo từ lời mô tả bằng `tao_goc.py` |
| 2.1 Lên đường | Không có tranh | Đã nối vào `truyen.js`, ngay sau TD4, ở chỗ Mộ trưởng lão, ông và Tuyết Dao thay nhau nói |
| 2.2 Sương trắng | `2_2a`, `2_2b` lấy thẳng `chengzhen`, `xuezhihua6`; `2_2c` (Tuyết Dao nằm), `2_3` (Khuynh Thành) người dùng làm bằng Gemini; dựng bằng `cong_cu_song_nguyet/tranh_c2.py` | Đã nối, gồm cả 2.3 cũ. Mở ở tòa thành gần tông nhất. `xong['2.2']` 0 là cảm ơn, 1 là im lặng, KT1 cần đọc. Khuynh Thành (`kt`) được tạo khi xong 2.1, ở tông bên, hình đóng trong `mods/song_nguyet/hinh/` bằng `dong_hinh.py`; giọng từ `kt_goc.wav`. Chơi thử: `choi_thu_chuong2.bat`. Thử: `KB=c2 bash cong_cu_song_nguyet/thu54.sh c2` |
| Chương 3: 3.1, 3.2, KT1, TD5 | Đều lấy thẳng từ QCBH, dựng bằng `cong_cu_song_nguyet/tranh_c3.py` | Đã nối (Julytus chốt 25/12/2026), nối ngay sau chương 2, không chờ 1 năm. Xong 2.2 thì Khuynh Thành sang ở tông người chơi (`trip`), mặc áo viền lam `kt2`. TD5 mở sau KT1 chín ngày. **Tuyết Dao không hôn mê nữa, cô tự nhốt mình vì bệnh** (Julytus chốt 25/12/2026): 5.2 và TD6 trong kịch bản phải viết lại, chỗ nào nhắc hôn mê thì bỏ. Sau TD5 chuyện của cô đóng băng tới khi người chơi lên Trúc Cơ, tới thăm lúc nào cũng bị đuổi (`DUOI`); **cảnh lên Trúc Cơ chưa viết, bàn với Julytus trước**. Trong lúc chờ, chuyện Khuynh Thành đi tiếp. `xuezhihua32` đã dùng ở TD5, đêm phát bệnh 4.1 cần tranh khác. Bản đồ hiện dấu của mọi người đang có chuyện (`dau.js`, tối đa 3). Nói dối ở KT1: `xong.KT1 === 2` (`lua: 'kt'`). Chơi thử: `choi_thu_chuong3.bat`. Thử: `KB=c3 bash cong_cu_song_nguyet/thu54.sh c3` |

### TD2
Thẻ tranh: "Bữa cơm đã tan từ lâu. Bát canh bên cạnh cô đã đóng băng." [Lại gần]
- TD: Đồ ăn vào tay ta thì nguội. Ta quen rồi, không cần để ý.
- Chọn 1 (Múc bát khác, đưa thìa tới miệng cô), +1 thân. Bạn: Tỷ đừng cầm. Há miệng ra. TD: Ngươi… còn ra thể thống gì nữa. TD: …Hóa ra canh này có vị gừng.
- Chọn 2 (Đặt bát canh nóng xuống rồi đi). TD: …Ngươi để quên bát canh này.

### STYLE và AVOID dùng chung
STYLE: minimalist black ink brush sketch, as few lines as possible, thick and thin uneven strokes with small gaps, flat mid-grey background, one flat darker grey tone, one soft blurred white glow behind the main subject, subtle paper grain, large empty space, match the simple line quality of the reference images but do not copy their content, 16:10 landscape, pure greyscale.
AVOID: hatching, stitches, scars, many folds, rubber gloves, extra fingers, extra hands, visible faces, color, blue tint, text, border, signature, sliding doors, paper screens, Japanese kimono, obi, realistic rendering, comic book style, clean digital line art.

## Việc sau đó
- Thêm hành động `giu` vào mod: sau mỗi lần thời gian trôi, dựng lại nhân vật truyện nếu chết hoặc đi lạc (mẫu ở `thu_ky_thuat/mod_thu.js`). `menhDo = []` làm cảnh giới đứng yên nên mod phải tự nâng theo chương.
- Lược lời kể trong `nguon/kich_ban.txt` theo cách thẻ tranh, xuất lại docx bằng `nguon/xuat_kich_ban.js`.
- 9 cảnh tranh còn lại trong kịch bản: 4.1, 5.1, 5.4, 6.1, 6.2, 7.1, 7.2, KE5, KE6.

## Dựng lại chỗ làm việc
Nhánh này chỉ có phần Song Nguyệt. Cần thêm: bản cài game, Node, Python (venv có Pillow), và cả thư mục `xuong_chan_dung/` của máy cũ nếu muốn làm Quỷ Cốc Dị Dung.
1. Chép `xuong_chan_dung/` của nhánh này đè vào chỗ cũ.
2. Bản game để thử: đặt thư mục này trong thư mục cài game (cần `../resources/app.asar`), chạy `python cap_nhat_game.py --chi-tai`, ra `moc_game/ban_game/`. Không có cờ đó thì nó kiểm cả Quỷ Cốc Dị Dung, mà mã phần ấy không có trên nhánh này.
3. Thư mục tạm (đặt biến `SN_TAM`, mặc định `moc_game/sn_tam`): giải nén `chan_dung.zip` của nhánh `chan-dung-tao-hinh` vào `gop/mods/chan_dung/`, chép `du_lieu/` của nhánh ấy vào `gop/du_lieu/`.
4. Thử: `CU=1 bash cong_cu_song_nguyet/thu54.sh 1`. Quay video: `quay54.sh`, cần `imageio-ffmpeg` cài vào `$SN_TAM/ff`.
5. Giọng: `giong_mau/nhan_giong.py` nhân giọng từ `tuyet_dao_goc.wav`; mô hình Qwen3-TTS-12Hz-1.7B-Base phải tải lại.
6. Xóa dấu Gemini: `cong_cu_song_nguyet/xoa_dau.py`, dùng cho ảnh gốc 2560x1600 và góc dưới bên phải trống.
- 2.x: hình Khuynh Thành người dùng chọn ở `asset/3691209881` (24-25/12/2026): `nu_226454077` áo trắng điểm vàng cho chương 2, `nu_226454076` áo trắng viền lam cho cảnh xử án. Tranh tham chiếu ở `moc_game/tham_chieu/chuong2/`.
- Tranh QCBH đề xuất cho chương 4 tới 7: `moc_game/tham_chieu/chuong3/de_xuat_chuong4_7.jpg` (không vào git). Tên tranh: 4.2 `xuezhihua13`, KT4 `xuezhihua40`, KT7 `shuangshengbingdi18` và `heipaozhengduo1`, 6.2 `shuzhihua38`, TD9 `xuezhihua22`, CH2 `shuangshengbingdi32`, 7.1 `shuangshengbingdi38`; 7.2 cần tranh riêng.

## Chốt thêm 25/12/2026

- Thẻ tranh: chỉ bấm đúng nút mới qua; bấm vào tranh hay nền thì không (khung thoại vẫn chạm đâu cũng tiếp).
- 3.2 viết lại: thẻ biệt viện trước, quản sự giao việc sau; "Sao lại là ta?" → "Vì những người khác đều đã từ chối rồi."
- KT1, nếu ở 2.2 đã im lặng: thêm lượt chọn phụ (`phu: 1`, không ghi vào `xong`) để cảm ơn muộn hoặc vẫn im. Thử bằng `choi_thu_im_lang.bat`.
- Dòng "Thăm Mộ Tuyết Dao" không có dấu "!"; cô có chuyện mới thì dòng chuyện mới có "!" hiện thay.
- `kich_ban_c3.mjs` có `PHAN=1`, `PHAN=2` để chạy song song.

## Chương 4 Lò than (Julytus chốt 25/12/2026)

- 4.1 (30 ngày sau KT1), 4.2 (10 ngày), KT2 (15 ngày, chỉ khi `xong['4.1'] === 0`), KT3 (30 ngày), KT4 (30 ngày). **Mọi sự kiện phải có giãn cách, không nối liền nhau** (Julytus chốt 25/12/2026); hạn 49 ngày đã bỏ, đổi thành "một thời gian". Tranh `xuezhihua34`, `47`, `21`, `40`, dựng bằng `cong_cu_song_nguyet/tranh_c4.py`.
- `neu` đặt ở cả sự kiện: không thỏa thì bỏ qua, sự kiện sau nối vào cái đứng trước nó.
- `ghi: 1` ở thẻ tranh có nhiều nút: là lượt chọn chính, ghi vào `xong` (KT3).
- Chơi thử: `choi_thu_chuong4.bat`; thêm `set BO_CHAY=1` thì coi như ở 4.1 đã chạy đi. Thử: `kich_ban_c4.mjs`, `PHAN=1` ở lại, `PHAN=2` chạy đi.
- Tranh `4_1`, `kt3`, `kt1` người dùng làm lại bằng Gemini (25/12/2026) vì tranh QCBH vẽ người khác (tóc trắng, trâm lá); bản gốc ở `nguon/gemini/`, dựng bằng `cong_cu_song_nguyet/tranh_kt.py`. Khuynh Thành luôn: tóc đen, trâm hoa bạc, dải lụa, áo trắng cổ cao, đai đen. `kt4` (nắm tay) giữ tranh QCBH theo ý Julytus.

## Chương 5, nửa đầu (Julytus chốt 25/12/2026)

- 5.1 (30 ngày sau KT4, ở thư phòng trong tông, không xuống rìa thành), KT5 (15 ngày), KT6 (30 ngày). `xong['5.1'] === 0` là đã thấy Mộ trưởng lão đốt giấy.
- Nửa sau (Tuyết Dao ra khỏi phòng, 5.3, TD7, 5.4) **chờ người chơi lên Trúc Cơ**, chưa viết, bàn với Julytus trước. Khuynh Thành ở lại sau khi cứu xong người vì còn cuộc hẹn mồng ba và buổi hỏi tội.
- Áo hồng `kt3` (`226454075`) chỉ mặc trong KT5: `ao` trong `loi.js` là danh sách, có `sau` hoặc `canh`. Người hầu (`hau`) chỉ có tiếng, không hiện hình.
- Tranh `5_1c` (Mộ trưởng lão đốt giấy) và `kt6` người dùng làm bằng Gemini, dựng bằng `tranh_kt.py`.
- Mọi cửa sổ chơi thử bỏ hết giãn cách và có nút "◀ sự kiện ▶" để lùi hoặc sang sự kiện tiếp theo (`thanh_thu.js`, chỉ ghép vào bản chép để thử, không vào mod).
- Chơi thử: `choi_thu_chuong5.bat`. Thử: `kich_ban_c5.mjs`, `PHAN=1`, `PHAN=2`.
