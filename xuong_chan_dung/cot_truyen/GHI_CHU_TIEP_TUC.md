# Song Nguyệt: ghi chú để làm tiếp ở máy khác (24/12/2026)

## Đang ở đâu
- Bản người chơi đang cài: 0.2.0 beta (`song_nguyet.zip`). Mã trong `mods/song_nguyet/` mới hơn, **chưa phát hành**, `mod.yaml` chưa nâng số bản.
- Xong sự kiện **1.1 Ba bước**: hai thẻ tranh, ba câu trả lời, giọng tiếng Trung.
- Kiếp mới có cốt truyện; kiếp bắt đầu từ bản 0.2.0 giữ hai nhân vật cũ.

## Đã chốt
- Lời kể 1–2 câu chỉ nằm trong thẻ tranh; khung đối thoại chỉ có lời nói. Hai nhân vật đứng yên. Không có vòng trang trí sau lưng.
- Không đổi luật, không khóa Tỉ thí, không gắn cờ vào kiếp. Giọng tiếng Trung.
- **Bỏ TD1 Vỏ kiếm.** TD5 và 5.2 còn nhắc buổi tập kiếm, phải sửa; tính lại điểm thân.
- Tranh do Julytus tạo từ prompt; prompt phải kỹ ngay lần đầu, mẫu ở `tranh_dan_truyen.md`.

## Đang chờ
| Cảnh | Tranh | Lời |
|---|---|---|
| TD2 Bát canh | Xong, `tranh/td2.png` | Bản nháp dưới đây, chờ duyệt |
| TD3 Găng tay | Chờ tranh mới (bản A: trao găng, bản B: sửa cổ áo) | Bản nháp dưới đây, chờ duyệt |
| TD4 Đêm trước ngày giỗ | Chờ tranh | Chưa viết lại theo thẻ tranh |
| MO1 Hai bài vị | Chờ tranh | Chưa viết lại theo thẻ tranh |

### TD2
Thẻ tranh: "Bữa cơm đã tan từ lâu. Bát canh bên cạnh cô đã đóng băng." [Lại gần]
- TD: Đồ ăn vào tay ta thì nguội. Ta quen rồi, không cần để ý.
- Chọn 1 (Múc bát khác, đưa thìa tới miệng cô), +1 thân. Bạn: Tỷ đừng cầm. Há miệng ra. TD: Ngươi… còn ra thể thống gì nữa. TD: …Hóa ra canh này có vị gừng.
- Chọn 2 (Đặt bát canh nóng xuống rồi đi). TD: …Ngươi để quên bát canh này.

### TD3
- TD: Cho ta? Bạn: Tỷ hay giấu tay trong tay áo. Đeo cái này thì khỏi phải giấu.
- Thẻ tranh (bản B): "Cô đeo găng vào, ngần ngừ rất lâu, rồi đưa tay sửa lại cổ áo cho bạn." Nếu dùng tranh bản A thì thẻ lên đầu cảnh: "Bạn đưa cho cô một đôi găng tay, đường kim còn vụng.", đoạn sửa cổ áo thành lời: "Đứng yên. Cổ áo ngươi lệch."
- TD: Có cách một lớp vải, chắc không sao.
- Chọn 1 (Đứng yên), +1 thân. TD: Đứng yên… thêm một lúc nữa.
- Chọn 2: Cổ áo ta lệch từ hôm nhập môn, giờ tỷ mới thấy à? TD: Hôm nào cũng thấy.

### Prompt TD3
Bản A:
SCENE: a young man offers a pair of homemade gloves to a woman who always hides her hands in her sleeves. FRAMING: simple close-up, side view, eye level; his one open hand enters from the left edge, palm up, with a small pair of soft cloth mittens lying flat on it, in the center; from the right edge come only the ends of her two long wide white sleeves, hanging closed, her hands completely hidden inside; a clear empty gap between his hand and her sleeves. OBJECT: plain thick cotton mittens, rounded shape, one thumb each, simple folded cuff, no seams. SETTING: ancient Chinese wuxia world, empty background. Rồi thêm STYLE và AVOID bên dưới.

