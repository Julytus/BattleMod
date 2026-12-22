# Mod Đấu trường, bản dev (`dau_truong_dev`)

Sân đấu thời gian thực cho game Myriad Fates / Vạn Kiếp Tu Tiên (Electron, thử trên 0.3.3). Bấm F10 để mở bản dev, F9 để mở bản trong game, tự di chuyển và ngắm chiêu bằng chuột. Chạy thẳng bằng JavaScript ES module, không có bước build, không có thư viện ngoài.

Cách thêm chiêu, hiệu ứng, hình: xem `docs/SUA_MOD.md`. File này ghi cấu trúc, ràng buộc và cách thử.

## Hai bản

- **Bản dev** là thư mục này, có git. Mọi sửa đổi làm ở đây.
- **Bản trong game** là `../dau_truong`, do `node tools/build.mjs` xuất ra. Không sửa tay. Chỉ xuất khi chủ dự án muốn cập nhật bản chơi.
- Hai bản cùng mã, khác `ID` ở đầu `main.js` và `mod.yaml`; lệnh xuất tự đổi. `DEV` suy ra từ `ID`, chỉ khi đó mới nạp `dev/`.
- Đồ chỉ để phát triển thì để trong `dev/`. Lõi gọi sang bằng `c.dev?.` (`key`, `hit`, `frame`), không được phụ thuộc vào nó: bản trong game không có `c.dev`.
- Người chơi không được thấy gì của bản dev: chữ, phím và nút dev không để trong `engine/` hay `data/`.

## Nguyên tắc

- **Đây là mod.** Không sửa file game trong `../../resources`. Mọi thứ nằm trong thư mục này.
- **Chỉ đọc nhân vật, không ghi vào kiếp đang chơi.** Chỉ số lấy qua `core.playerSheet` và `core.enemySheet`. Nhờ vậy mod không khóa Tỉ thí. Muốn trao thưởng hoặc đổi luật trận thật thì phải hỏi chủ dự án trước.
- **Nội dung ở `data/`, lõi ở `engine/`.** Chiêu, hiệu ứng, hình ảnh sẽ còn bị thay hết, nên `engine/` không được nhắc tới mã của một chiêu hay hiệu ứng cụ thể nào. Ngoại lệ: `stun` (trường `stun` của đòn) và hai look `dash`, `death` do lõi gọi.
- **Giữ nguyên tạo hình người và quái** của game.
- Chữ trong game, chú thích và thông báo lỗi viết bằng tiếng Việt. Giao diện tối giản.

## Cấu trúc

| File | Việc |
|---|---|
| `mod.yaml` | Tên, `version`, `script`. Tăng `version` mỗi lần đổi |
| `main.js` | Đăng ký mod, phím F9, nạp, gộp và nạp lại file. Danh sách file lõi: `ENGINE` |
| `tools/build.mjs` | Xuất bản trong game |
| `dev/panel.js` | Bảng dev, phím dev, vùng va chạm, kiểu dáng của bảng |
| `dev/modes.js` | `MODES` chỉ có ở bản dev: Bãi tập, Thả 50 quái |
| `dev/images.js` | Tên các hình có sẵn của game |
| `types.d.ts`, `jsconfig.json` | Chỉ để VS Code gợi ý, game không đọc |
| `img/hud/` | Hình thanh máu, dải chiêu, ô chiêu. `hud.js` đưa vào CSS qua biến `--hud-<tên file>`; muốn đổi kiểu thì thay file và số cắt trong `border-image` ở `style.js` |
| `img/<hệ>/` | Hình riêng. Nguồn và giấy phép ghi ở `img/CREDITS.md` |

**Nội dung, `data/`:**

