// MAP VÀ BẦU TRỜI. Thêm map: thêm một mục vào MAPS rồi ghi mã của nó ở RULES.map (map mặc định) hoặc ở map của chế độ.
// Thêm kiểu mây: để hình vào img/troi/, thêm một mục vào SKIES rồi ghi mã vào sky của map.

/**
 * Mây trôi ở mép trên màn hình. Chiêu sét gọi fx.sky để đổi màu vùng mây, kiểu mây nào cũng dùng được.
 * images: các hình mây. width: bề ngang mỗi đám [nhỏ nhất, lớn nhất]. gap: khoảng cách giữa hai đám, nhỏ thì dày.
 * depth: đáy mây cách mép trên bao xa. alpha: độ đậm. speed: tốc độ trôi. tint: nhuộm màu, bỏ trống thì giữ màu gốc.
 * @type {Record<string, import('../types').Sky>}
 */
export const SKIES = {
  may_muc: { name: 'Mây mực', images: ['img/troi/muc_1.webp', 'img/troi/muc_2.webp', 'img/troi/muc_3.webp', 'img/troi/muc_4.webp', 'img/troi/muc_5.webp'], width: [480, 720], gap: 80, depth: 200, alpha: 1, speed: 9 },
  may_dong: { name: 'Mây dông', images: ['img/troi/dong_1.webp', 'img/troi/dong_2.webp', 'img/troi/dong_3.webp', 'img/troi/dong_4.webp'], width: [340, 520], gap: 75, depth: 205, alpha: 0.95, speed: 14 },
  may_trang: { name: 'Mây trắng', images: ['img/troi/trang_1.webp', 'img/troi/trang_2.webp', 'img/troi/trang_3.webp', 'img/troi/trang_4.webp', 'img/troi/trang_5.webp'], width: [340, 480], gap: 80, depth: 190, alpha: 1, speed: 7 },
  may_chieu: { name: 'Mây chiều', images: ['img/troi/trang_1.webp', 'img/troi/trang_2.webp', 'img/troi/trang_3.webp', 'img/troi/trang_4.webp', 'img/troi/trang_5.webp'], width: [340, 480], gap: 80, depth: 190, alpha: 1, speed: 8, tint: 0xffdcae },
};

/** Đất ma, đất tà: trời đổi sang kiểu này, map nào cũng vậy. */
export const PHE_SKY = { ma: 'may_dong', ta: 'may_dong' };

/**
 * Vào sân thì lấy map đầu tiên khớp với nơi nhân vật đang đứng, không map nào khớp thì dùng RULES.map. Chế độ ghi map thì luôn dùng map đó.
 * when: điều kiện, phải khớp mọi mục đã ghi. diaHinh: hoang_nguyen, rung_ram, son_mach, ho_nuoc, hoang_mac, hai_dao, thanh_tri, son_mon, di_tich, yeu_vuc.
 *       quocGia: ung, thinh, luong, viem, minh. phe: ma, ta. tocYeu: ho, lang, xa, ho_cop, vien, giao, hung, hat, bang.
 * Mây luôn theo nơi đang đứng, kể cả khi chế độ ghi sẵn map khác.
 * Nơi có nhiều địa hình thì map đứng trên thắng, nên hai_dao (đi kèm nhiều địa hình khác) để gần cuối.
 * sky: mã trong SKIES, bỏ trống là trời quang. paper: màu nền dưới cùng. grass: false thì bỏ bụi cỏ nét mực.
 * floor: mảng đất, size là cỡ mỗi mảng, alpha là độ đậm. flat: hình nằm sát đất (vũng nước, bãi cỏ), count là số lượng.
 * edge: cây lớn quanh mép sân, gap là khoảng cách. inner: vật nhỏ rải trong sân, count là số lượng. scale: phóng to mọi vật.
 * solid: vật cản, chặn người, quái, đạn và chiêu. Ghi tên hình (bỏ đuôi) và phần bề ngang chắn đường: tảng đá khoảng 0.8, thân cây khoảng 0.25.
 *        Gốc cây lệch khỏi giữa hình thì ghi [phần chắn, độ lệch]. Hình không ghi (cỏ, hoa, xương) thì đi xuyên qua được.
 * @type {Record<string, import('../types').ArenaMap>}
 */
