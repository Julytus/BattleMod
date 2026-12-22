# Đấu trường

Mod thêm một sân đấu thời gian thực vào **Myriad Fates / Vạn Kiếp Tu Tiên**: tự chạy, tự né, ngắm chiêu bằng chuột, đánh bằng chính nhân vật bạn đang chơi. Thử trên bản game 0.3.3.

![Map Thành trấn](docs/thanh_tran.webp)

## Mod tác động gì lên game

**Thay trận đánh theo lượt**

- Bấm **Giao chiến** ở bất kỳ trận nào thì vào sân thời gian thực. Chiêu là chiêu của công pháp, pháp khí đang mang.
- Trúng ai là do bạn ngắm và né. Còn sát thương, hiệu ứng, linh lực, hồi chiêu, đồng minh, ngự linh do luật gốc của game tính. 3 giây là một hiệp.
- Thắng thua là thật: chiến lợi phẩm, thương thế, mất linh thạch, tử trận đều như trận gốc.
- Muốn rời trận thì bấm Esc, giá phải trả theo luật của game: ném đồ, phù độn thổ, huyết độn, hoặc nhận thua ở trận có luật.
- Tắt game giữa trận thì mở lại đánh tiếp từ chỗ đó. Sân gặp lỗi thì trận đó đánh nốt theo lượt.
- Bày trận bàn, gọi ngự linh ra lại hoặc chạy hụt thì tốn cả lượt như trận gốc: không ra chiêu, dùng đồ được tới hết hiệp (vẫn chạy và né được).
- **Esc** mở bảng tạm dừng, có năm thẻ (phím 1 tới 5): đan phù, đánh thường và chiêu, thủ đoạn, rời trận, cài đặt. Ở thẻ chiêu, bấm vào một chiêu rồi bấm phím muốn gán (cả chuột phải, chuột giữa); mod nhớ theo từng chiêu. Món nào chưa dùng được thì ghi rõ lý do. Rê chuột lên đan phù rồi bấm Z X C V B N để đổi phím nhanh; mod nhớ cho các trận sau.
- **H** bật / thu Bạo nộ (khi có nhánh đó), **Y** thiêu đốt thọ nguyên. Việc đốt thọ nguyên phải bấm hai lần mới làm.
- Ô chiêu: số lớn là giây còn hồi, số ở góc là giá linh lực (đỏ là thiếu), gạch chéo là đang bị khóa. Vòng tròn đầu màn quay hết là sang hiệp mới.
- Khung bên trái: máu ngự linh và đồng minh, nút Thu / Gọi.
- Vẫn theo lượt: Tỉ thí với bạn, trận xem đồ đệ đấu. **Tốc chiến** vẫn là tính nhanh của game.

**Thêm vào game**

- Một nút trong bảng Mod và một phím tắt (F9, bản dev là F10) để mở sân tập. Phải đang ở trong một kiếp.
- Sân tập có ba chế độ: Một quái, Bầy quái, Thủ lĩnh. Thắng thua ở đây không tính vào kiếp đang chơi.

**Sân tập đọc từ game, không sửa**

| Mod đọc | Để làm gì |
|---|---|
| Chỉ số nhân vật | Khí huyết, sát thương, linh lực, tốc độ của bạn trong sân |
| Độ thuần thục công pháp | Bậc của chiêu. Hiện chỉ Tử Lôi Chỉ đổi theo bậc, tính theo Kinh Lôi Chỉ |
| Công pháp có sẵn | Tên và hiệu ứng của các chiêu còn lại |
| Quái cùng cảnh giới | Chỉ số quái, sau đó kéo về mức vừa sức |
| Nơi đang đứng trên bản đồ | Chọn map và màu mây |

**Không đụng tới**

- File gốc của game. Gỡ mod chỉ cần tắt hoặc xóa thư mục, trận lại đánh theo lượt như cũ.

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

Ở trận thật: chuột trái là đánh thường, mặc định là quyền cước, đổi sang pháp khí đang mang (kiếm, đao…) ở bảng Nhân vật (phím `K`, thẻ Mod) hoặc bấm `K` ngay trong trận; `1` tới `9`, `0`, `Q E R F T G` là chiêu của công pháp đang mang, theo thứ tự của game; `Z X C V B N` là đan và phù; `Esc` mở túi đầy đủ, trận bàn, ngự linh, thiêu đốt thọ nguyên và cách rời trận. Hình chiêu đang dùng tạm.

Ở sân tập:

| Phím | Chiêu | Hồi | Tác dụng |
|---|---|---|---|
| Chuột trái | Tử Lôi Chỉ | 0,55 giây | Sét tím, bậc càng cao nảy càng nhiều quái |
| 1 | Hàn Giao Tiễn | 1,5 giây | Bắn tên băng, đẩy lùi |
| 2 | Thiết Kỵ Xung Trận | 5 giây | Lao thẳng, trúng cả hàng |
| 3 | Phần Thiên Liệt Diễm | 10 giây | Nổ lửa quanh mình |
| 4 | Kim Cang Hộ Thể | 10 giây | Khiên đỡ sát thương |
| 5 | Lôi Võng Phược Quần | 10 giây | Lưới sét tại chỗ con trỏ |

Bộ chiêu của sân tập cố định. Riêng Tử Lôi Chỉ có hình làm xong, năm chiêu kia còn dùng hình tạm.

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