| File | Việc |
|---|---|
| `index.js` | `FILES`: danh sách file nội dung, `HE`: các hệ đang có. File không ghi ở đây thì không được nạp |
| `loadout.js` | `LOADOUT` (phím → chiêu) |
| `rules.js` | `RULES` (cỡ sân, nhịp trận, chạy, lướt, thanh máu), `BALANCE`, `TIERS` (tên bậc), `MODES` |
| `maps.js` | `MAPS` (map theo khu vực), `SKIES` (kiểu mây), `PHE_SKY`. Map không gắn với chiêu |
| `foes.js` | `FOES`, `ELEMENTS` (màu, đạn, hiệu ứng theo hệ của quái) |
| `he/<hệ>/skills.js` | `SKILLS`: chiêu của hệ |
| `he/<hệ>/looks.js` | `LOOKS`: hình và tiếng riêng của hệ |
| `looks/chung.js`, `looks/quai.js` | `LOOKS` dùng chung mọi hệ, và của đòn quái |
| `effects/hai.js`, `khong_che.js`, `ho_tro.js` | `EFFECTS`: hại, khống chế, có lợi. `STUN_SECONDS` |

Tên thư mục hệ theo mã của game: `kim moc thuy hoa tho loi bang phong am vo_sac`.

**Lõi, `engine/`:**

| File | Việc |
|---|---|
| `arena.js` | `openArena`: khung, trạng thái `game`, ghép các phần, bắt đầu trận, vòng lặp |
| `shapes.js` | `SHAPES` (cách ra đòn), `REQUIRED` (trường bắt buộc) |
| `check.js` | Kiểm tra dữ liệu trước khi mở sân |
| `textures.js` | Tải hình, vẽ nét cọ, kho hình `picture` |
| `view.js` | Lớp vẽ, camera, mũi tên chỉ quái |
| `block.js` | Vật cản: đẩy ra, tầm nhìn (`sees`, `reach`), bản đồ dẫn đường cho quái (`steer`), chỗ thả quái (`freeSpot`) |
| `map.js` | Chọn map theo nơi đang đứng (`tt.game.env.world.info`), vẽ nền, đặt cây đá, mây. Mây theo nơi đang đứng, lớp `sky` nằm trên `units`, dưới `shots` |
| `fx.js` | Hạt, hình phóng, tia, chớp, chữ bay; `fxApi`; kho dùng lại `take`, `give` |
| `combat.js` | Hiệu ứng trạng thái, sát thương, đạn, vùng nổ, hẹn giờ, `api` |
| `units.js` | Hình người và quái, thanh máu, vòng thuẫn |
| `player.js` | Chiêu trên phím, linh lực, lướt, di chuyển |
| `foes.js` | Thả quái, quái di chuyển và ra đòn |
| `hud.js`, `menu.js`, `input.js`, `style.js` | Bảng thông tin và đo hiệu năng, bảng chọn, phím và chuột, CSS |
| `util.js`, `settings.js` | Hàm nhỏ, cài đặt. Được `import` thẳng |

**Các phần ghép với nhau:** mỗi file lõi export một hàm `makeX(c)`. `c` là túi đồ chung; hàm lấy từ `c` những thứ phần trước đã đưa vào và trả về những thứ phần sau cần. Thứ tự ghép nằm trong `openArena`. Thứ thay đổi trong trận (`me`, `foes`, `bolts`, `time`, `shake`…) nằm ở `c.game`, luôn đọc qua `game.x`, không chép ra biến giữ lâu. Phần trên cần gọi phần dưới thì gọi `c.ten()` lúc chạy.

## Luồng chạy

1. `main.js` đọc `data/index.js`, tải các file nội dung và lõi, gộp mọi `export` vào một object `data`, rồi gọi `check`. Bảng cùng tên ở nhiều file (`SKILLS`, `LOOKS`, `EFFECTS`…) được gộp mục; trùng mã thì báo lỗi kèm tên hai file. `data.origin(bảng, mã)` cho biết mục nằm ở file nào. Có lỗi thì hiện thông báo, sân đang mở vẫn chạy.
2. `openArena(tt, base, data, hooks)` dừng ticker của bản đồ, tạo `PIXI.Application` riêng, tải hình. Đóng sân thì chạy ngược danh sách `undo` để dọn. Thêm listener hay timer mới thì phải đưa vào `undo`.
3. Mỗi khung hình: `step(1/60)` tính trận theo bước cố định, `draw(dt)` vẽ, `drawHud(dt)` cập nhật chữ.
4. Một đòn đi qua: `useSkill` → `perform` → `SHAPES[type](api, u, atk, shape)` → `api.strike` → `hurt` và `addEffect`. Người chơi và quái dùng chung đường này.
5. Đòn gọi hình theo tên: `look.cast`, `hit`, `boom` (nổ), `link` (tia nối), `gather` (báo trước vụ nổ cuối của `chain`).

