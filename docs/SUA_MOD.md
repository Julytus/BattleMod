# Cách sửa chiêu và hiệu ứng

Mở thư mục này bằng VS Code để có gợi ý khi gõ. Trong game bấm **F10**, chọn **Bãi tập**, rồi sửa file và lưu: sân tự nạp lại sau khoảng một giây. Ở chế độ khác thì bấm **R**. Gõ sai thì lỗi hiện ở góc trái dưới, sân cũ vẫn chạy.

## Bảng dev

| Thẻ | Xem gì |
|---|---|
| Chiêu | Sát thương, hồi, hiệu ứng, bậc, file của từng chiêu; hình thật hay tạm; nút thử chiêu ở chuột trái |
| Trận | Chỉ số, hiệu ứng đang dính, sát thương theo chiêu, đòn vừa trúng |
| Công pháp | Mọi công pháp có chiêu của game: đã làm chưa, thiếu hiệu ứng gì |
| Hình | Hình có sẵn của game, bấm để chép tên |

Phím: **R** nạp lại, **T** đổi bậc, **H** vùng va chạm, **B** ẩn hiện bảng. Có nút làm chậm trận tới 0,1 lần để soi hình.

Làm xong hình thật cho một chiêu thì ghi `done: true` vào chiêu đó.

## Muốn đổi gì thì sửa ở đâu

| Muốn đổi | File |
|---|---|
| Phím nào ra chiêu nào | `data/loadout.js` |
| Chiêu: uy lực, hồi chiêu, tầm, cách ra đòn | `data/he/<hệ>/skills.js` |
| Hình và tiếng riêng của một hệ | `data/he/<hệ>/looks.js` |
| Hình và tiếng dùng chung, của quái | `data/looks/chung.js`, `data/looks/quai.js` |
| Hiệu ứng hại, khống chế, có lợi | `data/effects/hai.js`, `khong_che.js`, `ho_tro.js` |
| Trận thật: nhịp, độ khó, tầm và kiểu ra đòn mặc định | `data/tran.js` |
| Trận thật: loại chiêu nào diễn theo lối nào | `HO` trong `data/ho.js` |
| Trận thật: một lối diễn ra đòn và hiện hình thế nào | `data/dien.js`, hàm hình ở `data/looks/dien_*.js` |
| Trận thật: màu, hạt, tiếng của một hệ | `data/he/<hệ>/chat.js` |
| Quái khôn tới đâu: né, đoán hướng, đi vòng | `AI` trong `data/rules.js` |
| Trận thật: đánh thường theo loại pháp khí | `TRAN_BASIC` trong `data/tran.js` |
| Trận thật: hình riêng cho một công pháp | `RIENG` trong `data/he/<hệ>/rieng.js` |
| Quái và đòn của quái ở sân tập | `data/foes.js` |
| Cỡ sân (`arena`), độ dài trận, tốc độ chạy, lướt né, chế độ chơi | `data/rules.js` |
| Map, bầu trời (mây) | `data/maps.js` |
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
| `bolt` | đạn bay; `count` và `spread` để bắn chùm, `pierce: true` để xuyên, `grow` để nở rộng dần như sóng (số lần to lên ở cuối đường), `seek` để bẻ hướng về mục tiêu (độ mỗi giây), `upright: true` để hình luôn đứng thẳng (lốc), `still: true` để mỗi viên giữ một khung hình thay vì chạy hoạt ảnh |
| `beam` | tia thẳng trúng tức thì trong `range`, rộng `width`, dừng ở vật cản; `pierce: true` để trúng cả hàng, `delay` là số giây báo trước |
| `charge` | lao thẳng |
| `blast` | nổ vùng, quanh mình (`self`) hoặc tại chuột (`aim`); `pull` là tốc độ kéo địch vào tâm trước khi nổ, `stay` là số giây hình còn lại sau khi nổ |
| `chain` | tia giật trúng ngay rồi nảy sang con khác; `bounces` là số lần nảy, `burst` là bán kính nổ thêm ở con cuối, `burstDelay` là số giây chờ trước khi nổ |
| `buff` | tự ban hiệu ứng cho mình |
| `rally` | hồi máu hoặc ban hiệu ứng cho đồng đội quanh mình (chủ yếu cho quái) |

