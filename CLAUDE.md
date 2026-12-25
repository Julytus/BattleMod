# Xưởng mod Vạn Kiếp Tu Tiên (Myriad Fates)

Thư mục này vừa là bản cài game (Electron), vừa là nơi làm mod. Tác giả mod: Julytus. Chữ trong mod, chú thích, commit và tài liệu viết bằng tiếng Việt; README và chữ trong mod có thêm bản tiếng Anh.

Mod chính là **Quỷ Cốc Dị Dung · Guigu Visuals** (mã `chan_dung`): hình ảnh và giao diện theo phong cách Quỷ Cốc Bát Hoang (QCBH).

## Luôn làm trên bản game mới nhất

Game tự cập nhật, có khi vài lần một ngày, nên bản gói trong `resources/app.asar` gần như luôn cũ. **Trước khi sửa mod và trước khi phát hành**, chạy trong `xuong_chan_dung/`:

```
venv/Scripts/python.exe cap_nhat_game.py --nhanh   # tải bản mới nhất, so các hàm mod dùng
venv/Scripts/python.exe cap_nhat_game.py           # như trên, thêm 10 bài thử trong game ẩn
```

Người dùng thì bấm đúp `cap_nhat_game.bat`. Bản tải về nằm ở `moc_game/ban_game/`, không đụng save hay bản game đang chơi.

| Kết quả | Việc cần làm |
|---|---|
| `HỎNG` | Sửa mod rồi chạy lại. Không phát hành khi còn dòng này |
| `XEM LẠI` | Xem hàm đã đổi có ảnh hưởng tới chỗ mod dùng không, xem ảnh ở `moc_game/anh/`. Ổn thì chạy lại với `--luu` để lấy bản game này làm mốc |
| "Đã lưu mốc mới" | Không phải làm gì |

- **Tài liệu mod của đúng bản đó:** giải nén `moc_game/ban_game/tu-tien-desktop/game/active/mod/template.zip`, đọc `vi_du/docs/` (`api-changes.md` ghi thay đổi, `surface.txt` liệt kê hàm). Đừng dựa vào trí nhớ về API.
- **Khi game lên số bản mới** (như 0.3.5 lên 0.3.6) và mod đã thử đạt: sửa "Thử trên bản …" ở `gop/mod.yaml`, `mods/*/mod.yaml` đã thử, và hai README.

## Nguyên tắc

- **Chỉ làm phần nhìn, không đổi luật.** Không khóa Tỉ thí, không gắn cờ vào kiếp. Tránh `setBalance`, `addContent`, `patchContent`, hook luật; `mod.patch` chỉ dùng cho `hud/` và `map/`.
- **Không sửa file game** (`resources/`, các tệp ở thư mục gốc). Không mở bảng Dev trên kiếp thật, không thử trên save thật.
- **Ưu tiên API chính thức** (`mod.replaceScreen`, `portrait`, `ui.kit`…) hơn `mod.patch`: ít hỏng khi game cập nhật.
- **Giữ mã mod `chan_dung`** và cách rút mặt: khuôn mặt đã lưu trong kiếp nằm dưới mã đó. Bài thử `mat` canh việc này.
- **Hình trích từ QCBH** chỉ chia sẻ trong nhóm kín; giữ dòng ghi chú này trong README và mô tả mod.

## Cấu trúc

| Chỗ | Là gì |
|---|---|
| `xuong_chan_dung/` | Xưởng của Quỷ Cốc Dị Dung và các mod khác |
| `asset/` | Hình quét từ mod Workshop của QCBH (`quet.bat` để quét, `xem.bat` để xem và thêm vào Hình trọn) |
| `luu_tru/dau_truong_dev/` | Mod Đấu trường, có `CLAUDE.md` riêng, đọc file đó trước khi sửa |
| `luu_tru/dau_truong/` | Bản Đấu trường xuất ra để chơi, không sửa tay |
| `git/dau_truong.git` | Kho git của Đấu trường |
| `harness/` | Công cụ và kế hoạch của Đấu trường |
| `mods/` | Thư mục mod của bản cài game. Đang trống; bỏ zip vào đây là game nạp |
| Còn lại (`*.exe`, `*.dll`, `*.pak`, `locales/`, `resources/`) | File game |

### `xuong_chan_dung/`

| Chỗ | Là gì |
|---|---|
| `mods/<mã>/` | **Mã nguồn, sửa ở đây.** Mỗi mod có `mod.yaml`, `main.js`, `tieng_anh.js` (câu dịch) |
| `gop/` | Phần riêng của bản gộp: `mod.yaml` (tên, **số bản phát hành**, tùy chọn), `main.js` (ghép bốn phần), `kho.js` (tải và cất hình), `chuot.js` (chuột phải để lùi), `giao_dien.js` (bảng mực vàng), `nhac.js` (nhắc cập nhật), `moi.json` (một dòng có gì mới, hiện trong thẻ nhắc), `da_phat.json` (bản đã phát, công cụ tự ghi) |
| `goi/gop/` | Bản đóng gói do `gop_mod.py` xuất. Không sửa tay |
| `goi/*.zip` | Bốn mod lẻ kiểu cũ, không còn phát hành |
| `moc_game/` | `moc.json`, `mat.json`: mốc của lần kiểm đạt gần nhất. `anh/`, `thu/`, `ban_game/`: sinh lại được |
| `README.md`, `README.en.md`, `anh/` | README của nhánh phát hành |
| `goc/`, `khuon.json`, `dau_hinh.json`, `do_dau.txt`, `hinh_them/`, `nguoi_co_ten.txt` | Dữ liệu đầu vào cho các công cụ trích và đóng gói |
| `thong_bao/`, `phac/`, `xem_hinh_tron/` | Ảnh thông báo, bản phác, ảnh xem trước |

