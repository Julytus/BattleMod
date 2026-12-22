// CHIÊU LÀM RIÊNG HỆ LÔI: mã món → cách ra đòn và hình, thay cho lối chung ở data/dien.js. Chỉ áp cho người chơi.
export const RIENG = {
  'item.kinh_loi_chi': { color: 0x7b2fd6, shape: { type: 'chain', range: 460, aimWidth: 45, bounces: 0, reach: 260, push: 40 }, look: { cast: 'spark_hand', link: 'purple_bolt', hit: 'shock' } }, // bounces: 0 vì ở trận thật mỗi con bị nảy trúng ăn đủ sát thương
};