## Quy ước

- **Bậc thuần thục:** `tierOf` trong `player.js` đọc `hero.kinhMach` (`mastery`, `wornYears`, `manh`) theo đúng cách tính của game; `applyTiers` gộp `tiers` vào `s.atk`, `s.shape`. Khi ra đòn dùng `s.shape`, không dùng `s.def.shape`.
- **Tọa độ** theo đơn vị sân, gốc ở góc trái trên. Cỡ sân là `RULES.arena.width × height`; `view` là bề cao nhìn thấy. `cam` là tâm góc nhìn, `mouse` cũng theo đơn vị sân.
- **Đổi tọa độ:** `màn hình = (sân - cam) * scale + nửa màn hình`. Không giả định sân vừa một màn hình.
- **Thời gian:** 1 hiệp của game = `RULES.turn` = 5 giây. `power` tính cho một hiệp; chiêu hồi dưới 1 hiệp tự nhân `pace = cooldown / turn` vào sát thương và tỉ lệ hiệu ứng. `tempo` nhân chung mọi sát thương.
- **Cân bằng cảnh giới:** `strength` trong `foes.js` kéo khí huyết và pháp lực quái về mốc `tough`, `hits` của chế độ, theo `BALANCE.pull`. Mốc tính theo chỉ số nhân vật, không tính bậc thuần thục, để lên bậc vẫn mạnh hơn thật. Chế độ không ghi mốc thì giữ số của game.
- **Đòn quái có hướng** (`aims`): hướng nằm ở `f.act.aim`, chốt 0,35 giây trước khi ra đòn; `api.aim` ưu tiên hướng này. `drawAims` vẽ vạch báo.
- **Hẹn giờ cho hình** dùng `fx.after`, chạy cả khi trận đã xong.
- **Hẹn giờ trong trận** dùng `api.after`, không dùng `setTimeout`, để tạm dừng vẫn đúng.
- **Hình dùng lại:** đạn, hạt, chữ, tia lấy bằng `take` và trả bằng `give`. Không tạo sprite mới mỗi khung hình. Có giới hạn số hạt và số tia.
- **Hình của game** được đổi mực đen thành trắng để nhuộm màu. Hình riêng (tên có dấu chấm) giữ màu gốc.
- **Vật cản** nằm cùng mặt phẳng với tâm người (cao hơn chân 50). Mọi chỗ đổi vị trí người, quái phải theo sau bằng `unstick`. Quái bị che thì không ra đòn thẳng (`DIRECT` trong `foes.js`) mà chạy tới chỗ thấy được.
- **Bố cục map** sinh từ mã địa danh qua `roll` trong `map.js`. Khi dựng map dùng `rand` và `roll` của file đó, đừng gọi `Math.random`. Hình nền đất được trả bộ nhớ ngay sau khi vẽ vào nền (`release`).
- **Nền giấy sáng:** màu trắng và hiệu ứng phát sáng dễ chìm. Dùng màu đậm hoặc lót bóng (`shade`).

## Thêm thứ mới