Các mod trong `mods/`:

| Mã | Phần | Phát hành |
|---|---|---|
| `chan_dung` | Chân dung ghép, màn Nhân vật, góc nhân vật, màn trận | Trong Quỷ Cốc Dị Dung |
| `tao_hinh` | Màn tự chọn mặt, tóc, áo | Trong Quỷ Cốc Dị Dung |
| `hinh_tron` | Kho hình vẽ nguyên người | Trong Quỷ Cốc Dị Dung |
| `dia_diem` | Tranh thành trấn, tông môn, núi rừng | Trong Quỷ Cốc Dị Dung |
| `chi_duong` | Tính đường nhanh nhất và tự làm | Nhánh `chi-duong` |
| `song_nguyet` | Cốt truyện Song Nguyệt, có lồng tiếng. Đọc `SO_DO.md` (chỗ nào để gì, cách thêm cảnh, cách thử) và `cot_truyen/GHI_CHU_TIEP_TUC.md` trước | Nhánh `song-nguyet`: zip là bản 0.2.0 beta, `xuong_chan_dung/` là mã đang làm |

### Công cụ hay dùng

Mỗi tệp có lời hướng dẫn ở đầu, đọc trước khi chạy. Chạy Python bằng `venv/Scripts/python.exe`.

| Việc | Công cụ |
|---|---|
| Lấy bản game mới và kiểm mod | `cap_nhat_game.py` (tải), `kiem_game.py` (kiểm, đọc bản game ở `%APPDATA%`) |
| Thử một kịch bản trong game ẩn | `thu_game.mjs` với `kich_ban_<tên>.mjs`; dòng đầu mỗi kịch bản ghi nó thử gì |
| Thử trên điện thoại giả lập | `thu_dien_thoai.py` |
| Thêm hình vào Hình trọn | `quet_asset.py`, `dua_vao_mod.py`, `them_hinh.py`; bỏ hình: `bo_hinh.py` |
| Chụp lại ảnh README | `kich_ban_anh.mjs` |
| Gộp thành bản phát hành | `gop_mod.py` |

Chạy thử một kịch bản trên bản game mới nhất (Git Bash, trong `xuong_chan_dung/`):

```
APPDATA="$(cygpath -w "$PWD/moc_game/ban_game")" WEB=1 node thu_game.mjs <thư mục ảnh> ./kich_ban_5.mjs
```

Nếu phiên khác cũng đang thử, đặt `CONG_HINH=<cổng khác>` khi chạy `cap_nhat_game.py`, không thì hai bên dùng nhầm máy chủ hình của nhau. Xong thì xóa `moc_game/thu/xong` để lần sau đóng gói lại với cổng thường.

Viết kịch bản mới: đặt tên theo việc (`kich_ban_bang.mjs`), dòng đầu ghi mục đích, in `HỎNG …` khi sai. Muốn chạy ở mỗi lần kiểm thì thêm tên vào `BAI` trong `kiem_game.py`.

## Phát hành Quỷ Cốc Dị Dung

Kho `Julytus/Myriad-Fates-Mod`, nhánh `chan-dung-tao-hinh`. Người chơi cài bằng link raw tới zip trên nhánh này, nên **đẩy lên là phát hành ngay**. Chỉ đẩy khi người dùng bảo.

1. Chạy `cap_nhat_game.py`, không còn `HỎNG`.
2. Nâng `version` trong `gop/mod.yaml`, viết lại `gop/moi.json` cho bản mới (tiếng Việt và tiếng Anh, dưới 200 chữ cái). Đổi mã của phần nào thì nâng cả `mods/<mã>/mod.yaml`.
3. `venv/Scripts/python.exe gop_mod.py`, ra `goi/gop/`.
4. Sửa `README.md` và `README.en.md` cùng lúc: số bản trong bảng, phần mô tả, thêm một dòng ở đầu Lịch sử. Hai bản phải khớp nhau.
5. Clone nhánh vào thư mục tạm (`git clone --depth 1 --branch chan-dung-tao-hinh …`). So README ở đó với bản ở máy trước khi chép đè: bản trên GitHub có thể mới hơn.
6. Nếu `du_lieu/` đổi: đẩy `du_lieu/` **trước**, thành một commit riêng, rồi mới tới hai zip, `ban.json`, README và `anh/`. `ban.json` luôn đẩy cùng commit với hai zip: mod của người chơi đọc nó để nhắc cập nhật. Làm ngược thì người chơi cập nhật sẽ thiếu hình.
7. Tải lại hai zip từ link raw, so mã băm với bản ở máy (link raw có thể trễ vài phút).
8. `venv/Scripts/python.exe gop_mod.py --da-phat` để ghi nhận bản đã phát.

Commit theo mẫu `feat: … (Quỷ Cốc Dị Dung 1.1.1)`, hoặc `fix:`, `docs:`, `chore:`.

Các nhánh khác của kho: `main` và `dau-truong-hoan-thien` là Đấu trường, `chi-duong`, `trainer`. Mỗi nhánh là một mod riêng, đừng gộp nhánh này vào nhánh kia.
