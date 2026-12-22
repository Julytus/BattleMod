# Đấu trường

Mod thêm một sân đấu thời gian thực vào **Myriad Fates / Vạn Kiếp Tu Tiên**: tự chạy, tự né, ngắm chiêu bằng chuột, đánh bằng chính nhân vật bạn đang chơi. Thử trên bản game 0.3.3.

![Map Thành trấn](docs/thanh_tran.webp)

## Mod tác động gì lên game

**Thêm vào game**

- Một nút trong bảng Mod và một phím tắt (F9, bản dev là F10) để mở sân đấu. Phải đang ở trong một kiếp.
- Một màn hình đấu phủ lên trên bản đồ, có ba chế độ: Một quái, Bầy quái, Thủ lĩnh.

**Đọc từ game, không sửa**

| Mod đọc | Để làm gì |
|---|---|
| Chỉ số nhân vật | Khí huyết, sát thương, linh lực, tốc độ của bạn trong sân |
| Độ thuần thục công pháp | Bậc của chiêu. Hiện chỉ Tử Lôi Chỉ đổi theo bậc, tính theo Kinh Lôi Chỉ |
| Công pháp có sẵn | Tên và hiệu ứng của các chiêu còn lại |
| Quái cùng cảnh giới | Chỉ số quái, sau đó kéo về mức vừa sức |
| Nơi đang đứng trên bản đồ | Chọn map và màu mây |

**Không đụng tới**

- Kiếp đang chơi. Thắng không có thưởng, thua không mất gì. Đã so dữ liệu của kiếp trước và sau một trận thắng, một trận thua: giống hệt nhau.
- Trận đánh theo lượt của game. Đấu trường là chỗ chơi riêng, không thay trận thật.
- File gốc của game. Gỡ mod chỉ cần tắt hoặc xóa thư mục.

**Trong lúc sân đang mở**

- Bản đồ của game ngừng vẽ, đóng sân thì vẽ tiếp.
- Phím tắt của game bị chặn để khỏi bấm nhầm.
- Đồng hồ giờ chơi của game vẫn chạy.

Mod chỉ lưu một thứ trên máy: mức hiệu ứng và số hình mỗi giây bạn chọn.

## Map

Vào sân ở đâu thì gặp map ở đó. Đá, cột và gốc cây lớn chặn được cả người, quái lẫn chiêu nên có thể dùng để nấp.

| | |
|---|---|
| ![Tuyết nguyên](docs/tuyet_nguyen.webp)<br>**Tuyết nguyên** | ![Hoang mạc](docs/hoang_mac.webp)<br>**Hoang mạc** |
| ![Yêu vực](docs/yeu_vuc.webp)<br>**Yêu vực** | ![Di tích](docs/di_tich.webp)<br>**Di tích** |
| ![Ven nước](docs/ven_nuoc.webp)<br>**Ven nước** | ![Thành trấn](docs/thanh_tran.webp)<br>**Thành trấn** |

Còn ba map nữa: **Rừng trúc**, **Núi đá**, **Đồng hoang**. Cùng một địa danh thì cây đá luôn nằm y chỗ cũ.

## Điều khiển và chiêu

**WASD** hoặc phím mũi tên để chạy, **Space** lướt né, **Esc** tạm dừng.

| Phím | Chiêu | Hồi | Tác dụng |
|---|---|---|---|
| Chuột trái | Tử Lôi Chỉ | 0,55 giây | Sét tím, bậc càng cao nảy càng nhiều quái |
| 1 | Hàn Giao Tiễn | 1,5 giây | Bắn tên băng, đẩy lùi |
| 2 | Thiết Kỵ Xung Trận | 5 giây | Lao thẳng, trúng cả hàng |
| 3 | Phần Thiên Liệt Diễm | 10 giây | Nổ lửa quanh mình |
| 4 | Kim Cang Hộ Thể | 10 giây | Khiên đỡ sát thương |
| 5 | Lôi Võng Phược Quần | 10 giây | Lưới sét tại chỗ con trỏ |

Bộ chiêu này cố định, chưa lấy theo công pháp nhân vật đang mang. Riêng Tử Lôi Chỉ có hình làm xong, năm chiêu kia còn dùng hình tạm.

## Cài đặt

Cần Git và Node.js. Mở cửa sổ lệnh ở thư mục game:

```
mkdir git
git clone --separate-git-dir=git/dau_truong.git https://github.com/Julytus/BattleMod.git mods/dau_truong_dev
node mods/dau_truong_dev/tools/build.mjs
```

Vào game, mở **Cấu hình → Mods**, bật **Đấu trường**, bấm **Tải lại**, vào một kiếp rồi bấm **F9**.

- Thư mục phải mang đúng tên `dau_truong_dev`, và kho git phải nằm ngoài `mods/` như lệnh trên, vì game nạp mọi file trong thư mục mod.
- Đừng nén mod thành zip, game sẽ không đọc được các file con.

## Muốn sửa mod

Kho này là **bản dev** (F10), có thêm bảng chi tiết, bãi tập và tự nạp lại khi lưu file. Lệnh `node tools/build.mjs` xuất nó thành **bản chơi** ở `mods/dau_truong` (F9) và ghi đè toàn bộ thư mục đó, nên chỉ sửa ở bản dev.

- [docs/SUA_MOD.md](docs/SUA_MOD.md): thêm chiêu, quái, map, hiệu ứng; bảng dev; cân bằng
- [CLAUDE.md](CLAUDE.md): cấu trúc mã và cách thử

## Nguồn hình

Ghi đầy đủ ở [img/CREDITS.md](img/CREDITS.md). Hình map, mây và một phần tia sét trích từ game khác, **chưa có giấy phép**: đừng lấy dùng lại. Hình thanh chiêu của HOANTDZ chỉ được dùng trong game, không được phát tán riêng.