`turn` xoay hình cho đúng hướng bay: hình vẽ chĩa sang phải thì 0, chĩa lên góc phải thì 45.

## Chiêu ở trận thật: lối diễn

Game có hơn 1.100 chiêu nên không làm tay từng chiêu. Hình của một chiêu ghép từ hai phần: **lối diễn** (kiếm bay, xích trói, lốc xoáy…) và **chất liệu** của hệ (màu, mảnh, khói, vết đất).

1. Tên hình chiêu của game cho biết nhóm: `xich_c` là nhóm `xich`.
2. `HO` trong `data/ho.js` cho biết nhóm đó dùng lối nào. Nhóm trong `HO_TAM` chưa có lối riêng, tạm đi theo `HO_DANG`.
3. `DIEN` trong `data/dien.js` cho biết lối đó ra đòn thế nào ở từng phạm vi: `single` một người, `body` cả thân, `spread` lan, `all` cả phe.
4. `CHAT` của hệ tô màu và cho mảnh văng.

Thêm một lối: thêm mục vào `DIEN`, viết hàm hình vào một file `data/looks/dien_*.js`, rồi chuyển nhóm từ `HO_TAM` sang `HO`. Hàm hình chỉ dùng `at.chat`, `at.co` (cỡ 0 tới 2), `at.seed`, `at.color`, không nhắc tên hệ hay mã chiêu; như vậy một hàm dùng được cho cả 10 hệ. Hình dùng chung phải khai trong `HINH` và ghi vào `hinh` của lối để được tải trước trận.

Muốn một công pháp khác hẳn: ghi mã món vào `RIENG` trong `data/he/<hệ>/rieng.js`. Phần này chỉ áp cho người chơi.

Xem thử: F10 → Bãi tập → bảng dev → thẻ **Duyệt chiêu**, lọc theo lối. Chụp đủ 10 hệ: `node tools/soi.mjs --chup dien=kiem_phi`.

## Chiêu mạnh dần theo bậc

Thêm `tiers` vào chiêu, đủ 5 bậc: Sơ khuy, Nhập môn, Tiểu thành, Đại thành, Viên mãn. Bậc lấy từ độ thuần thục của nhân vật trong game.

```js
tiers: [
  { scale: 0.7, shape: { bounces: 0 } },
  { scale: 0.8, shape: { bounces: 1 } },
  { scale: 0.9, shape: { bounces: 2 } },
  { scale: 1, shape: { bounces: 3 }, stun: 0.12 },
  { scale: 1.1, shape: { bounces: 4, burst: 110, burstPower: 0.5 }, stun: 0.12 },
],
```

`scale` nhân vào uy lực. `shape`, `look`, `stun`, `effects` đè lên phần gốc của chiêu, chỉ cần ghi chỗ thay đổi. Chiêu không có `item` thì ghi thêm `mastery: 'item.…'` để mượn độ thuần thục của một công pháp. Nhân vật chưa luyện công pháp đó thì tính là Sơ khuy.

Ở bản dev, bấm **T** để thử lần lượt từng bậc, chế độ nào cũng được. Trong hàm hình, `at.tier` là bậc từ 0 tới 4.

## Thêm một loại quái con

Trong `data/foes.js`, thêm một mục vào `FOES` rồi ghi mã của nó vào `mix.from` của chế độ `pack` trong `data/rules.js`. Quái đánh lần lượt các đòn trong `attacks`. Đòn lao tự có vạch báo hướng; đòn quạt muốn báo trước thì ghi `lock: true`.

Ở bản dev, vào **Xem chiêu quái** để xem mỗi loại một con mà không mất khí huyết. Nhớ thêm loại mới vào chế độ `zoo` trong `dev/modes.js`.

