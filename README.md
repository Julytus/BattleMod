# Đấu trường

Mod sân đấu thời gian thực cho Myriad Fates / Vạn Kiếp Tu Tiên (thử trên bản 0.3.3).

## Cài

Thư mục phải mang đúng tên `dau_truong` và nằm trong `mods/` của game:

```
mkdir git
git clone --separate-git-dir=git/dau_truong.git https://github.com/Julytus/BattleMod.git mods/dau_truong
```

Chạy hai lệnh ở thư mục game. `--separate-git-dir` để kho git nằm ngoài `mods/`, vì game nạp mọi file trong thư mục mod, kể cả `.git`. Không dùng git thì tải ZIP, giải nén rồi đổi tên thư mục thành `dau_truong`.

Mở game, vào **Cấu hình → Mods**, bật **Đấu trường**, bấm **Tải lại**. Vào một kiếp rồi bấm **F9**.

# Cách sửa chiêu và hiệu ứng

Mở thư mục này bằng VS Code để có gợi ý khi gõ. Trong game bấm **F9**, chọn **Bãi tập**, rồi sửa file và lưu: sân tự nạp lại sau khoảng một giây. Ở chế độ khác thì bấm **R**. Gõ sai thì lỗi hiện ở góc trái dưới, sân cũ vẫn chạy.

## Muốn đổi gì thì sửa ở đâu

| Muốn đổi | File |
|---|---|
| Phím nào ra chiêu nào | `data/loadout.js` |
| Chiêu: uy lực, hồi chiêu, tầm, cách ra đòn | `data/he/<hệ>/skills.js` |
| Hình và tiếng riêng của một hệ | `data/he/<hệ>/looks.js` |
| Hình và tiếng dùng chung, của quái | `data/looks/chung.js`, `data/looks/quai.js` |
| Hiệu ứng hại, khống chế, có lợi | `data/effects/hai.js`, `khong_che.js`, `ho_tro.js` |
| Quái và đòn của quái | `data/foes.js` |
| Cỡ sân (`arena`), độ dài trận, tốc độ chạy, lướt né, chế độ chơi | `data/rules.js` |
| Kiểu ra đòn hoàn toàn mới | `engine/shapes.js` |

## Thêm một hệ

1. Tạo thư mục `data/he/moc/`, chép `skills.js` và `looks.js` từ `data/he/kim/` sang rồi thay nội dung.
2. Thêm `'moc'` vào `HE` trong `data/index.js`.
3. Hình riêng để ở `img/moc/`.

Tên hệ: `kim moc thuy hoa tho loi bang phong am vo_sac`. Mã chiêu không được trùng giữa các hệ; trùng thì sân báo lỗi.

## Thêm một chiêu

Trong `data/he/<hệ>/skills.js`, thêm vào `SKILLS` rồi gán phím trong `data/loadout.js`:

```js
bang_vu: {
  name: 'Băng Vũ', icon: 'bang', color: 0x2f7fa8, cooldown: 4, cost: 0.3, power: 0.9,
  shape: { type: 'bolt', image: 'ten', turn: 45, count: 5, spread: 50, speed: 700, size: 50 },
  effects: [{ kind: 'chill', seconds: 6, ratio: 0.1, chance: 0.8 }],
  look: { cast: 'whoosh', hit: 'hit' },
},
```

| `shape.type` | Cách ra đòn |
|---|---|
| `arc` | chém quạt trước mặt |
| `bolt` | đạn bay; `count` và `spread` để bắn chùm, `pierce: true` để xuyên |
| `charge` | lao thẳng |
| `blast` | nổ vùng, quanh mình (`self`) hoặc tại chuột (`aim`) |
| `chain` | tia giật trúng ngay rồi nảy sang con khác; `bounces` là số lần nảy |
| `buff` | tự ban hiệu ứng cho mình |

`turn` xoay hình cho đúng hướng bay: hình vẽ chĩa sang phải thì 0, chĩa lên góc phải thì 45.

## Thêm một hiệu ứng

Trong `data/effects/hai.js`. Ví dụ hút máu người dính mỗi giây:

```js
phe_huyet: {
  name: 'Phệ huyết', color: 0x7a1f4a,
  onSecond(u, e, api) { api.hurt(u, 10, { color: 0x7a1f4a, direct: false }); if (e.from) api.heal(e.from, 10); },
},
```

Rồi ghi `{ kind: 'phe_huyet', seconds: 5, chance: 1 }` vào `effects` của chiêu.

## Dùng hình riêng

Đặt file vào `img/<hệ>/` rồi ghi `'img/<hệ>/ten.webp'` ở chỗ tên hình. Hình đạn riêng giữ màu gốc; ở `fx.image` thì bỏ `color` để giữ màu gốc. Hoạt ảnh nhiều khung: xếp các khung thành một hàng ngang rồi ghi `frames: 8`.

Tên hình có sẵn: menu của sân, nút **Xem hình có sẵn**.

## Lưu ý

- Mod chỉ đọc chỉ số nhân vật, không ghi vào kiếp và không khóa Tỉ thí. Nếu sau này đổi luật trận thật thì cả hai điều này không còn đúng.
- Mod phải để dạng thư mục, nén thành zip thì không nạp được các file con.