export const MAPS = {
  tuyet: {
    name: 'Tuyết nguyên', when: { quocGia: ['minh'] }, sky: 'may_trang', paper: '#e9edf0', grass: false, scale: 1.05,
    floor: { images: ['img/map/tuyet/nen_1001.webp', 'img/map/tuyet/nen_1002.webp', 'img/map/tuyet/nen_1003.webp'], alpha: 0.6 },
    flat: { images: ['img/map/tuyet/vat_1005.webp', 'img/map/tuyet/vat_1006.webp', 'img/map/tuyet/vat_1007.webp'], count: 12 },
    edge: { images: ['img/map/tuyet/vat_1018.webp', 'img/map/tuyet/vat_1018.webp', 'img/map/tuyet/vat_1019.webp', 'img/map/tuyet/vat_1020.webp', 'img/map/tuyet/vat_1021.webp', 'img/map/tuyet/vat_1016.webp'], gap: 190 },
    inner: { images: ['img/map/tuyet/vat_1001.webp', 'img/map/tuyet/vat_1003.webp', 'img/map/tuyet/vat_1004.webp', 'img/map/tuyet/vat_1013.webp', 'img/map/tuyet/vat_1015.webp', 'img/map/tuyet/vat_1016.webp', 'img/map/tuyet/vat_1017.webp'], count: 24 },
    solid: { vat_1003: 0.7, vat_1004: 0.7, vat_1013: 0.75, vat_1015: 0.8, vat_1016: 0.75, vat_1017: 0.75, vat_1018: 0.2, vat_1019: 0.35, vat_1020: 0.2, vat_1021: 0.7 },
  },
  hoang_mac: {
    name: 'Hoang mạc', when: { diaHinh: ['hoang_mac'] }, sky: 'may_muc', paper: '#eddcb4', grass: false, scale: 1.1,
    floor: { images: ['img/map/hoang_mac/nen_701.webp', 'img/map/hoang_mac/nen_702.webp', 'img/map/hoang_mac/nen_703.webp'], alpha: 0.4 },
    flat: { images: ['img/map/hoang_mac/vat_710.webp'], count: 14 },
    edge: { images: ['img/map/hoang_mac/vat_711.webp', 'img/map/hoang_mac/vat_712.webp', 'img/map/hoang_mac/vat_714.webp', 'img/map/hoang_mac/vat_714.webp', 'img/map/hoang_mac/vat_715.webp', 'img/map/hoang_mac/vat_717.webp', 'img/map/hoang_mac/vat_719.webp'], gap: 250 },
    inner: { images: ['img/map/hoang_mac/vat_704.webp', 'img/map/hoang_mac/vat_705.webp', 'img/map/hoang_mac/vat_706.webp', 'img/map/hoang_mac/vat_708.webp', 'img/map/hoang_mac/vat_709.webp', 'img/map/hoang_mac/vat_716.webp', 'img/map/hoang_mac/vat_718.webp'], count: 22 },
    solid: { vat_705: 0.8, vat_706: 0.8, vat_708: 0.7, vat_711: 0.85, vat_712: 0.3, vat_714: 0.25, vat_715: 0.75, vat_717: 0.75, vat_718: 0.85, vat_719: 0.75 },
  },
  rung: {
    name: 'Rừng trúc', when: { diaHinh: ['rung_ram'] }, sky: 'may_muc', paper: '#e9e6cd', scale: 0.85,
    floor: { images: ['img/map/rung/nen_101.webp', 'img/map/rung/nen_103.webp'], alpha: 0.7 },
    flat: { images: ['img/map/rung/vat_102.webp', 'img/map/rung/vat_120.webp', 'img/map/rung/vat_1401.webp', 'img/map/rung/vat_1403.webp'], count: 20 },
    edge: { images: ['img/map/rung/vat_104.webp', 'img/map/rung/vat_122.webp', 'img/map/rung/vat_123.webp'], gap: 170 },
    inner: { images: ['img/map/rung/vat_101.webp', 'img/map/rung/vat_103.webp', 'img/map/rung/vat_105.webp', 'img/map/rung/vat_106.webp', 'img/map/rung/vat_116.webp', 'img/map/rung/vat_1409.webp'], count: 34 },
    solid: { vat_104: 0.35, vat_116: 0.6, vat_122: 0.3, vat_123: 0.3, vat_1409: 0.75 },
  },
  yeu_vuc: {
    name: 'Yêu vực', when: { diaHinh: ['yeu_vuc'] }, sky: 'may_dong', paper: '#ddd6dc', grass: false, scale: 1,
    floor: { images: ['img/map/yeu_vuc/nen_2301.webp', 'img/map/yeu_vuc/nen_2302.webp', 'img/map/yeu_vuc/nen_2303.webp'], alpha: 0.3 },
    flat: { images: ['img/map/yeu_vuc/vat_2301.webp', 'img/map/yeu_vuc/vat_2302.webp', 'img/map/yeu_vuc/vat_2303.webp', 'img/map/yeu_vuc/vat_2304.webp', 'img/map/yeu_vuc/vat_2305.webp', 'img/map/yeu_vuc/vat_2306.webp'], count: 14 },
    edge: { images: ['img/map/yeu_vuc/vat_3201.webp', 'img/map/yeu_vuc/vat_3202.webp', 'img/map/yeu_vuc/vat_3203.webp', 'img/map/yeu_vuc/vat_3204.webp', 'img/map/yeu_vuc/vat_3205.webp', 'img/map/yeu_vuc/vat_3206.webp', 'img/map/yeu_vuc/vat_3208.webp'], gap: 230 },
    inner: { images: ['img/map/yeu_vuc/vat_2309.webp', 'img/map/yeu_vuc/vat_2310.webp', 'img/map/yeu_vuc/vat_2311.webp', 'img/map/yeu_vuc/vat_2317.webp', 'img/map/yeu_vuc/vat_2316.webp', 'img/map/yeu_vuc/vat_220.webp', 'img/map/yeu_vuc/vat_221.webp', 'img/map/yeu_vuc/vat_2318.webp'], count: 24 },
    solid: { vat_2309: 0.75, vat_2310: 0.75, vat_2311: 0.75, vat_2318: [0.3, 0.15], vat_3201: 0.45, vat_3202: 0.45, vat_3203: 0.4, vat_3204: 0.35, vat_3205: 0.75, vat_3206: [0.35, 0.12], vat_3208: 0.8 },
  },
  di_tich: {
    name: 'Di tích', when: { diaHinh: ['di_tich'] }, sky: 'may_muc', paper: '#e2ddd0', scale: 1,
    floor: { images: ['img/map/di_tich/nen_1601.webp', 'img/map/di_tich/nen_1602.webp', 'img/map/di_tich/nen_1603.webp'], alpha: 0.42 },
    flat: { images: ['img/map/di_tich/vat_1418.webp', 'img/map/di_tich/vat_3303.webp', 'img/map/di_tich/vat_2412.webp', 'img/map/di_tich/vat_1411.webp'], count: 14 },
    edge: { images: ['img/map/di_tich/vat_3806.webp', 'img/map/di_tich/vat_1310.webp', 'img/map/di_tich/vat_1301.webp', 'img/map/di_tich/vat_2406.webp', 'img/map/di_tich/vat_413.webp', 'img/map/di_tich/vat_216.webp', 'img/map/di_tich/vat_2223.webp', 'img/map/di_tich/vat_3805.webp'], gap: 230 },
    inner: { images: ['img/map/di_tich/vat_201.webp', 'img/map/di_tich/vat_204.webp', 'img/map/di_tich/vat_203.webp', 'img/map/di_tich/vat_205.webp', 'img/map/di_tich/vat_2407.webp', 'img/map/di_tich/vat_3804.webp', 'img/map/di_tich/vat_229.webp', 'img/map/di_tich/vat_1302.webp', 'img/map/di_tich/vat_214.webp'], count: 24 },
    solid: { vat_201: 0.7, vat_203: 0.9, vat_204: 0.7, vat_205: 0.9, vat_214: 0.6, vat_216: 0.3, vat_229: 0.6, vat_413: 0.95, vat_1301: 0.8, vat_1302: 0.9, vat_1310: 0.8, vat_2223: 0.35, vat_2406: 0.85, vat_2407: 0.8, vat_3804: 0.85, vat_3805: 0.8, vat_3806: 0.7 },
  },
  thanh_tri: {
    name: 'Thành trấn', when: { diaHinh: ['thanh_tri'] }, sky: 'may_muc', paper: '#e9e4d6', grass: false, scale: 1,
    floor: { images: ['img/map/thanh_tri/nen_901.webp', 'img/map/thanh_tri/nen_902.webp', 'img/map/thanh_tri/nen_903.webp'], alpha: 0.42 },
    flat: { images: ['img/map/thanh_tri/vat_906.webp'], count: 6 },
    edge: { images: ['img/map/thanh_tri/vat_911.webp', 'img/map/thanh_tri/vat_911.webp', 'img/map/thanh_tri/vat_910.webp', 'img/map/thanh_tri/vat_914.webp', 'img/map/thanh_tri/vat_909.webp', 'img/map/thanh_tri/vat_905.webp', 'img/map/thanh_tri/vat_917.webp'], gap: 230 },
    inner: { images: ['img/map/thanh_tri/vat_908.webp', 'img/map/thanh_tri/vat_912.webp', 'img/map/thanh_tri/vat_913.webp', 'img/map/thanh_tri/vat_915.webp', 'img/map/thanh_tri/vat_903.webp', 'img/map/thanh_tri/vat_904.webp', 'img/map/thanh_tri/vat_118.webp', 'img/map/thanh_tri/vat_902.webp'], count: 20 },
    solid: { vat_118: 0.7, vat_902: 0.6, vat_903: 0.5, vat_904: 0.8, vat_905: 0.85, vat_908: 0.8, vat_909: 0.5, vat_910: 0.5, vat_911: 0.4, vat_912: 0.9, vat_913: 0.9, vat_914: 0.85, vat_915: 0.9, vat_917: 0.7 },
  },
  nui: {
    name: 'Núi đá', when: { diaHinh: ['son_mach', 'son_mon'] }, sky: 'may_trang', paper: '#e4e6df', scale: 1,
    floor: { images: ['img/map/nui/nen_1801.webp', 'img/map/nui/nen_1802.webp', 'img/map/nui/nen_1803.webp'], alpha: 0.55 },
    flat: { images: ['img/map/nui/vat_1411.webp', 'img/map/nui/vat_1412.webp', 'img/map/nui/vat_1404.webp'], count: 14 },
    edge: { images: ['img/map/nui/vat_1806.webp', 'img/map/nui/vat_1806.webp', 'img/map/nui/vat_1807.webp', 'img/map/nui/vat_1803.webp', 'img/map/nui/vat_1804.webp', 'img/map/nui/vat_1505.webp', 'img/map/nui/vat_1506.webp', 'img/map/nui/vat_905.webp'], gap: 210 },
    inner: { images: ['img/map/nui/vat_1802.webp', 'img/map/nui/vat_1809.webp', 'img/map/nui/vat_1805.webp', 'img/map/nui/vat_1504.webp', 'img/map/nui/vat_3809.webp', 'img/map/nui/vat_3808.webp', 'img/map/nui/vat_1410.webp'], count: 28 },
    solid: { vat_905: 0.85, vat_1410: 0.5, vat_1504: 0.8, vat_1505: 0.75, vat_1506: 0.85, vat_1803: 0.6, vat_1804: 0.65, vat_1805: 0.75, vat_1806: 0.15, vat_1807: 0.25, vat_3808: 0.9, vat_3809: 0.85 },
  },
  nuoc: {
    name: 'Ven nước', when: { diaHinh: ['ho_nuoc', 'hai_dao'] }, sky: 'may_trang', paper: '#e3ece7', scale: 1,
    floor: { images: ['img/map/nuoc/nen_401.webp', 'img/map/nuoc/nen_402.webp', 'img/map/nuoc/nen_403.webp'], alpha: 0.38 },
    flat: { images: ['img/map/nuoc/vat_120.webp', 'img/map/nuoc/vat_2008.webp', 'img/map/nuoc/vat_2007.webp'], count: 16 },
    edge: { images: ['img/map/nuoc/vat_2001.webp', 'img/map/nuoc/vat_2002.webp', 'img/map/nuoc/vat_424.webp', 'img/map/nuoc/vat_2009.webp', 'img/map/nuoc/vat_403.webp', 'img/map/nuoc/vat_422.webp'], gap: 210 },
    inner: { images: ['img/map/nuoc/vat_410.webp', 'img/map/nuoc/vat_426.webp', 'img/map/nuoc/vat_404.webp', 'img/map/nuoc/vat_418.webp', 'img/map/nuoc/vat_2005.webp', 'img/map/nuoc/vat_2006.webp', 'img/map/nuoc/vat_1802.webp', 'img/map/nuoc/vat_423.webp'], count: 28 },
    solid: { vat_403: 0.9, vat_404: 0.85, vat_418: 0.9, vat_422: 0.95, vat_423: 0.85, vat_424: 0.25, vat_2001: 0.2, vat_2002: 0.2, vat_2009: 0.6 },
  },
  dong_hoang: {
    name: 'Đồng hoang', when: { diaHinh: ['hoang_nguyen'] }, sky: 'may_chieu', paper: '#efe6c9', scale: 1,
    floor: { images: ['img/map/dong_hoang/nen_1401.webp', 'img/map/dong_hoang/nen_1402.webp', 'img/map/dong_hoang/nen_1403.webp'], alpha: 0.65 },
    flat: { images: ['img/map/dong_hoang/vat_5114.webp', 'img/map/dong_hoang/vat_5115.webp', 'img/map/dong_hoang/vat_5116.webp', 'img/map/dong_hoang/vat_5118.webp', 'img/map/dong_hoang/vat_1401.webp'], count: 26 },
    edge: { images: ['img/map/dong_hoang/vat_5106.webp', 'img/map/dong_hoang/vat_5107.webp', 'img/map/dong_hoang/vat_5108.webp', 'img/map/dong_hoang/vat_5110.webp', 'img/map/dong_hoang/vat_1405.webp', 'img/map/dong_hoang/vat_1407.webp'], gap: 210 },
    inner: { images: ['img/map/dong_hoang/vat_1405.webp', 'img/map/dong_hoang/vat_1406.webp', 'img/map/dong_hoang/vat_1407.webp', 'img/map/dong_hoang/vat_1410.webp', 'img/map/dong_hoang/vat_5113.webp', 'img/map/dong_hoang/vat_5123.webp', 'img/map/dong_hoang/vat_1415.webp'], count: 32 },
    solid: { vat_1410: 0.5, vat_1415: 0.5, vat_5106: 0.25, vat_5107: 0.25, vat_5108: 0.25, vat_5110: 0.75, vat_5113: 0.6, vat_5123: 0.6 },
  },
  giay: { name: 'Giấy trắng', sky: 'may_muc' },
};