- **Hệ mới:** tạo `data/he/<hệ>/skills.js` và `looks.js`, thêm tên vào `HE` trong `data/index.js`. Hình để ở `img/<hệ>/`.
- **Mã chiêu, look, hiệu ứng** phải khác nhau trên toàn mod, kể cả khi ở hai hệ.
- **Hệ có quá nhiều chiêu:** tách thêm file cạnh `skills.js` rồi ghi vào `FILES`.
- **Look chỉ một hệ dùng** thì để trong hệ đó. Từ hai hệ trở lên mới đưa vào `looks/chung.js`.
- **Kiểu ra đòn:** hàm trong `SHAPES`, trường bắt buộc trong `REQUIRED`, kiểu trong `types.d.ts`, dòng trong bảng của `docs/SUA_MOD.md`.
- **Hàm vẽ cho `fx`:** viết trong `engine/fx.js`, đưa vào `fxApi`, khai báo ở `Fx` trong `types.d.ts`, ghi chú ở đầu `data/looks/chung.js`.
- **File lõi mới:** thêm tên vào `ENGINE` trong `main.js`, gọi trong `openArena`. File được nạp kiểu này không `import` lẫn nhau (sẽ dính bản cũ khi nạp lại), chỉ `import` hai file nói trên (và `dev/images.js` cho bảng dev). Hàm export không được trùng tên giữa các file.
- **Trường dữ liệu mới:** thêm kiểm tra trong `check.js` nếu ghi sai có thể làm hỏng trận.
- **Hình lấy trên mạng:** chỉ dùng loại có giấy phép rõ ràng, ghi nguồn vào `img/CREDITS.md`.

## Dễ vấp

- `id` của mod chỉ gồm `a-z`, `0-9`, `_`. Tên tối đa 40 ký tự.
- Đăng ký bằng `(window.tuTienMods ??= []).push({ id, ready(tt, mod) })`.
- Mod phải để dạng thư mục; nén zip thì không nạp được file con.
- Game nạp mọi file trong thư mục mod, kể cả `.git`. Kho git vì vậy nằm ở `../../git/dau_truong.git`, trong mod chỉ có file `.git` trỏ tới. Không để file nặng hay file nháp trong thư mục mod.
- Nạp lại trong sân (lưu file ở Bãi tập, hoặc bấm R) chỉ có ở bản dev, áp dụng cho `data/`, `dev/` và các file trong `ENGINE`. Sửa `main.js`, `mod.yaml`, `engine/util.js`, `engine/settings.js` hoặc `dev/images.js` thì phải mở lại game.
- `die` hủy hình của quái ngay. Hiệu ứng chạy sau đó phải kiểm tra `gone` và tự giữ tọa độ.
- `main.js` đọc chữ trong các file looks để tải sẵn hình: tên phải viết thẳng trong `fx.image('ten', …)` hoặc `'img/…'`. Tên ghép bằng biến thì lần dùng đầu chưa hiện.
- Mod khác có thể thay hình của game bằng ảnh ở máy chủ khác. Ảnh đưa vào WebGL phải tải qua `loadTexture` (có `crossOrigin`), và phải chịu được trường hợp tải hỏng.
- Bù nhìn ở Bãi tập không mất máu nên không có thanh máu.

## Cách thử

1. Kiểm cú pháp. `node --check` cần đuôi `.mjs` để hiểu `export`, nên chép ra file tạm ngoài thư mục mod rồi kiểm.
2. Trong game: F10 → **Bãi tập**, thử chiêu, xem góc trái dưới có báo lỗi không.
3. Chơi trọn **Bầy quái** và **Thủ lĩnh** tới lúc thắng.
4. **Thả 50 quái** ở mức Cao: cần giữ gần 60 hình/giây. Mốc bản 0.6.0: khoảng 59 hình/giây, tính và vẽ 1,3 ms mỗi khung.
5. Đóng rồi mở lại sân, bản đồ phải chạy tiếp.
6. Xuất bản, bấm F9, chơi thử một trận ở bản trong game.

Thử tự động:

- Không thử trên save thật. Đặt biến môi trường `TUTIEN_USER_DATA` trỏ tới một thư mục tạm rồi chạy `MyriadFates.exe --remote-debugging-port=9333`.
- Trong lúc game đó chạy, trang cũng mở được ở `http://127.0.0.1:38317/` bằng trình duyệt chạy ngầm. User agent phải chứa `Electron/` thì mod thư mục mới được nạp. Cách này tránh chuột thật làm lệch điểm ngắm.
- `document.querySelector('.dt').arena` cho phép điều khiển từ ngoài: `start('pack')`, `useSkill(0)`, `me`, `foes`, `mouse`, `cam`, `scale`, `api`, `perf.read()`.
