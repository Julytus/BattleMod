#!/usr/bin/env python3
"""Công cụ xuất, kiểm tra và ghép ảnh đối chiếu kho hình/tiếng QCBH cho mod Đấu trường.

Cách dùng:
  python tools/hinh.py                 Xuất toàn bộ các nhóm trong tools/hinh/*.json và cập nhật img/CREDITS.md
  python tools/hinh.py --nhom hoa      Chỉ xuất đúng nhóm 'hoa', KHÔNG đụng img/CREDITS.md
  python tools/hinh.py --credits       Chỉ cập nhật phần QCBH trong img/CREDITS.md
  python tools/hinh.py --kiem          Kiểm tra đầy đủ cấu hình, file xuất, cỡ, dung lượng, gitignore, CREDITS
  python tools/hinh.py --ghep          Tạo ảnh ghép màu và đen trắng trên nền giấy tại ../../harness/data/soi/ghep/
  python tools/hinh.py --nhom hoa --ghep  Chỉ tạo ảnh ghép cho nhóm 'hoa'
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import random
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

# Đường dẫn chuẩn của dự án
ROOT = Path(__file__).resolve().parent.parent
JSON_DIR = ROOT / "tools" / "hinh"
OUT_DIR = ROOT / "img" / "qcbh"
NGOAI_OUT_DIR = ROOT / "img" / "ngoai"
CREDITS_PATH = ROOT / "img" / "CREDITS.md"
GITIGNORE_PATH = ROOT / ".gitignore"
SOI_DIR = ROOT.parent.parent / "harness" / "data" / "soi"
GHEP_DIR = SOI_DIR / "ghep"

# Kho gốc QCBH và nguồn CC0 ngoài (CHỈ ĐỌC)
QCBH_ROOT = Path(os.environ.get("QCBH_DIR", "C:/Users/JulytusChu/Pictures/QCBH_TatCa"))
QCBH_IMG_DIR = QCBH_ROOT / "1_AnhGoc" / "_KhongDuongDan"
QCBH_SND_DIR = QCBH_ROOT / "4_Khac" / "AmThanh" / "sounds" / "effect" / "jineng"
NGOAI_SRC_DIR = Path(os.environ.get("NGOAI_DIR", str(ROOT.parent.parent / "harness" / "data" / "nguon_ngoai")))

# Thông tin nguồn CC0 ngoài theo NGUON.md để ghi img/CREDITS.md
NGOAI_CREDITS_INFO = [
    ("unity_", "VFX image sequences and flipbooks", "Unity Labs Paris (Thomas Iché)", "https://unity.com/blog/engine-platform/free-vfx-image-sequences-flipbooks", "CC0"),
    ("kparticle", "Particle Pack", "Kenney", "https://kenney.nl/assets/particle-pack", "CC0"),
    ("ksmoke", "Smoke Particles", "Kenney", "https://kenney.nl/assets/smoke-particles", "CC0"),
    ("nature", "Nature Magic Effect", "", "https://opengameart.org/content/nature-magic-effect", "CC0"),
    ("spell2d", "2D Spell Effects", "", "https://opengameart.org/content/2d-spell-effects", "CC0"),
    ("brush", "~100 grunge brushstrokes and splatters set", "", "https://opengameart.org/content/100-grunge-brushstrokes-and-splatters-set", "CC0"),
]

# Danh mục bắt buộc của 10 hệ và các nhóm
HE_LIST = ["kim", "moc", "thuy", "hoa", "tho", "loi", "bang", "phong", "am", "vo_sac"]
TEN_HE = {
    "kim": "Kim (Ánh thép, mảnh kim loại, vàng đậm)",
    "moc": "Mộc (Lá trúc, dây leo, phấn hoa)",
    "thuy": "Thủy (Nét nước mực, bọt, vũng loang)",
    "hoa": "Hỏa (Lửa nhiều khung, tàn tro, cháy sém)",
    "tho": "Thổ (Đá vỡ, bụi, nứt đất)",
    "loi": "Lôi (Tia tím, chớp, vết cháy nhánh)",
    "bang": "Băng (Tinh thể, sương, băng loang)",
    "phong": "Phong (Nét gió cong, lá cuốn, vệt quét)",
    "am": "Âm (Khói đen tím, hồn, bóng loang)",
    "vo_sac": "Vô sắc (Mực thuần, chân khí, vết mực)",
    "chung": "Chung (Vòng trận, khói mực, vệt chém, xích, bùa)",
}
VAI_TRO_BAT_BUOC = ["dan", "vet", "no", "manh", "khoi", "nen"]
NHAN_VAI_TRO = {
    "dan": "Đạn",
    "vet": "Vệt",
    "no": "Nổ",
    "manh": "Mảnh",
    "khoi": "Khói",
    "nen": "Vết đất",
}
NHOM_BAT_BUOC = HE_LIST + ["chung", "tieng"]

# Ngưỡng kiểm định theo Phase 13
MAX_SINGLE_PX = 512
MAX_SHEET_PX = 1024
MAX_IMG_BYTES = 150 * 1024
MAX_SND_BYTES = 60 * 1024
MAX_SND_TOTAL_BYTES = 2 * 1024 * 1024
MAX_ALL_TOTAL_BYTES = 6 * 1024 * 1024
MIN_SND_COUNT = 30

# Mốc đánh dấu riêng cho phần QCBH trong img/CREDITS.md (giữ nguyên toàn bộ phần trên)
CREDITS_START = "<!-- QCBH_BAT_DAU -->"
CREDITS_END = "<!-- QCBH_KET_THUC -->"

# Bộ nhớ đệm chỉ mục ảnh gốc trong QCBH
_IMG_INDEX: dict[str, Path] | None = None


def build_img_index() -> dict[str, Path]:
    """Lập chỉ mục tên file PNG trong toàn bộ 1_AnhGoc và 2_HinhGhep (chỉ đọc)."""
    global _IMG_INDEX
    if _IMG_INDEX is not None:
        return _IMG_INDEX
    index: dict[str, Path] = {}
    for sub in ("1_AnhGoc", "2_HinhGhep"):
        base = QCBH_ROOT / sub
        if not base.exists():
            continue
        for root_str, _, files in os.walk(base):
            root_p = Path(root_str)
            for fname in files:
                if fname.lower().endswith(".png"):
                    p = root_p / fname
                    rel_qcbh = p.relative_to(QCBH_ROOT).as_posix()
                    index[rel_qcbh] = p
                    index.setdefault(fname, p)
                    index.setdefault(fname.lower(), p)
    _IMG_INDEX = index
    return index


def tim_anh_goc(ten_goc: str) -> Path | None:
    """Tìm file PNG theo đường dẫn từ QCBH_TatCa, từ 1_AnhGoc, trong _KhongDuongDan, rồi mới quét chỉ mục."""
    p_qcbh = QCBH_ROOT / ten_goc
    if p_qcbh.is_file():
        return p_qcbh
    p_anhgoc = QCBH_ROOT / "1_AnhGoc" / ten_goc
    if p_anhgoc.is_file():
        return p_anhgoc
    p_direct = QCBH_IMG_DIR / ten_goc
    if p_direct.is_file():
        return p_direct
    if ten_goc and "/" not in ten_goc and "\\" not in ten_goc:
        p_letter = QCBH_IMG_DIR / ten_goc[0].upper() / ten_goc
        if p_letter.is_file():
            return p_letter
    idx = build_img_index()
    return idx.get(ten_goc) or idx.get(ten_goc.lower())


def tim_tieng_goc(ten_goc: str) -> Path | None:
    """Tìm file âm thanh trong kho jineng của QCBH."""
    p = QCBH_SND_DIR / ten_goc
    return p if p.is_file() else None


def tim_anh_ngoai(ten_goc: str) -> Path | None:
    """Tìm file hình CC0 (hỗ trợ .png, .tga, .webp, .jpg) trong nguon_ngoai."""
    p = NGOAI_SRC_DIR / ten_goc
    return p if p.is_file() else None


def thu_muc_xuat_muc(nhom: str, muc: dict[str, Any]) -> Path:
    """Trả về thư mục xuất: img/ngoai/<nhóm> cho nguồn CC0 ngoài, img/qcbh/<nhóm> cho QCBH."""
    if muc.get("nguon") == "ngoai":
        return NGOAI_OUT_DIR / nhom
    return OUT_DIR / nhom


def tim_cac_anh_nguon(muc: dict[str, Any]) -> list[tuple[str, Path | None]]:
    """Trả về danh sách (tên_gốc, Path | None) hỗ trợ goc là chuỗi hoặc danh sách khung rời."""
    goc = muc["goc"]
    ds = goc if isinstance(goc, list) else [goc]
    la_ngoai = muc.get("nguon") == "ngoai"
    return [(g, tim_anh_ngoai(g) if la_ngoai else tim_anh_goc(g)) for g in ds]


def parse_hex(color: str) -> tuple[int, int, int]:
    """Đổi chuỗi màu '#rrggbb' sang bộ (r, g, b)."""
    c = color.strip().lstrip("#")
    if len(c) == 3:
        c = "".join(ch * 2 for ch in c)
    return int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16)


def doc_json_nhom(nhom: str) -> dict[str, Any]:
    """Đọc file JSON cấu hình của một nhóm."""
    path = JSON_DIR / f"{nhom}.json"
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def danh_sach_nhom_hien_co() -> list[str]:
    """Liệt kê tất cả tên nhóm có file JSON trong tools/hinh/."""
    if not JSON_DIR.exists():
        return []
    return sorted(p.stem for p in JSON_DIR.glob("*.json"))


def chuan_ten_file_anh(ten: str) -> str:
    """Đảm bảo tên file đích kết thúc bằng .webp."""
    return ten if ten.endswith(".webp") else f"{ten}.webp"


def chuan_ten_file_tieng(ten: str) -> str:
    """Đảm bảo tên file tiếng đích kết thúc bằng .ogg."""
    return ten if ten.endswith(".ogg") else f"{ten}.ogg"


def kiem_tra_nen_den(img: Image.Image) -> bool:
    """Ước lượng ảnh có phải nền đen đặc (không trong suốt ở 4 góc) hay không."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    corners = [
        rgba.getpixel((0, 0)),
        rgba.getpixel((w - 1, 0)),
        rgba.getpixel((0, h - 1)),
        rgba.getpixel((w - 1, h - 1)),
    ]
    dark_opaque = sum(1 for r, g, b, a in corners if a > 220 and max(r, g, b) < 28)
    return dark_opaque >= 3