## Map và bầu trời

Tất cả ở `data/maps.js`. Vào sân thì mod xem nhân vật đang đứng ở đâu trên bản đồ của game (địa hình, quốc gia, phe) rồi lấy map đầu tiên trong `MAPS` có `when` khớp. Không map nào khớp thì dùng `map` trong `RULES`. Chế độ ghi `map` thì luôn dùng map đó.

Thêm một map:

1. Bỏ hình vào `img/map/<mã>/`: mảng đất, cây đá, hình nằm sát đất.
2. Thêm một mục vào `MAPS`. Map cần được chọn trước thì đặt lên trên. Ý nghĩa từng trường ghi ở đầu bảng.
3. Trong game, hàng **Map** của bảng dev đổi thử ngay trong trận.

`SKIES` là các kiểu mây, map chọn bằng `sky`. `PHE_SKY` đổi trời ở đất ma, đất tà. Mây tự theo nơi nhân vật đang đứng, kể cả khi chế độ ghi sẵn map khác. Mây vẽ trên cây đá và quái, đám nào che người chơi thì tự mờ đi. Chiêu không tự mang mây: hàm hình gọi `fx.sky(x, màu)` để đổi màu vùng mây đang có, nên map nào cũng dùng được.

`solid` của map là danh sách **vật cản**: tên hình (bỏ đuôi) và phần bề ngang chắn đường, tảng đá khoảng 0,8, thân cây khoảng 0,25. Vật cản chặn người, quái, lướt, đòn lao, đạn, tia, đòn chém và vụ nổ; quái tự đi vòng. Hình không ghi trong `solid` thì đi xuyên qua được. Bấm **H** ở bản dev để xem vùng chắn (khung vàng). Kiểu ra đòn mới thì dùng `api.sees(a, b)` và `api.reach(x, y, góc, dài)` để không xuyên vật cản; `api.inCircle` đã tự bỏ qua mục tiêu bị che.

Vị trí cây đá sinh từ mã địa danh: vào lại cùng một nơi thì vẫn y như cũ, nơi khác thì khác. Đổi danh sách hình hoặc số lượng của map thì bố cục cũng đổi.

Hiệu ứng chiêu làm cho nền sáng, nên giữ nền đất nhạt (chỉnh `floor.alpha`). Cây đá chỉ để trang trí, che mất ai thì tự mờ đi.

## Cân bằng

**Giữa các chiêu:** `power` là uy lực mỗi 5 giây. Chiêu hồi dưới 5 giây tự chia nhỏ theo thời gian hồi, chiêu hồi lâu hơn thì giữ nguyên `power` cho mỗi lần đánh. Mốc đang dùng:

| Loại chiêu | `power` |
|---|---|
| Đánh thường, tầm xa và nảy | 0,85 |
| Đánh thường cận chiến, chiêu hồi ngắn tốn ít linh lực | 1,1 |
| Hồi 5 giây, lao trúng cả hàng | 1,2 |
| Hồi 10 giây, đánh vùng và khống chế | 1 |
| Hồi 10 giây, đánh vùng quanh mình, tốn nhiều linh lực | 1,7 |

**Giữa các cảnh giới:** quái lấy chỉ số cùng cảnh giới trong game, rồi được kéo về mốc của chế độ. Chỉnh trong `data/rules.js`:

- `tough`: quái chịu được bao nhiêu uy lực. Tăng thì trận dài hơn.
- `hits`: quái cần đánh bao nhiêu đòn uy lực 1 để hạ người chơi. Giảm thì quái đánh đau hơn.
- `BALANCE.pull`: 0 là giữ nguyên số của game, 1 là trận nào cũng khó như nhau. Đang để 0,6 nên đồ mạnh vẫn có lợi.

Thẻ **Trận** trong bảng dev ghi sức bền thật của từng con.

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

Tên hình có sẵn: thẻ **Hình** trong bảng dev.