Bản B:
SCENE: a woman's mittened hand lightly touches the collar of a young man's robe. FRAMING: simple close-up of the chest only, front view, cropped below the neck; one single hand enters from the right edge and rests lightly on the crossed collar in the center, about one quarter of the picture width. OBJECT: a plain thick cotton mitten with one thumb, no seams; a wide white hanfu sleeve. SETTING: only the two crossed collar lines and the shoulder outline, empty background. Rồi thêm STYLE và AVOID bên dưới.

### Prompt TD4
SCENE: at night, a woman sits alone beside a bundle of unlit incense, looking down at the town where her family died. FRAMING: medium shot from behind at eye level; she sits slightly left of center and fills about half of the picture height; the incense bundle lies on the stone at her right. CHARACTER: slender young woman, very long straight black hair, small crown-shaped ancient Chinese hairpiece, layered white hanfu with wide sleeves, face not visible. SETTING: one rough stone step on a mountainside; far below, three or four tiny curved Chinese tiled roofs in mist; a pale full moon at the upper right.

### Prompt MO1
SCENE: an old father sits in silence before the memorial tablets of his wife and his little daughter. FRAMING: medium shot from behind; he sits at the left and fills about half of the picture height; the two completely blank tablets stand on a low altar at the right, one tall and one much smaller. CHARACTER: elderly man, stooped shoulders, grey topknot with a wooden hairpin, plain dark ancient Chinese robe. SETTING: small dim bare room, a small round bronze incense burner with no smoke.

### STYLE và AVOID dùng chung
STYLE: minimalist black ink brush sketch, as few lines as possible, thick and thin uneven strokes with small gaps, flat mid-grey background, one flat darker grey tone, one soft blurred white glow behind the main subject, subtle paper grain, large empty space, match the simple line quality of the reference images but do not copy their content, 16:10 landscape, pure greyscale.
AVOID: hatching, stitches, scars, many folds, rubber gloves, extra fingers, extra hands, visible faces, color, blue tint, text, border, signature, sliding doors, paper screens, Japanese kimono, obi, realistic rendering, comic book style, clean digital line art.

## Việc sau đó
- Thêm hành động `giu` vào mod: sau mỗi lần thời gian trôi, dựng lại nhân vật truyện nếu chết hoặc đi lạc (mẫu ở `thu_ky_thuat/mod_thu.js`). `menhDo = []` làm cảnh giới đứng yên nên mod phải tự nâng theo chương.
- Lược lời kể trong `nguon/kich_ban.txt` theo cách thẻ tranh, xuất lại docx bằng `nguon/xuat_kich_ban.js`.
- 11 cảnh tranh trong kịch bản: 2.2, 2.3, 4.1, 5.1, 5.4, 6.1, 6.2, 7.1, 7.2, KE5, KE6.

## Dựng lại chỗ làm việc
Nhánh này chỉ có phần Song Nguyệt. Cần thêm: bản cài game, Node, Python (venv có Pillow), và cả thư mục `xuong_chan_dung/` của máy cũ nếu muốn làm Quỷ Cốc Dị Dung.
1. Chép `xuong_chan_dung/` của nhánh này đè vào chỗ cũ.
2. Bản game để thử: đặt thư mục này trong thư mục cài game (cần `../resources/app.asar`), chạy `python cap_nhat_game.py --chi-tai`, ra `moc_game/ban_game/`. Không có cờ đó thì nó kiểm cả Quỷ Cốc Dị Dung, mà mã phần ấy không có trên nhánh này.
3. Thư mục tạm (đặt biến `SN_TAM`, mặc định `moc_game/sn_tam`): giải nén `chan_dung.zip` của nhánh `chan-dung-tao-hinh` vào `gop/mods/chan_dung/`, chép `du_lieu/` của nhánh ấy vào `gop/du_lieu/`.
4. Thử: `CU=1 bash cong_cu_song_nguyet/thu54.sh 1`. Quay video: `quay54.sh`, cần `imageio-ffmpeg` cài vào `$SN_TAM/ff`.
5. Giọng: `giong_mau/nhan_giong.py` nhân giọng từ `tuyet_dao_goc.wav`; mô hình Qwen3-TTS-12Hz-1.7B-Base phải tải lại.
6. Xóa dấu Gemini: `cong_cu_song_nguyet/xoa_dau.py`, dùng cho ảnh gốc 2560x1600 và góc dưới bên phải trống.