def xu_ly_mau_anh(img: Image.Image, muc: dict[str, Any]) -> Image.Image:
    """Xử lý tách nền, chỉnh màu hoặc tạo chất liệu thủy mặc đọc rõ trên nền giấy sáng (dùng phép C-native của Pillow)."""
    rgba = img.convert("RGBA")
    che_do = muc.get("che_do", "goc")

    if che_do == "goc":
        return rgba

    r_ch, g_ch, b_ch, a_ch = rgba.split()

    if che_do in ("den_alpha", "den_alpha_dam"):
        # Tách nền đen sang alpha bằng bảng tra LUT, tăng bão hòa và kéo đậm để không cháy trắng trên giấy
        nguong = float(muc.get("nguong", 0.05))
        gamma_a = float(muc.get("gamma_a", 0.85))
        do_dam = float(muc.get("do_dam", 0.72 if che_do == "den_alpha_dam" else 0.92))
        bao_hoa = float(muc.get("bao_hoa", 1.25 if che_do == "den_alpha_dam" else 1.05))
        co_alpha_san = not kiem_tra_nen_den(rgba)

        peak = ImageChops.lighter(ImageChops.lighter(r_ch, g_ch), b_ch)
        lut_a = [
            0 if (i / 255.0) <= nguong else min(255, int((((i / 255.0) - nguong) / max(1e-5, 1.0 - nguong)) ** gamma_a * 255))
            for i in range(256)
        ]
        a_lum = peak.point(lut_a)
        a_new = ImageChops.multiply(a_lum, a_ch) if co_alpha_san else a_lum

        rgb = Image.merge("RGB", (r_ch, g_ch, b_ch))
        rgb = ImageEnhance.Color(rgb).enhance(bao_hoa)
        rgb = ImageEnhance.Brightness(rgb).enhance(do_dam)
        rgb = ImageEnhance.Contrast(rgb).enhance(1.15 if che_do == "den_alpha_dam" else 1.05)
        res = rgb.convert("RGBA")
        res.putalpha(a_new)
        return res

    if che_do in ("nhuom", "muc"):
        # Nhuộm theo dải đậm -> sáng (-> lõi) bằng ImageOps.colorize tốc độ C-native
        nguong = float(muc.get("nguong", 0.05))
        gamma_a = float(muc.get("gamma_a", 0.80))
        mau_dam = parse_hex(muc.get("mau_dam", "#1b1917"))
        mau_sang = parse_hex(muc.get("mau_sang", "#4a453e" if che_do == "muc" else "#7a7060"))
        mau_loi = parse_hex(muc["mau_loi"]) if "mau_loi" in muc else None
        dung_alpha_goc = bool(muc.get("dung_alpha_goc", not kiem_tra_nen_den(rgba)))
        dao_chieu = bool(muc.get("dao_mau", False))
        he_so_alpha = float(muc.get("he_so_alpha", 1.15))

        lut_boost = [min(255, int(((i / 255.0) ** 0.85) * he_so_alpha * 255)) for i in range(256)]

        if dung_alpha_goc:
            a_out = a_ch.point(lut_boost)
            t_ch = rgba.convert("L")
        else:
            peak = ImageChops.lighter(ImageChops.lighter(r_ch, g_ch), b_ch)
            lut_peak = [
                0 if (i / 255.0) <= nguong else min(255, int((((i / 255.0) - nguong) / max(1e-5, 1.0 - nguong)) ** gamma_a * 255))
                for i in range(256)
            ]
            a_lum = peak.point(lut_peak)
            a_out = ImageChops.multiply(a_lum, a_ch).point(lut_boost)
            t_ch = a_lum

        if dao_chieu:
            t_ch = ImageOps.invert(t_ch)

        if mau_loi is not None:
            rgb = ImageOps.colorize(t_ch, black=mau_dam, mid=mau_sang, white=mau_loi, midpoint=165)
        else:
            rgb = ImageOps.colorize(t_ch, black=mau_dam, white=mau_sang)

        res = rgb.convert("RGBA")
        res.putalpha(a_out)
        return res

    if che_do == "nen_giay_alpha":
        # Tách nền giấy sáng (trắng/ngà) thành trong suốt: điểm càng tối càng đục, hợp tranh lầu các/thủy mặc
        nguong_sang = float(muc.get("nguong_sang", 0.90))
        gamma_a = float(muc.get("gamma_a", 0.75))
        do_dam = float(muc.get("do_dam", 0.92))
        bao_hoa = float(muc.get("bao_hoa", 1.15))
        gray = rgba.convert("L")
        lut_a = []
        for i in range(256):
            v = i / 255.0
            if v >= nguong_sang:
                lut_a.append(0)
            else:
                t = (nguong_sang - v) / max(1e-5, nguong_sang)
                lut_a.append(min(255, int((t ** gamma_a) * 255)))
        a_paper = gray.point(lut_a)
        a_out = ImageChops.multiply(a_paper, a_ch)
        rgb = Image.merge("RGB", (r_ch, g_ch, b_ch))
        rgb = ImageEnhance.Brightness(rgb).enhance(do_dam)
        rgb = ImageEnhance.Color(rgb).enhance(bao_hoa)
        res = rgb.convert("RGBA")
        res.putalpha(a_out)
        return res

    if che_do == "dam_hoa":
        # Giữ màu gốc nhưng kéo tối và tăng tương phản/bão hòa để nổi trên giấy sáng
        do_dam = float(muc.get("do_dam", 0.78))
        bao_hoa = float(muc.get("bao_hoa", 1.2))
        tuong_phan = float(muc.get("tuong_phan", 1.15))
        rgb = Image.merge("RGB", (r_ch, g_ch, b_ch))
        rgb = ImageEnhance.Brightness(rgb).enhance(do_dam)
        rgb = ImageEnhance.Color(rgb).enhance(bao_hoa)
        rgb = ImageEnhance.Contrast(rgb).enhance(tuong_phan)
        nr, ng, nb = rgb.split()
        return Image.merge("RGBA", (nr, ng, nb, a_ch))

    raise ValueError(f"Chế độ xử lý ảnh không hợp lệ: {che_do}")


