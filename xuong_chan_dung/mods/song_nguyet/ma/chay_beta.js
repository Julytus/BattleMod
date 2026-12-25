// Lời chào và trò chuyện của hai người bản beta (kiếp bắt đầu từ 0.2). Lời ở truyen/loi_beta.js.
import { LOI } from '../truyen/loi_beta.js';
import { NGUOI } from '../truyen/nhan_vat.js';
import { duLieu, goi, kiep, mod, nguoi, tenTong, tt } from './chung.js';
import { ac, im, keu, moKhoa, napTieng } from './giong.js';
import { dien, dungHop, hop } from './hop.js';

export async function mo(ai, canh) {
  if (hop || !nguoi(ai)) return;
  const ds = LOI[ai][canh], bai = ds[(duLieu().luot?.[ai] ?? 0) % ds.length], r = kiep(), TIEP = [['Tiếp', 'tiep']], dap = bai.dap.map(([c]) => [dien(c)]);
  const tong = tenTong(r, ai === 'suong' ? tt.src['core/world/faction'].sectInfo({ run: r, world: tt.game.env.world }, nguoi(ai).que)?.home : duLieu(r).que);
  const h = dungHop(ai, NGUOI[ai].ten, ai === 'suong' ? 'Đại đệ tử' : 'Đệ tử', tong); h.goc.dataset.ai = ai; h.goc.dataset.canh = canh;
  h.giuCho([...bai.noi.map((x) => x[1]), ...bai.dap.flatMap((x) => [x[0], x[2]]).filter(Boolean)].map(dien), [TIEP, dap]);
  if (mod.options.tieng !== false) { moKhoa(); if (ac) for (const t of [...bai.noi.map((x) => x[0]), ...bai.dap.map((x) => x[1]).filter(Boolean)]) napTieng(t).catch(() => {}); } // nạp sẵn để tiếng cất lên cùng lúc với chữ
  goi('noi', { ai, canh }); // ghi ngay khi đã hiện: thoát game giữa chừng cũng không gặp lại cảnh cũ
  try {
    for (const [i, [tieng, cau]] of bai.noi.entries()) { keu(tieng); await h.noi('ai', dien(cau)); if (i < bai.noi.length - 1 && !h.xong()) await h.hoi(TIEP, true); if (h.xong()) return h.het; }
    const i = await h.hoi(dap); if (h.xong()) return h.het;
    im(); await h.noi('ta', dien(bai.dap[i][0])); await h.nghi(900); if (h.xong()) return h.het;
    if (!bai.dap[i][1]) { h.thoi(); return h.het; } // bỏ đi, không ai đáp
    keu(bai.dap[i][1]); await h.noi('ai', dien(bai.dap[i][2])); if (h.xong()) return h.het;
    await h.hoi(TIEP, true); h.thoi();
  } catch (e) { h.thoi(); throw e; }
  return h.het;
}
