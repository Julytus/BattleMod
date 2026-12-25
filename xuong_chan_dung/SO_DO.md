# Sơ đồ xưởng Song Nguyệt

Đọc tệp này trước khi sửa hoặc thêm gì. Chuyện đã chốt, việc đang chờ: `cot_truyen/GHI_CHU_TIEP_TUC.md`.

## Mod: `mods/song_nguyet/`

| Chỗ | Là gì |
|---|---|
| `mod.yaml` | Tên, số bản, tùy chọn |
| `main.js` | Chỉ nối mod vào game (boot, ready, vá, sự kiện của game) |
| `truyen/index.js` | Gộp các chương. **Đầu tệp ghi cách viết một bước** (noi, ta, tranh, hoi, nghi, neu...) |
| `truyen/chuong_<n>.js` | Cốt truyện, mỗi chương một tệp |
| `truyen/tham_tuyet_dao.js` | Cửa khóa, bị đuổi khi tới thăm lúc cô không có chuyện |
| `truyen/nhan_vat.js` | Nhân vật: tên, hình, áo theo cảnh, bậc, màu |
| `truyen/loi_beta.js` | Lời của hai người bản beta 0.2, chỉ dùng cho kiếp cũ |
| `ma/` | Mã theo việc, xem bảng dưới |
| `tranh/`, `tieng/`, `hinh/` | Thẻ tranh (webp 1120x700), giọng (mp3), hình cả người đóng gói |

| `ma/` | Việc |
|---|---|
| `chung.js` | Tay cầm dùng chung: game, mod, kiếp đang chơi, tìm người |
| `hanh_dong.js` | Ghi vào kiếp: tạo người, ghi cảnh đã qua |
| `tien_trinh.js` | Cảnh nào đang mở, ở đâu, đã đủ ngày chưa |
| `noi_hen.js` | Vùng hoang lịch luyện, tòa thành chương 2 |
| `chay_truyen.js` | Chạy một cảnh từng bước |
| `chay_beta.js` | Trò chuyện của bản beta |
| `luc_hien.js` | Chọn lúc tự mở khung |
| `hop.js`, `hop.css` | Khung đối thoại |
| `hinh.js`, `giong.js`, `dau.js` | Hình người, phát giọng, dấu "!" trên bản đồ |

Các tệp chỉ được nhập một chiều: `main` → `luc_hien` → `chay_*` → `hop`, `tien_trinh` → `hinh`, `noi_hen`, `giong` → `chung` → `truyen/`. Nhập vòng thì game không nạp được; `kiem_ma.mjs` báo ngay.

Đừng đổi mã mod `song_nguyet`, khóa nhân vật (`td`, `mo`, `kt`) và mã cảnh (`5.1`, `KT5`): kiếp đang chơi đã lưu theo các tên này.

## Xưởng

| Chỗ | Là gì |
|---|---|
| `choi_thu/` | Bấm đúp `chuong<n>.bat` để tự chơi thử từ đầu chương đó. `mo1`, `nua_dem`, `truoc_cua`, `im_lang` mở thẳng một cảnh |
| `kich_ban/` | Bài thử tự chạy. `chay.sh` chạy, `kiem_ma.mjs` kiểm nhanh mã |
| `giong_mau/` | Tạo giọng, kiểm lời, gắn giọng; giọng mẫu của từng người |
| `cong_cu_song_nguyet/` | Dựng tranh từng chương (`tranh_*.py`), đóng hình cả người (`dong_hinh.py`), quay video |
| `cot_truyen/` | Ghi chú, kịch bản, tranh gốc. `ban_cu/` là bản nháp cũ |
| `thu_game.mjs`, `may_chu.mjs`, `may_hinh.mjs`, `mo_ngam.ps1`, `cap_nhat_game.py`, `kiem_game.py`, `goi_zip.py` | Công cụ chung với xưởng Quỷ Cốc Dị Dung, giữ nguyên tên và chỗ để còn so hai bên |
| `moc_game/` | Bản game để thử, ảnh, giọng nháp. Không vào git |

## Thêm một cảnh

1. Bàn và chờ Julytus chốt lời, tranh.
2. Viết cảnh vào `truyen/chuong_<n>.js`. Chương mới: tạo tệp, thêm vào `truyen/index.js`. Cảnh nào cũng phải có `nghi` (giãn cách).
3. Tranh: để bản gốc ở `cot_truyen/nguon/`, dựng bằng `cong_cu_song_nguyet/tranh_*.py`, ra thẳng `mods/song_nguyet/tranh/`.
4. Giọng: chỉ làm cho câu đầu tiên của mỗi nhân vật trong cảnh. Ghi `zh` rồi `thieu: '<người>_<tên>'` cho câu chưa có tiếng, sau đó
   ```
   python giong_mau/giong_nhanh.py moc_game/giong_<tên> <câu...>     # nhiều trang cùng lúc, chừng 45 giây một câu; giong_web.py là trang cũ, chậm
   python giong_mau/chep_loi.py moc_game/giong_<tên>/<câu>_0.mp3
   python giong_mau/gan_giong.py moc_game/giong_<tên> <câu>:0
   ```
5. Viết `kich_ban/<tên>.mjs` (chép từ `c5.mjs`), thêm các lượt vào `HET` trong `chay.sh`.
6. Thêm `choi_thu/<tên>.bat`: chép `chuong5.bat`, đổi `DOAN`.

## Thử

```
node kich_ban/kiem_ma.mjs            # vài giây: tên thiếu, nhập vòng, thiếu tranh, thiếu tiếng, thiếu nghi
bash kich_ban/chay.sh c5             # các lượt của một bài
bash kich_ban/chay.sh                # tất cả
```