def tu_cat_vien(img: Image.Image, le: int = 4, nguong_alpha: int = 8) -> Image.Image:
    """Cắt bỏ phần viền trong suốt thừa quanh hình đơn, giữ lại khoảng lề nhỏ."""
    alpha = img.getchannel("A")
    mask = alpha.point(lambda p: 255 if p > nguong_alpha else 0)
    bbox = mask.getbbox()
    if not bbox:
        return img
    x0 = max(0, bbox[0] - le)
    y0 = max(0, bbox[1] - le)
    x1 = min(img.width, bbox[2] + le)
    y1 = min(img.height, bbox[3] + le)
    return img.crop((x0, y0, x1, y1))


def dinh_co_anh(img: Image.Image, co: Any, khung: list[int], nhan: str = "") -> Image.Image:
    """Thu phóng ảnh về đúng cỡ mong muốn, KHÔNG phóng to quá cỡ gốc và bảo đảm chia hết cho [cột, hàng]."""
    cols, rows = int(khung[0]), int(khung[1])
    is_sheet = cols * rows > 1
    max_px = MAX_SHEET_PX if is_sheet else MAX_SINGLE_PX

    w, h = img.size
    if co is None:
        target_w, target_h = w, h
        if max(target_w, target_h) > max_px:
            scale = max_px / max(target_w, target_h)
            target_w = max(cols, int(round(target_w * scale)))
            target_h = max(rows, int(round(target_h * scale)))
    elif isinstance(co, int):
        lim = min(co, max_px)
        if lim > max(w, h):
            print(f"  ! Cảnh báo [{nhan}]: cỡ yêu cầu {co}px vượt cỡ gốc {w}x{h}, giữ cỡ gốc.", flush=True)
            target_w, target_h = w, h
        else:
            scale = lim / max(w, h)
            target_w = max(cols, int(round(w * scale)))
            target_h = max(rows, int(round(h * scale)))
    elif isinstance(co, list) and len(co) == 2:
        req_w, req_h = int(co[0]), int(co[1])
        target_w = min(req_w, max_px)
        target_h = min(req_h, max_px)
        if target_w > w or target_h > h:
            print(f"  ! Cảnh báo [{nhan}]: cỡ yêu cầu {req_w}x{req_h} vượt cỡ gốc {w}x{h}, kẹp về tối đa {min(target_w, w)}x{min(target_h, h)}.", flush=True)
            target_w = min(target_w, w)
            target_h = min(target_h, h)
    else:
        raise ValueError(f"Trường 'co' không hợp lệ: {co}")

    if is_sheet:
        # Bảng khung phải chia hết cho số cột và hàng để cắt frame chính xác tuyệt đối
        target_w = max(cols, (target_w // cols) * cols)
        target_h = max(rows, (target_h // rows) * rows)

    if (target_w, target_h) != (w, h):
        img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
    return img


def ghep_khung_roi(paths: list[Path], cols: int, rows: int, muc: dict[str, Any]) -> Image.Image:
    """Ghép danh sách ảnh rời thành bảng khung cols×rows, căn theo tâm hoặc gốc đáy giữa."""
    imgs = [Image.open(p).convert("RGBA") for p in paths]
    if muc.get("tu_cat_tung_khung", False):
        imgs = [tu_cat_vien(im, le=int(muc.get("le", 4))) for im in imgs]
    le_ghep = int(muc.get("le_ghep", 8))
    max_w = max(im.width for im in imgs) + le_ghep * 2
    max_h = max(im.height for im in imgs) + le_ghep * 2
    # Nếu khai co_o_vuong: true thì các ô dùng cỡ hình vuông
    if muc.get("o_vuong", False):
        side = max(max_w, max_h)
        max_w = max_h = side
    can_goc = muc.get("can_goc", "giua")
    sheet = Image.new("RGBA", (max_w * cols, max_h * rows), (0, 0, 0, 0))
    for i, im in enumerate(imgs[: cols * rows]):
        r, c = divmod(i, cols)
        ox, oy = c * max_w, r * max_h
        if can_goc == "day_giua":
            px = ox + (max_w - im.width) // 2
            py = oy + max_h - le_ghep - im.height
        else:
            px = ox + (max_w - im.width) // 2
            py = oy + (max_h - im.height) // 2
        sheet.paste(im, (px, py), im)
    return sheet


def chon_bot_khung(img: Image.Image, khung_goc: list[int], khung_dich: list[int], muc: dict[str, Any]) -> Image.Image:
    """Lấy bớt khung cách đều từ bảng khung gốc lớn (ví dụ 8×8 → 4×4) để giữ mỗi khung đủ nét."""
    gc, gr = int(khung_goc[0]), int(khung_goc[1])
    dc, dr = int(khung_dich[0]), int(khung_dich[1])
    fw, fh = img.width // gc, img.height // gr
    total_g = gc * gr
    total_d = dc * dr
    dau = int(muc.get("khung_goc_dau", 0))
    cuoi = int(muc.get("khung_goc_cuoi", total_g - 1))
    if "chon_khung" in muc:
        idxs = [int(v) for v in muc["chon_khung"]][:total_d]
    elif total_d == 1:
        idxs = [dau]
    else:
        idxs = [int(round(dau + i * (cuoi - dau) / (total_d - 1))) for i in range(total_d)]
    sheet = Image.new("RGBA", (fw * dc, fh * dr), (0, 0, 0, 0))
    for i, src_idx in enumerate(idxs):
        sr, sc = divmod(src_idx, gc)
        cell = img.crop((sc * fw, sr * fh, (sc + 1) * fw, (sr + 1) * fh))
        tr, tc = divmod(i, dc)
        sheet.paste(cell, (tc * fw, tr * fh))
    return sheet


def khu_xanh_duong_thanh_la(img: Image.Image) -> Image.Image:
    """Chuyển sắc xanh dương gắt (ví dụ viên ngọc xanh trong nature/) sang sắc xanh lá-vàng đồng bộ hệ Mộc."""
    rgba = img.convert("RGBA")
    px = list(rgba.get_flattened_data())
    out = []
    for r, g, b, a in px:
        if a > 0 and b > g + 18 and b > r + 25:
            # Đổi điểm xanh dương thành xanh lục sáng ngả vàng chồi non
            nr = min(255, int(r * 0.6 + b * 0.48))
            ng = min(255, int(max(g, b * 0.88)))
            nb = min(255, int(r * 0.4 + g * 0.25))
            out.append((nr, ng, nb, a))
        else:
            out.append((r, g, b, a))
    res = Image.new("RGBA", rgba.size)
    res.putdata(out)
    return res


def xuat_mot_anh(nhom: str, muc: dict[str, Any]) -> Path:
    """Xử lý và xuất một hình WebP từ cấu hình mục (hỗ trợ cả nguồn QCBH và nguồn CC0 ngoài)."""
    nguon_pairs = tim_cac_anh_nguon(muc)
    thieu = [g for g, p in nguon_pairs if p is None]
    if thieu:
        raise FileNotFoundError(f"[{nhom}] Không tìm thấy ảnh gốc: {', '.join(thieu)}")

    khung = muc.get("khung", [1, 1])
    cols, rows = int(khung[0]), int(khung[1])

    if len(nguon_pairs) > 1:
        img = ghep_khung_roi([p for _, p in nguon_pairs if p is not None], cols, rows, muc)
    else:
        src = nguon_pairs[0][1]
        assert src is not None
        with Image.open(src) as raw:
            img = raw.convert("RGBA")

    # Cắt vùng [x, y, w, h] nếu có khai báo
    cat = muc.get("cat")
    if cat is not None:
        x, y, cw, ch = [int(v) for v in cat]
        img = img.crop((x, y, x + cw, y + ch))

    # Lấy bớt khung từ bảng khung gốc lớn nếu có khai khung_goc
    if "khung_goc" in muc:
        img = chon_bot_khung(img, muc["khung_goc"], [cols, rows], muc)

    # Khử sắc xanh dương (nếu có) trước khi xử lý màu
    if muc.get("khu_xanh_duong", False):
        img = khu_xanh_duong_thanh_la(img)

    # Lật và xoay
    lat = muc.get("lat")
    if lat == "ngang":
        img = img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    elif lat == "doc":
        img = img.transpose(Image.Transpose.FLIP_TOP_BOTTOM)

    xoay = float(muc.get("xoay", 0))
    if xoay:
        if xoay == 90:
            img = img.transpose(Image.Transpose.ROTATE_90)
        elif xoay == 180:
            img = img.transpose(Image.Transpose.ROTATE_180)
        elif xoay == 270 or xoay == -90:
            img = img.transpose(Image.Transpose.ROTATE_270)
        else:
            img = img.rotate(xoay, resample=Image.Resampling.BICUBIC, expand=True)

    # Xử lý màu / tách nền cho nền giấy sáng
    img = xu_ly_mau_anh(img, muc)

    # Tự cắt viền thừa (chỉ áp cho ảnh đơn)
    if muc.get("tu_cat", False) and cols * rows == 1:
        img = tu_cat_vien(img, le=int(muc.get("le", 4)))

    # Làm mờ dần mép 4 cạnh (vignette elip) cho hình lầu các / sương ảo không bị lộ khung vuông
    mep_mo = float(muc.get("mep_mo", 0))
    if mep_mo > 0:
        w_m, h_m = img.size
        mask_v = Image.new("L", (w_m, h_m), 0)
        # Vẽ mặt nạ elip đặc ở giữa rồi làm mờ Gaussian để chuyển mượt ra mép
        pad_x = max(2, int(w_m * mep_mo))
        pad_y = max(2, int(h_m * mep_mo))
        dr_m = ImageDraw.Draw(mask_v)
        dr_m.ellipse((pad_x, pad_y, w_m - pad_x, h_m - pad_y), fill=255)
        blur_r = max(4.0, min(w_m, h_m) * mep_mo * 0.55)
        mask_v = mask_v.filter(ImageFilter.GaussianBlur(radius=blur_r))
        img.putalpha(ImageChops.multiply(img.getchannel("A"), mask_v))

    # Thêm viền bóng nhẹ nếu yêu cầu (tăng độ rõ trên giấy sáng)
    if muc.get("vien_toi"):
        blur_r = float(muc.get("vien_toi_ban_kinh", 2.0))
        mau_v = parse_hex(muc.get("vien_toi_mau", "#1e1a16"))
        alpha_v = float(muc.get("vien_toi_alpha", 0.55))
        a_src = img.getchannel("A")
        a_blur = a_src.filter(ImageFilter.GaussianBlur(radius=blur_r))
        a_scaled = a_blur.point(lambda p: min(255, int(p * alpha_v)))
        shadow = Image.new("RGBA", img.size, (mau_v[0], mau_v[1], mau_v[2], 0))
        shadow.putalpha(a_scaled)
        img = Image.alpha_composite(shadow, img)

    # Thu phóng đúng kích thước (không phóng to quá cỡ gốc)
    img = dinh_co_anh(img, muc.get("co"), [cols, rows], nhan=f"{nhom}/{muc['ten']}")

    # Lưu WebP tất định vào img/ngoai/<nhóm> (CC0) hoặc img/qcbh/<nhóm> (QCBH)
    out_dir = thu_muc_xuat_muc(nhom, muc)
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / chuan_ten_file_anh(muc["ten"])

    q_start = int(muc.get("chat_luong", 85))
    cac_muc_q = [q for q in [q_start, 78, 70, 62, 54, 45, 36] if q <= q_start]
    for q in cac_muc_q:
        img.save(out_path, format="WEBP", quality=q, method=4, lossless=False)
        if out_path.stat().st_size <= MAX_IMG_BYTES:
            break

    return out_path


def do_am_luong_wav(src: Path, cat_s: list[float] | None) -> tuple[float, float]:
    """Đo mean_volume và max_volume (dB) bằng ffmpeg volumedetect."""
    cmd = ["ffmpeg", "-hide_banner", "-v", "info"]
    if cat_s is not None:
        cmd += ["-ss", f"{cat_s[0]:.3f}", "-t", f"{cat_s[1]:.3f}"]
    cmd += ["-i", str(src), "-ac", "1", "-af", "volumedetect", "-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    stderr = res.stderr
    m_mean = re.search(r"mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", stderr)
    m_max = re.search(r"max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", stderr)
    mean_db = float(m_mean.group(1)) if m_mean else -20.0
    max_db = float(m_max.group(1)) if m_max else -1.0
    return mean_db, max_db


def xuat_mot_tieng(muc: dict[str, Any]) -> Path:
    """Chuẩn hóa âm lượng đồng đều, chuyển mono và nén OGG Opus dưới 60 KB (tất định)."""
    src = tim_tieng_goc(muc["goc"])
    if src is None:
        raise FileNotFoundError(f"[tieng] Không tìm thấy tiếng gốc: {muc['goc']}")

    out_dir = OUT_DIR / "tieng"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / chuan_ten_file_tieng(muc["ten"])

    cat_s = muc.get("cat_s")
    target_mean = float(muc.get("muc_db", -17.0))
    mean_db, max_db = do_am_luong_wav(src, cat_s)

    # Tính mức bù để mean_volume tiến về target_mean, không để peak vượt quá -1.0 dB
    gain = target_mean - mean_db
    # Giới hạn gain tránh khuếch đại nhiễu nền hoặc quá gắt
    gain = max(-18.0, min(18.0, gain))
    if max_db + gain > -1.0:
        # Nếu peak cao hơn -1 dB, cho phép nén nhẹ bằng alimiter nhưng không đẩy quá +6 dB vượt peak
        gain = min(gain, -1.0 - max_db + 3.0)

    fade_out = float(muc.get("tat_dan", 0.04))
    filters = [
        f"volume={gain:.2f}dB",
        "alimiter=limit=0.89:attack=2:release=40:level=false",
    ]
    if cat_s is not None and fade_out > 0 and cat_s[1] > fade_out + 0.05:
        st = max(0.0, cat_s[1] - fade_out)
        filters.append(f"afade=t=out:st={st:.3f}:d={fade_out:.3f}")

    af_str = ",".join(filters)

    # Thử các mức bitrate cố định để luôn dưới 60 KB và đầu ra hoàn toàn tất định
    for br in ["40k", "32k", "24k", "16k"]:
        cmd = ["ffmpeg", "-y", "-hide_banner", "-v", "error"]
        if cat_s is not None:
            cmd += ["-ss", f"{cat_s[0]:.3f}", "-t", f"{cat_s[1]:.3f}"]
        cmd += [
            "-i", str(src),
            "-vn",
            "-ac", "1",
            "-ar", "48000",
            "-af", af_str,
            "-c:a", "libopus",
            "-b:a", br,
            "-vbr", "off",
            "-application", "audio",
            "-map_metadata", "-1",
            "-fflags", "+bitexact",
            "-serial_offset", "1",
            str(out_path),
        ]
        subprocess.run(cmd, check=True)
        if out_path.stat().st_size <= MAX_SND_BYTES:
            break

    return out_path


def xuat_nhom(nhom: str) -> list[Path]:
    """Xuất toàn bộ tài nguyên của một nhóm và dọn file cũ không còn trong JSON ở cả qcbh và ngoai."""
    cfg = doc_json_nhom(nhom)
    danh_sach_xuat: list[Path] = []
    hop_le_qcbh: set[str] = set()
    hop_le_ngoai: set[str] = set()

    if nhom == "tieng":
        for muc in cfg.get("muc", []):
            p = xuat_mot_tieng(muc)
            danh_sach_xuat.append(p)
            hop_le_qcbh.add(p.name)
    else:
        for muc in cfg.get("muc", []):
            p = xuat_mot_anh(nhom, muc)
            danh_sach_xuat.append(p)
            if muc.get("nguon") == "ngoai":
                hop_le_ngoai.add(p.name)
            else:
                hop_le_qcbh.add(p.name)

    # Dọn file cũ không còn khai báo trong JSON ở cả hai thư mục xuất
    for thu_muc, tap_hop_le in ((OUT_DIR / nhom, hop_le_qcbh), (NGOAI_OUT_DIR / nhom, hop_le_ngoai)):
        if thu_muc.exists():
            for f in thu_muc.iterdir():
                if f.is_file() and f.name not in tap_hop_le:
                    f.unlink()
            if not any(thu_muc.iterdir()):
                thu_muc.rmdir()

    return danh_sach_xuat


def tra_nguon_ngoai(rel_path: str) -> tuple[str, str, str, str]:
    """Tra tên bộ, tác giả, trang gốc và giấy phép CC0 từ đường dẫn trong nguon_ngoai."""
    first = rel_path.split("/")[0]
    for pre, ten_bo, tac_gia, url, gp in NGOAI_CREDITS_INFO:
        if first.startswith(pre):
            return ten_bo, tac_gia, url, gp
    return first, "", "", "CC0"


def cap_nhat_credits() -> None:
    """Cập nhật phần hình CC0 ngoài (img/ngoai/) và phần QCBH (img/qcbh/) trong img/CREDITS.md, giữ nguyên phần gốc."""
    goc = CREDITS_PATH.read_text(encoding="utf-8") if CREDITS_PATH.exists() else ""
    if CREDITS_START in goc and CREDITS_END in goc:
        dau = goc.split(CREDITS_START)[0].rstrip()
        cuoi = goc.split(CREDITS_END, 1)[1].lstrip()
    else:
        dau = goc.rstrip()
        cuoi = ""

    dong: list[str] = [CREDITS_START, ""]

    cac_nhom = danh_sach_nhom_hien_co()

    # 1. Phần hình CC0 ngoài (img/ngoai/) — được phép commit
    ngoai_theo_bo: dict[tuple[str, str, str, str], list[str]] = {}
    for nhom in cac_nhom:
        if nhom == "tieng":
            continue
        cfg = doc_json_nhom(nhom)
        for m in cfg.get("muc", []):
            if m.get("nguon") == "ngoai":
                g_first = m["goc"][0] if isinstance(m["goc"], list) else m["goc"]
                info = tra_nguon_ngoai(g_first)
                ngoai_theo_bo.setdefault(info, []).append(f"`ngoai/{nhom}/{m['ten']}.webp`")

    if ngoai_theo_bo:
        dong.append("## Kho hình ngoài (`img/ngoai/`, giấy phép CC0)")
        dong.append("")
        dong.append("Các hình dưới đây có giấy phép **CC0** (dùng, sửa, phát hành được), được xuất tự động bởi `tools/hinh.py` từ nguồn ngoài:")
        dong.append("")
        for (ten_bo, tac_gia, url, gp), ds_file in sorted(ngoai_theo_bo.items()):
            tg = f" — {tac_gia}" if tac_gia else ""
            dong.append(f"- {', '.join(ds_file)}: \"{ten_bo}\"{tg}, {url}, giấy phép {gp}.")
        dong.append("")

    # 2. Phần QCBH (img/qcbh/) — chưa có giấy phép, chỉ dùng riêng
    dong.extend([
        "## Kho hình và tiếng QCBH (`img/qcbh/`)",
        "",
        "> **Lưu ý bản quyền:** Toàn bộ hình và tiếng trong `img/qcbh/` được trích xuất từ bộ `QCBH_TatCa` (tài nguyên trích từ game khác), **chưa có giấy phép**, **chỉ dùng riêng trên máy cá nhân**, không phát hành công khai và không đẩy lên GitHub (`img/qcbh/` đã nằm trong `.gitignore`).",
        "",
        "Danh sách sinh tự động bởi `python tools/hinh.py --credits` từ `tools/hinh/*.json`:",
        "",
    ])

    for nhom in cac_nhom:
        cfg = doc_json_nhom(nhom)
        muc_list = cfg.get("muc", [])
        if not muc_list:
            continue
        if nhom == "tieng":
            nguon_tom_tat = sorted({Path(m["goc"]).parent.as_posix() for m in muc_list})
            dong.append(
                f"- `qcbh/tieng/*` ({len(muc_list)} file): chuẩn hóa từ `4_Khac/AmThanh/sounds/effect/jineng/{{{', '.join(nguon_tom_tat)}}}`."
            )
        else:
            qcbh_list = [m for m in muc_list if m.get("nguon") != "ngoai"]
            if not qcbh_list:
                continue
            goc_list = [f"`{m['ten']}`←`{Path(m['goc'][0] if isinstance(m['goc'], list) else m['goc']).name}`" for m in qcbh_list]
            dong.append(f"- `qcbh/{nhom}/*` ({len(qcbh_list)} hình): " + ", ".join(goc_list) + ".")

    dong.append("")
    dong.append(CREDITS_END)

    ket_qua = dau + "\n\n" + "\n".join(dong) + ("\n\n" + cuoi if cuoi else "\n")
    # Giữ chuẩn LF (\n) để git diff chỉ hiện đúng phần thêm mới
    ket_qua = ket_qua.replace("\r\n", "\n")
    with CREDITS_PATH.open("w", encoding="utf-8", newline="\n") as f:
        f.write(ket_qua)


def kiem_tra_mono_ogg(path: Path) -> tuple[bool, str]:
    """Dùng ffprobe kiểm tra số kênh của file âm thanh."""
    cmd = [
        "ffprobe", "-v", "error",
        "-select_streams", "a:0",
        "-show_entries", "stream=channels,codec_name,duration",
        "-of", "json",
        str(path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        return False, "ffprobe đọc thất bại"
    try:
        info = json.loads(res.stdout)
        st = info["streams"][0]
        ch = int(st.get("channels", 0))
        if ch != 1:
            return False, f"số kênh = {ch} (phải là 1 / mono)"
        return True, f"mono, {st.get('codec_name')}, {float(st.get('duration', 0)):.2f}s"
    except Exception as exc:
        return False, f"lỗi phân tích ffprobe: {exc}"


def phan_tich_bang_khung(rgba: Image.Image, cols: int, rows: int) -> list[dict[str, Any]]:
    """Phân tích từng ô trong bảng khung: kiểm tra rỗng và chạm mép (>4% điểm trên một mép có alpha > 60)."""
    fw = rgba.width // cols
    fh = rgba.height // rows
    alpha = rgba.getchannel("A")
    ket_qua: list[dict[str, Any]] = []
    idx = 0
    for r in range(rows):
        for c in range(cols):
            cell_a = alpha.crop((c * fw, r * fh, (c + 1) * fw, (r + 1) * fh))
            hist = cell_a.histogram()
            # Khung có dưới 12 điểm với alpha > 20 coi như khung rỗng
            co_hinh = sum(hist[21:]) >= 12
            rong = not co_hinh

            # Kiểm tra 4 mép: trên, dưới, trái, phải
            top_px = list(cell_a.crop((0, 0, fw, 1)).get_flattened_data())
            bot_px = list(cell_a.crop((0, fh - 1, fw, fh)).get_flattened_data())
            left_px = list(cell_a.crop((0, 0, 1, fh)).get_flattened_data())
            right_px = list(cell_a.crop((fw - 1, 0, fw, fh)).get_flattened_data())

            ty_le = {
                "tren": sum(1 for v in top_px if v > 60) / max(1, fw),
                "duoi": sum(1 for v in bot_px if v > 60) / max(1, fw),
                "trai": sum(1 for v in left_px if v > 60) / max(1, fh),
                "phai": sum(1 for v in right_px if v > 60) / max(1, fh),
            }
            cham_mep = any(t > 0.04 for t in ty_le.values())
            ket_qua.append({"idx": idx, "r": r, "c": c, "rong": rong, "cham_mep": cham_mep, "ty_le": ty_le})
            idx += 1
    return ket_qua


def kiem_tra_bang_khung(rgba: Image.Image, nhom: str, muc: dict[str, Any], cols: int, rows: int) -> list[str]:
    """Kiểm tra khung rỗng (so_khung, khung_dau) và chạm mép (>1/4 khung chạm mép) cho bảng khung."""
    errs: list[str] = []
    ten = chuan_ten_file_anh(muc["ten"])
    total = cols * rows
    cells = phan_tich_bang_khung(rgba, cols, rows)
    rong_idxs = [c["idx"] for c in cells if c["rong"]]

    khung_dau = int(muc.get("khung_dau", 0))
    so_khung = muc.get("so_khung")

    if khung_dau < 0 or khung_dau >= total:
        errs.append(f"[{nhom}] {ten}: khung_dau={khung_dau} ngoài phạm vi 0..{total - 1}")
        return errs

    if so_khung is not None:
        so_khung = int(so_khung)
        if so_khung <= 0 or khung_dau + so_khung > total:
            errs.append(f"[{nhom}] {ten}: so_khung={so_khung} với khung_dau={khung_dau} vượt tổng {total} khung")
            return errs
    else:
        if rong_idxs:
            if 0 in rong_idxs and khung_dau == 0:
                errs.append(f"[{nhom}] {ten}: khung đầu rỗng (các khung rỗng: {rong_idxs}); cần cắt bỏ hoặc khai 'khung_dau' và 'so_khung'")
            else:
                errs.append(f"[{nhom}] {ten}: có {len(rong_idxs)} khung rỗng ({rong_idxs}) nhưng thiếu trường 'so_khung'")
        so_khung = total - khung_dau

    # Kiểm tra các khung nằm trong phạm vi dùng được [khung_dau .. khung_dau + so_khung)
    dung = cells[khung_dau : khung_dau + so_khung]
    rong_trong = [c["idx"] for c in dung if c["rong"]]
    if rong_trong:
        errs.append(f"[{nhom}] {ten}: trong phạm vi dùng (khung_dau={khung_dau}, so_khung={so_khung}) vẫn có khung rỗng: {rong_trong}")

    # Kiểm tra chạm mép (> 1/4 số khung dùng)
    cham = [c["idx"] for c in dung if c["cham_mep"]]
    if len(cham) > len(dung) / 4:
        cho_phep = bool(muc.get("cham_mep", False))
        co_ly_do = bool(str(muc.get("ghi_chu", "")).strip())
        if not (cho_phep and co_ly_do):
            errs.append(
                f"[{nhom}] {ten}: {len(cham)}/{len(dung)} khung chạm mép (>1/4, khung: {cham}) — "
                f"nghi sai lưới {cols}x{rows} (nếu cố ý hãy khai \"cham_mep\": true kèm ghi_chu lý do)"
            )

    return errs


def kiem_tra_tat_ca() -> int:
    """Chạy toàn bộ kiểm định Phase 13 (--kiem). Trả về 0 nếu đạt, 1 nếu có lỗi."""
    loi: list[str] = []
    canh_bao: list[str] = []

    # 1. Kiểm tra .gitignore có img/qcbh/ và KHÔNG bỏ qua img/ngoai/
    if not GITIGNORE_PATH.exists():
        loi.append("Thiếu file .gitignore")
    else:
        gi_lines = [l.strip() for l in GITIGNORE_PATH.read_text(encoding="utf-8").splitlines()]
        if "img/qcbh/" not in gi_lines and "img/qcbh" not in gi_lines:
            loi.append(".gitignore chưa có dòng 'img/qcbh/'")
        if "img/ngoai/" in gi_lines or "img/ngoai" in gi_lines:
            loi.append(".gitignore không được bỏ qua 'img/ngoai/' (hình CC0 được phép commit)")

    # 2. Kiểm tra img/CREDITS.md
    if not CREDITS_PATH.exists():
        loi.append("Thiếu file img/CREDITS.md")
    else:
        cr_txt = CREDITS_PATH.read_text(encoding="utf-8")
        if "wreaderror" not in cr_txt or "HOANTDZ" not in cr_txt:
            loi.append("img/CREDITS.md bị mất nội dung cũ")
        if "chưa có giấy phép" not in cr_txt.lower() or CREDITS_START not in cr_txt:
            loi.append("img/CREDITS.md chưa có mục QCBH (chạy --credits hoặc chạy hinh.py)")

    # 3. Kiểm tra sự tồn tại các file JSON bắt buộc
    cac_nhom = danh_sach_nhom_hien_co()
    for nhom in NHOM_BAT_BUOC:
        if nhom not in cac_nhom:
            loi.append(f"Thiếu file cấu hình: tools/hinh/{nhom}.json")

    tong_bytes = 0
    tong_tieng_bytes = 0
    tong_hinh_qcbh = 0
    tong_hinh_ngoai = 0
    tong_tieng = 0
    file_khai_bao: set[Path] = set()

    for nhom in cac_nhom:
        try:
            cfg = doc_json_nhom(nhom)
        except Exception as exc:
            loi.append(f"tools/hinh/{nhom}.json đọc lỗi: {exc}")
            continue

        muc_list = cfg.get("muc", [])
        if not muc_list:
            loi.append(f"tools/hinh/{nhom}.json không có mục nào")
            continue

        da_thay_ten: set[str] = set()
        vai_tro_co: set[str] = set()

        if nhom == "tieng":
            if len(muc_list) < MIN_SND_COUNT:
                loi.append(f"tieng.json chỉ có {len(muc_list)} mục (cần ít nhất {MIN_SND_COUNT}, mục tiêu ~40)")
            for muc in muc_list:
                ten = chuan_ten_file_tieng(muc["ten"])
                if ten in da_thay_ten:
                    loi.append(f"[tieng] Trùng tên đích: {ten}")
                da_thay_ten.add(ten)

                if tim_tieng_goc(muc["goc"]) is None:
                    loi.append(f"[tieng] Thiếu file nguồn: {muc['goc']}")

                out_p = OUT_DIR / "tieng" / ten
                file_khai_bao.add(out_p.resolve())
                if not out_p.exists():
                    loi.append(f"[tieng] Thiếu file xuất: img/qcbh/tieng/{ten}")
                    continue

                sz = out_p.stat().st_size
                tong_bytes += sz
                tong_tieng_bytes += sz
                tong_tieng += 1
                if sz > MAX_SND_BYTES:
                    loi.append(f"[tieng] {ten} nặng {sz/1024:.1f} KB (tối đa 60 KB)")
                ok_mono, msg = kiem_tra_mono_ogg(out_p)
                if not ok_mono:
                    loi.append(f"[tieng] {ten}: {msg}")
        else:
            for muc in muc_list:
                ten = chuan_ten_file_anh(muc["ten"])
                if ten in da_thay_ten:
                    loi.append(f"[{nhom}] Trùng tên đích: {ten}")
                da_thay_ten.add(ten)

                vt = muc.get("vai_tro")
                if vt:
                    vai_tro_co.add(vt)

                nguon_pairs = tim_cac_anh_nguon(muc)
                thieu_goc = [g for g, p in nguon_pairs if p is None]
                if thieu_goc:
                    loi.append(f"[{nhom}] Thiếu ảnh nguồn: {', '.join(thieu_goc)}")

                la_ngoai = muc.get("nguon") == "ngoai"
                out_p = thu_muc_xuat_muc(nhom, muc) / ten
                file_khai_bao.add(out_p.resolve())
                if not out_p.exists():
                    thu_muc_rel = "img/ngoai" if la_ngoai else "img/qcbh"
                    loi.append(f"[{nhom}] Thiếu hình xuất: {thu_muc_rel}/{nhom}/{ten}")
                    continue

                sz = out_p.stat().st_size
                tong_bytes += sz
                if la_ngoai:
                    tong_hinh_ngoai += 1
                else:
                    tong_hinh_qcbh += 1
                if sz > MAX_IMG_BYTES:
                    loi.append(f"[{nhom}] {ten} nặng {sz/1024:.1f} KB (tối đa 150 KB)")

                khung = muc.get("khung", [1, 1])
                cols, rows = int(khung[0]), int(khung[1])
                is_sheet = cols * rows > 1
                max_px = MAX_SHEET_PX if is_sheet else MAX_SINGLE_PX
                try:
                    with Image.open(out_p) as im:
                        w, h = im.size
                        if w > max_px or h > max_px:
                            loi.append(f"[{nhom}] {ten} cỡ {w}×{h} vượt trần {max_px} px")
                        if is_sheet:
                            if w % cols != 0 or h % rows != 0:
                                loi.append(f"[{nhom}] {ten} cỡ {w}×{h} không chia hết cho lưới {cols}×{rows}")
                            else:
                                loi.extend(kiem_tra_bang_khung(im.convert("RGBA"), nhom, muc, cols, rows))
                except Exception as exc:
                    loi.append(f"[{nhom}] {ten} không đọc được ảnh: {exc}")

            if nhom in HE_LIST:
                thieu_vt = [v for v in VAI_TRO_BAT_BUOC if v not in vai_tro_co]
                if thieu_vt:
                    loi.append(f"[{nhom}] Thiếu vai trò bắt buộc: {', '.join(thieu_vt)}")

    # 4. Kiểm tra file thừa trong cả img/qcbh/ và img/ngoai/
    for thu_muc_goc in (OUT_DIR, NGOAI_OUT_DIR):
        if thu_muc_goc.exists():
            for p in thu_muc_goc.rglob("*"):
                if p.is_file() and p.resolve() not in file_khai_bao:
                    canh_bao.append(f"File không có trong JSON: {p.relative_to(ROOT).as_posix()}")

    # 5. Kiểm tra tổng dung lượng (cả img/qcbh/ + img/ngoai/ <= 6 MB)
    if tong_tieng_bytes > MAX_SND_TOTAL_BYTES:
        loi.append(f"Tổng tiếng {tong_tieng_bytes/1024/1024:.2f} MB vượt trần 2.00 MB")
    if tong_bytes > MAX_ALL_TOTAL_BYTES:
        loi.append(f"Tổng img/qcbh/ + img/ngoai/ {tong_bytes/1024/1024:.2f} MB vượt trần 6.00 MB")

    # Báo cáo kết quả
    if canh_bao:
        print("Cảnh báo:")
        for c in canh_bao:
            print(f"  ! {c}")

    if loi:
        print(f"KHÔNG ĐẠT ({len(loi)} lỗi):")
        for l in loi:
            print(f"  - {l}")
        return 1

    print(
        f"ĐẠT: {tong_hinh_qcbh} hình QCBH + {tong_hinh_ngoai} hình CC0 ngoài + {tong_tieng} tiếng, "
        f"tổng {tong_bytes/1024/1024:.2f} MB / 6.00 MB "
        f"(tiếng {tong_tieng_bytes/1024/1024:.2f} MB / 2.00 MB)."
    )
    return 0


def tao_nen_giay(w: int, h: int) -> Image.Image:
    """Tạo nền giấy tuyên sáng (#ebe4d1) có vân hạt nhẹ tất định để soi độ rõ hình."""
    base = Image.new("RGB", (w, h), (235, 228, 209))
    rng = random.Random(13)
    # Vẽ các đốm giấy nhẹ để giống nền sân thực tế hơn màu phẳng
    draw = ImageDraw.Draw(base, "RGBA")
    for _ in range((w * h) // 350):
        x = rng.randrange(w)
        y = rng.randrange(h)
        d = rng.randint(-10, 6)
        c = (max(0, min(255, 232 + d)), max(0, min(255, 224 + d)), max(0, min(255, 202 + d)), 65)
        draw.rectangle((x, y, x + 2, y + 2), fill=c)
    return base


def tai_font(co: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """Tải font hỗ trợ tiếng Việt có sẵn trên Windows."""
    for candidate in [
        "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/tahoma.ttf",
    ]:
        if Path(candidate).exists():
            try:
                return ImageFont.truetype(candidate, co)
            except Exception:
                pass
    return ImageFont.load_default()


def lay_khung_tieu_bieu(img: Image.Image, khung: list[int], khung_dau: int = 0, so_khung: int | None = None) -> Image.Image:
    """Với bảng khung nhiều ô, chọn khung có mật độ alpha cao nhất trong phạm vi dùng được."""
    cols, rows = int(khung[0]), int(khung[1])
    if cols * rows <= 1:
        return img
    fw = img.width // cols
    fh = img.height // rows
    total = cols * rows
    end = min(total, khung_dau + so_khung) if so_khung else total
    best = None
    best_score = -1
    for idx in range(khung_dau, end):
        r, c = divmod(idx, cols)
        cell = img.crop((c * fw, r * fh, (c + 1) * fw, (r + 1) * fh))
        hist = cell.getchannel("A").histogram()
        score = sum(i * hist[i] for i in range(16, 256))
        if score > best_score:
            best_score = score
            best = cell
    return best or img.crop((0, 0, fw, fh))


def ghep_bang_khung_luoi() -> Path:
    """Tạo ảnh ghép tất cả bảng khung có kẻ lưới từng ô, đánh dấu khung rỗng và khung chạm mép."""
    GHEP_DIR.mkdir(parents=True, exist_ok=True)
    items: list[tuple[str, dict[str, Any]]] = []
    for nhom in danh_sach_nhom_hien_co():
        if nhom == "tieng":
            continue
        cfg = doc_json_nhom(nhom)
        for muc in cfg.get("muc", []):
            khung = muc.get("khung", [1, 1])
            if int(khung[0]) * int(khung[1]) > 1:
                items.append((nhom, muc))

    cols_g = 3
    rows_g = max(1, math.ceil(len(items) / cols_g))
    cell_w, cell_h = 340, 380
    margin, header_h = 20, 46
    w = margin * 2 + cols_g * cell_w + (cols_g - 1) * 14
    h = margin * 2 + header_h + rows_g * cell_h + (rows_g - 1) * 14

    canvas = tao_nen_giay(w, h)
    font_h = tai_font(20)
    font_t = tai_font(12)
    font_s = tai_font(10)
    draw = ImageDraw.Draw(canvas, "RGBA")
    draw.text((margin, margin), f"Kiểm lưới toàn bộ bảng khung ({len(items)} bảng) — Xanh: đạt | Cam: chạm mép | Đỏ X: ngoài so_khung/rỗng", fill=(30, 26, 20, 255), font=font_h)

    for i, (nhom, muc) in enumerate(items):
        rg, cg = divmod(i, cols_g)
        x = margin + cg * (cell_w + 14)
        y = margin + header_h + rg * (cell_h + 14)
        draw.rectangle((x, y, x + cell_w, y + cell_h), outline=(140, 130, 112, 220), width=1)

        ten = chuan_ten_file_anh(muc["ten"])
        path = thu_muc_xuat_muc(nhom, muc) / ten
        khung = muc.get("khung", [1, 1])
        cols, rows = int(khung[0]), int(khung[1])
        kd = int(muc.get("khung_dau", 0))
        sk = int(muc.get("so_khung", cols * rows - kd))

        if path.exists():
            with Image.open(path) as im:
                rgba = im.convert("RGBA")
                ow, oh = rgba.size
                cells = phan_tich_bang_khung(rgba, cols, rows)
                box = cell_w - 20
                scale = min(box / max(1, ow), box / max(1, oh))
                nw = max(1, int(round(ow * scale)))
                nh = max(1, int(round(oh * scale)))
                prev = rgba.resize((nw, nh), Image.Resampling.LANCZOS)
                px = x + (cell_w - nw) // 2
                py = y + 10 + (box - nh) // 2
                canvas.paste(prev, (px, py), prev)

                # Kẻ lưới từng khung
                cw_f = nw / cols
                ch_f = nh / rows
                for c_info in cells:
                    idx = c_info["idx"]
                    r_f, c_f = c_info["r"], c_info["c"]
                    x0 = int(round(px + c_f * cw_f))
                    y0 = int(round(py + r_f * ch_f))
                    x1 = int(round(px + (c_f + 1) * cw_f))
                    y1 = int(round(py + (r_f + 1) * ch_f))
                    ngoai = idx < kd or idx >= kd + sk
                    if ngoai or c_info["rong"]:
                        draw.rectangle((x0, y0, x1, y1), outline=(200, 40, 40, 210), width=1)
                        draw.line((x0, y0, x1, y1), fill=(200, 40, 40, 160), width=1)
                    elif c_info["cham_mep"]:
                        draw.rectangle((x0, y0, x1, y1), outline=(220, 120, 10, 230), width=2)
                    else:
                        draw.rectangle((x0, y0, x1, y1), outline=(40, 130, 70, 170), width=1)

                n_cham = sum(1 for c_info in cells[kd : kd + sk] if c_info["cham_mep"])
                cm_tag = " [cham_mep]" if muc.get("cham_mep") else ""
                ng_tag = " [CC0]" if muc.get("nguon") == "ngoai" else ""
                draw.text((x + 8, y + cell_h - 40), f"{nhom}/{muc['ten']}{ng_tag} ({cols}x{rows}, dùng {kd}..{kd+sk-1}){cm_tag}", fill=(25, 22, 18, 255), font=font_t)
                draw.text((x + 8, y + cell_h - 22), f"{ow}x{oh} | {path.stat().st_size/1024:.1f}KB | chạm mép: {n_cham}/{sk}", fill=(85, 76, 65, 255), font=font_s)

    out_p = GHEP_DIR / "bang_khung_luoi.png"
    canvas.save(out_p, format="PNG", optimize=True)
    return out_p


def ve_o_hinh(canvas: Image.Image, x: int, y: int, cell_w: int, cell_h: int,
              nhom: str, muc: dict[str, Any], font_t: Any, font_s: Any) -> None:
    """Vẽ một ô hình kèm viền mờ và nhãn trên nền giấy."""
    draw = ImageDraw.Draw(canvas, "RGBA")
    draw.rectangle((x, y, x + cell_w, y + cell_h), outline=(170, 160, 138, 180), width=1)

    ten = chuan_ten_file_anh(muc["ten"])
    path = thu_muc_xuat_muc(nhom, muc) / ten
    khung = muc.get("khung", [1, 1])
    vt = muc.get("vai_tro", "")
    nhan_vt = NHAN_VAI_TRO.get(vt, vt)
    ng_tag = " [CC0]" if muc.get("nguon") == "ngoai" else ""

    if path.exists():
        with Image.open(path) as im:
            rgba = im.convert("RGBA")
            w_orig, h_orig = rgba.size
            preview = lay_khung_tieu_bieu(rgba, khung, int(muc.get("khung_dau", 0)), muc.get("so_khung"))
        pad_x, pad_top, pad_bot = 10, 8, 44
        box_w = cell_w - pad_x * 2
        box_h = cell_h - pad_top - pad_bot
        scale = min(box_w / max(1, preview.width), box_h / max(1, preview.height), 1.0)
        nw = max(1, int(round(preview.width * scale)))
        nh = max(1, int(round(preview.height * scale)))
        if (nw, nh) != preview.size:
            preview = preview.resize((nw, nh), Image.Resampling.LANCZOS)
        px = x + (cell_w - nw) // 2
        py = y + pad_top + (box_h - nh) // 2
        canvas.paste(preview, (px, py), preview)
        kb = path.stat().st_size / 1024.0
        k_txt = f" [{khung[0]}x{khung[1]}]" if khung[0] * khung[1] > 1 else ""
        dong1 = (f"{nhan_vt}: {muc['ten']}" if nhan_vt else muc["ten"]) + ng_tag
        dong2 = f"{w_orig}x{h_orig}{k_txt} | {kb:.1f}KB"
    else:
        dong1 = f"THIẾU: {muc['ten']}"
        dong2 = nhan_vt

    draw.text((x + 6, y + cell_h - 38), dong1[:28], fill=(35, 30, 24, 255), font=font_t)
    draw.text((x + 6, y + cell_h - 20), dong2[:30], fill=(90, 82, 70, 255), font=font_s)


def ghep_mot_nhom(nhom: str) -> tuple[Path, Path]:
    """Tạo cặp ảnh ghép màu và đen trắng trên nền giấy cho một nhóm."""
    cfg = doc_json_nhom(nhom)
    muc_list = cfg.get("muc", [])
    GHEP_DIR.mkdir(parents=True, exist_ok=True)

    cols = min(4, max(1, len(muc_list)))
    rows = math.ceil(len(muc_list) / cols)
    cell_w, cell_h = 240, 240
    margin, header_h = 20, 48
    w = margin * 2 + cols * cell_w + (cols - 1) * 12
    h = margin * 2 + header_h + rows * cell_h + (rows - 1) * 12

    canvas = tao_nen_giay(w, h)
    font_h = tai_font(22)
    font_t = tai_font(13)
    font_s = tai_font(11)
    draw = ImageDraw.Draw(canvas)
    tieu_de = TEN_HE.get(nhom, nhom)
    draw.text((margin, margin), tieu_de, fill=(30, 26, 20), font=font_h)

    for idx, muc in enumerate(muc_list):
        r, c = divmod(idx, cols)
        x = margin + c * (cell_w + 12)
        y = margin + header_h + r * (cell_h + 12)
        ve_o_hinh(canvas, x, y, cell_w, cell_h, nhom, muc, font_t, font_s)

    p_mau = GHEP_DIR / f"{nhom}_mau.png"
    p_bw = GHEP_DIR / f"{nhom}_den_trang.png"
    canvas.save(p_mau, format="PNG", optimize=True)
    ImageOps.grayscale(canvas).save(p_bw, format="PNG", optimize=True)
    return p_mau, p_bw


def ghep_tong_hop_10_he() -> tuple[Path, Path]:
    """Tạo bảng ghép 10 hệ × 6 vai trò (đạn, vệt, nổ, mảnh, khói, vết đất) màu & đen trắng."""
    GHEP_DIR.mkdir(parents=True, exist_ok=True)
    label_w = 130
    cell_w, cell_h = 175, 175
    margin, header_h = 20, 44
    cols = len(VAI_TRO_BAT_BUOC)
    rows = len(HE_LIST)
    w = margin * 2 + label_w + cols * cell_w + (cols - 1) * 8
    h = margin * 2 + header_h + rows * cell_h + (rows - 1) * 8

    canvas = tao_nen_giay(w, h)
    font_h = tai_font(18)
    font_t = tai_font(12)
    font_s = tai_font(10)
    draw = ImageDraw.Draw(canvas)

    for c_idx, vt in enumerate(VAI_TRO_BAT_BUOC):
        x = margin + label_w + c_idx * (cell_w + 8)
        draw.text((x + 12, margin + 8), f"{NHAN_VAI_TRO[vt]} ({vt})", fill=(30, 26, 20), font=font_h)

    for r_idx, he in enumerate(HE_LIST):
        y = margin + header_h + r_idx * (cell_h + 8)
        draw.text((margin, y + cell_h // 2 - 12), he.upper(), fill=(30, 26, 20), font=font_h)
        if not (JSON_DIR / f"{he}.json").exists():
            continue
        cfg = doc_json_nhom(he)
        by_role: dict[str, dict[str, Any]] = {}
        for muc in cfg.get("muc", []):
            vt = muc.get("vai_tro")
            if vt and vt not in by_role:
                by_role[vt] = muc
        for c_idx, vt in enumerate(VAI_TRO_BAT_BUOC):
            x = margin + label_w + c_idx * (cell_w + 8)
            muc = by_role.get(vt)
            if muc:
                ve_o_hinh(canvas, x, y, cell_w, cell_h, he, muc, font_t, font_s)
            else:
                draw.rectangle((x, y, x + cell_w, y + cell_h), outline=(180, 60, 60), width=2)
                draw.text((x + 12, y + cell_h // 2), f"Thiếu {vt}", fill=(160, 40, 40), font=font_t)

    p_mau = GHEP_DIR / "tong_hop_10_he_mau.png"
    p_bw = GHEP_DIR / "tong_hop_10_he_den_trang.png"
    canvas.save(p_mau, format="PNG", optimize=True)
    ImageOps.grayscale(canvas).save(p_bw, format="PNG", optimize=True)
    return p_mau, p_bw


def main() -> int:
    parser = argparse.ArgumentParser(description="Xuất, kiểm tra và ghép hình/tiếng QCBH.")
    parser.add_argument("--nhom", type=str, default=None, help="Chỉ xử lý đúng một nhóm (ví dụ: hoa, chung, tieng)")
    parser.add_argument("--credits", action="store_true", help="Chỉ viết lại phần QCBH trong img/CREDITS.md")
    parser.add_argument("--kiem", action="store_true", help="Kiểm tra toàn bộ kho hình/tiếng")
    parser.add_argument("--ghep", action="store_true", help="Tạo ảnh ghép màu và đen trắng trên nền giấy")
    args = parser.parse_args()

    if args.kiem:
        return kiem_tra_tat_ca()

    if args.credits:
        cap_nhat_credits()
        print(f"Đã cập nhật phần QCBH trong {CREDITS_PATH.relative_to(ROOT).as_posix()}.")
        return 0

    if args.ghep:
        if args.nhom:
            if args.nhom == "tieng":
                print("Nhóm 'tieng' không có ảnh ghép.")
                return 0
            p1, p2 = ghep_mot_nhom(args.nhom)
            print(f"Đã ghép {args.nhom}: {p1} | {p2}")
        else:
            cac_nhom = [n for n in danh_sach_nhom_hien_co() if n != "tieng"]
            for n in cac_nhom:
                ghep_mot_nhom(n)
            p1, p2 = ghep_tong_hop_10_he()
            p3 = ghep_bang_khung_luoi()
            print(f"Đã tạo ảnh ghép {len(cac_nhom)} nhóm, bảng tổng hợp 10 hệ và lưới bảng khung tại: {GHEP_DIR}")
            print(f"  - {p1}")
            print(f"  - {p2}")
            print(f"  - {p3}")
        return 0

    if args.nhom:
        ds = xuat_nhom(args.nhom)
        tong = sum(p.stat().st_size for p in ds)
        print(f"Đã xuất nhóm '{args.nhom}': {len(ds)} file ({tong/1024:.1f} KB). Không sửa img/CREDITS.md.")
        return 0

    cac_nhom = danh_sach_nhom_hien_co()
    if not cac_nhom:
        print("Chưa có file JSON nào trong tools/hinh/.")
        return 1
    tong_file = 0
    tong_sz = 0
    for n in cac_nhom:
        ds = xuat_nhom(n)
        tong_file += len(ds)
        tong_sz += sum(p.stat().st_size for p in ds)
        print(f"  [{n}] {len(ds)} file", flush=True)
    cap_nhat_credits()
    print(f"Xong: {tong_file} file ({tong_sz/1024/1024:.2f} MB), đã cập nhật img/CREDITS.md.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
