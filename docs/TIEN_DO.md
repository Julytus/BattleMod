# Tiến độ

Tạm dừng ngày 2026-12-22, ở bản 0.27.0, nhánh `dau-truong-hoan-thien`. Nhánh `main` vẫn là bản 0.16.0. Bản chơi trong game (`../dau_truong`) chưa được xuất lại từ mã này.

## Đang ở đâu

Kế hoạch có 14 phần, mục tiêu là mỗi loại chiêu một hiệu ứng riêng.

| Phần | Việc | Trạng thái |
|---|---|---|
| 1 | Bộ soi `tools/soi.mjs`, tách `form.js` | Xong |
| 2 | Bộ vẽ: hạt, shader, vệt, vết đất, nhịp máy quay | Xong |
| 13 | Kho hình và tiếng | Xong |
| 3 | Nối chất liệu vào sân | Xong |
| 4 | Kiểu ra đòn mới, gom đòn lan | Xong |
| 14 | Chất liệu 10 hệ | Xong |
| 5 | 11 lối diễn đầu | Mã xong, **phong cách đang làm lại, chưa được duyệt** |
| 6 | 14 lối diễn còn lại, phù, trận bàn | Chưa làm. 33 nhóm chiêu đang đi tạm lối khác (`HO_TAM` trong `data/ho.js`) |
| 7 | Trạng thái trên thân | Chưa làm |
| 8, 9, 10 | Chiêu riêng của từng hệ | Chưa làm |
| 11 | Quái, boss, đánh thường theo tu vi | Chưa làm |
| 12 | Âm thanh, cân bằng, tài liệu, xuất bản chơi | Chưa làm |

## Phong cách đã chọn

- Thủy mặc: mực đen loang trên giấy, chỉ lõi lộ màu của hệ. Chiêu cả phe làm cảnh nhạt đi như giấy trắng (`fx.camera({ paper })`), không làm tối.
- Tự vẽ bằng nét bút hoặc shader, không dán ảnh có sẵn.
- Kiếm: nét bút lông, ngắn, xanh nhạt ánh trắng, kể cả ở hệ Kim (`kiem` trong `data/he/kim/chat.js`).

Ba chiêu mẫu đã làm theo hướng này: Vạn Kiếm Trận, Hỏa Long, Vạn Lôi Giáng. Xem ở F10, thẻ **Chiêu mẫu**. Chủ dự án chưa chốt duyệt bản cuối.

| Thứ | Ở đâu |
|---|---|
| Shader mực, rồng, sét, vết mực | `engine/fx_khi.js` |
| Kiếm | `img/kiem/`, nguồn `tools/ve_kiem.html` |
| Đầu rồng | `img/ve/dau_rong.webp`, nguồn `tools/ve_rong.html` |
| Hình của ba chiêu | `data/looks/dien_vu_khi.js`, `data/looks/dien_phap_thuat.js` |

## Làm tiếp

1. Chủ dự án thử ba chiêu mẫu và chốt phong cách.
2. Đổi 8 lối còn lại của phần 5 sang thủy mặc. Các lối này vẫn dùng hình cũ, và lối cầu nổ đánh lan (`cau_nem`, `cau_vo`) cũng vậy.
3. Bổ sung `fx.khi`, `fx.rong`, `paper`, `hidden` vào `docs/SUA_MOD.md`.
4. Làm phần 6 trở đi.

## Đã kiểm

- `node tools/check.mjs` đạt. `--luat` đạt 13 mục.
- `--toc`: trung bình 58,9 hình/giây, đoạn thấp nhất 54,6.
- Giữ bắn từng chiêu mẫu trong cửa sổ game: 59 hình/giây, bằng lúc đứng yên. Sân khóa ở 60.
- Chụp 120 chiêu thuộc ba lối này trên mọi hệ: không lỗi. Mới xem kỹ hình của Kim, Hỏa, Lôi.

Chưa kiểm: một trận thật ghi vào kiếp, và máy yếu.

## Mở ở máy khác

- `img/qcbh/` không nằm trong git vì chưa có giấy phép. Thiếu thư mục này sân vẫn chạy và dùng hình mực của game thay. Xuất lại bằng `tools/hinh.py` từ kho gốc.
- `img/map/` và một số hình trong `img/loi/` cũng cắt từ kho QCBH và có trong git. Phải thay hoặc xin phép trước khi mở công khai kho này.
- Bản kế hoạch chi tiết nằm ở `plans/` trên máy của chủ dự án, không có trong git.
