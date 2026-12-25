// Chạy một sự kiện trong truyen/ thành khung đối thoại, từng bước một. Thêm kiểu bước mới thì sửa ở đây và ghi vào lời dặn đầu truyen/index.js.
import { NGUOI } from '../truyen/nhan_vat.js';
import { TRUYEN } from '../truyen/index.js';
import { duLieu, goi, kiep, mod, nguoi, tenTong, tongTruyen } from './chung.js';
import { ac, im, keu, moKhoa, napTieng } from './giong.js';
import { datCanh, dien, dungHop, hop } from './hop.js';
import { noiHen, noiLich } from './noi_hen.js';

/** Trong mỗi cảnh, mỗi nhân vật chỉ lên tiếng ở câu có giọng đầu tiên của mình, các câu sau chỉ hiện chữ (Julytus chốt 25/12/2026). false: câu nào có tệp cũng đọc. */
const CHI_MO_DAU = true;
/** Chạy một sự kiện của cốt truyện. Ghi lại khi đã chọn; đóng giữa chừng thì lần tới vào tông sẽ gặp lại từ đầu. */
export async function moTruyen(sk) {
  const T = TRUYEN[sk], ai = T?.ai; if (hop || !nguoi(ai)) return;
  const phang = (ds) => ds.flatMap((b) => [b, ...(b.hoi ?? []).flatMap((n) => phang(n.roi))]), het = phang(T.buoc), TIEP = [['Tiếp', 'tiep']], hanhDong = (c) => c.startsWith('('), vaiCua = (ds) => ds.find((b) => b.noi)?.noi[0], hop1 = (b) => (!b.neu || duLieu().xong?.[b.neu[0]] === b.neu[1]) && (!b.duoi || kiep().nhanVat.canhGioi < b.duoi) && (!b.tu || kiep().nhanVat.canhGioi >= b.tu) && (!b.da_hen || !!duLieu().hen);
  datCanh(sk); const h = dungHop(ai, NGUOI[ai].ten, NGUOI[ai].chuc, tenTong(kiep(), ai === 'kt' ? nguoi(ai).que : tongTruyen())); h.goc.dataset.ai = ai; h.goc.dataset.canh = sk; for (const k of ['vang', 'an']) if (T[k]) h.goc.classList.add(k); if (T.buoc[0].noi) h.doiVai(T.buoc[0].noi[0]);
  h.giuCho(het.flatMap((b) => [b.ta, b.noi?.[1], ...(b.tranh ? [] : b.hoi ?? []).map((n) => n.chu)]).filter(Boolean).map(dien), [TIEP, ...het.filter((b) => b.hoi && !b.tranh).map((b) => b.hoi.map((n) => [dien(n.chu)]))]);
  if (mod.options.tieng !== false) { moKhoa(); const co = het.filter((b) => b.noi?.[2] && hop1(b)); if (ac) for (const b of CHI_MO_DAU ? co.filter((b, i) => co.findIndex((c) => c.noi[0] === b.noi[0]) === i) : co) napTieng(b.noi[2]).catch(() => {}); }
  const daKeu = new Set();
  const chay = async (tatCa) => {
    const buoc = tatCa.filter(hop1);
    for (const [k, b] of buoc.entries()) {
      if (h.xong()) return;
      if (b.tranh) {
        let ds = b.hoi ?? [{ chu: b.nut, roi: [] }];
        for (;;) { // nút lai: nghe xong thì quay về thẻ, nút ấy không còn
          const i = await h.tranh(b.tranh, dien(b.ke), ds.map((n) => dien(n.chu)), (i) => h.doiVai(vaiCua(ds[i].roi) ?? vaiCua(buoc.slice(k + 1)) ?? h.goc.dataset.vai ?? ai), !b.hoi && !!buoc[k + 1]?.tranh); if (h.xong()) return;
          const n = ds[i]; if (b.hoi && !b.ghi) goi('phu', { sk, nho: b.nho, ma: n.ma, them: 1 }); if (b.ghi) { goi('xong', { sk, chon: n.ma }); if (!hanhDong(n.chu)) { im(); await h.noi('ta', dien(n.chu)); await h.nghi(900); } } await chay(n.roi); if (!n.lai || h.xong()) break; ds = ds.filter((x) => x !== n);
        }
        continue;
      }
      if (b.hoi) {
        const i = await h.hoi(b.hoi.map((n) => [dien(n.chu)])); if (h.xong()) return; im(); if (b.phu) goi('phu', { sk, nho: b.nho, ma: b.hoi[i].ma }); else goi('xong', { sk, chon: b.hoi[i].ma, noi: sk === '2.1' ? noiHen('thanh') : undefined });
        if (!hanhDong(b.hoi[i].chu)) { await h.noi('ta', dien(b.hoi[i].chu)); await h.nghi(900); }
        await chay(b.hoi[i].roi); continue;
      }
      if (b.di) { await h.di(); continue; }
      h.goc.classList.toggle('tham', !!b.tham); if (b.noi) { h.doiVai(b.noi[0]); if (b.noi[2] && !(CHI_MO_DAU && daKeu.has(b.noi[0]))) { daKeu.add(b.noi[0]); keu(b.noi[2]); } else im(); await h.noi('ai', dien(b.noi[1])); } else { im(); await h.noi('ta', dien(b.ta)); }
      if (!h.xong() && (!buoc[k + 1]?.hoi || buoc[k + 1].tranh)) await h.hoi(TIEP, true); // câu cuối trước khi hỏi: các câu trả lời hiện luôn
    }
  };
  try { await chay(T.buoc); if (!h.xong() && !T.lap && !het.some((b) => b.hoi && (!b.tranh || b.ghi))) goi('xong', { sk, chon: 0, noi: sk === 'LL1' ? noiLich() : undefined }); } finally { h.thoi(); }
  return h.het;
}
