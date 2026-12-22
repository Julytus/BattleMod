// NHÓM HÌNH → LỐI DIỄN. Nhóm là tên hình chiêu của game bỏ đuôi (xich_c → xich, kiem_khi_3 → kiem_khi_). Lối diễn khai ở data/dien.js.

export const HO = {
  kiem_khi_: 'kiem_phi', kiem_tran: 'kiem_phi',
  chem_: 'dao_tram', huyet_nguyet: 'dao_tram', pha_thuan: 'dao_tram',
  ten: 'tien_xa', am_khi: 'tien_xa',
  quyen: 'quyen_chuong', chuong_: 'quyen_chuong', cuoc: 'quyen_chuong', nen: 'quyen_chuong',
  phun: 'hoa_phun', quy_hoa: 'hoa_phun',
  set: 'loi_giang',
  loc: 'loc_xoay', hut_nguyen: 'loc_xoay',
  xich: 'xich_troi', luoi: 'xich_troi', hong_lang: 'xich_troi', cot_troi: 'xich_troi',
  khien: 'ho_than', giap: 'ho_than', trao: 'ho_than', bat_khuat: 'ho_than',
  hoi_xuan: 'hoi_sinh', tinh_hoa: 'hoi_sinh',
  no: 'no_bao', khi_bao: 'no_bao', cau: 'no_bao', huyet_boc: 'no_bao',
};

/** Nhóm chưa có lối riêng: nhóm → lối sẽ làm. Tạm thời đi theo HO_DANG. */
export const HO_TAM = {
  dam: 'thuong_dam', chi: 'chi_tia', u_anh: 'chi_tia',
  trao_: 'trao_can', can: 'trao_can', vo: 'trao_can', duoi: 'trao_can', thi_trao: 'trao_can', quy_thu: 'trao_can',
  song: 'song_quet', huyet_trieu: 'song_quet', bang: 'bang_moc', manh_vo: 'bang_moc', phi_thach: 'thach_ap', tran_ap: 'thach_ap', mua: 'mua_roi',
  doc_vu: 'doc_vu', co_trung: 'doc_vu', doc_xa: 'doc_vu', hon: 'hon_phach', doat_linh: 'hon_phach', thi_quan: 'hon_phach', huyet: 'huyet_phap', te_huyet: 'huyet_phap',
  nhac: 'am_luat', am_ba: 'am_luat', chinh_khi: 'am_luat', van_ngon: 'am_luat', but_phap: 'am_luat', me_hon: 'me_hoac', dao_hoa: 'me_hoac', vong_an: 'an_phap', anh_don: 'than_phap',
};

/** Lối dự phòng theo dạng chiêu: cho nhóm lạ, và cho chiêu thủ, hồi, lệnh mang hình của một lối chỉ có đòn đánh (hoặc ngược lại). */
export const HO_DANG = { cong: 'no_bao', khong_che: 'xich_troi', thu: 'ho_than', hoi_phuc: 'hoi_sinh', lenh: 'hieu_lenh' };

/** Cỡ chiêu 0, 1, 2 = nhẹ, vừa, đại chiêu. Điểm = hồi chiêu (hiệp) + linh lực / spirit; địch không có linh lực thì điểm = hồi chiêu × foe. */
export const CO = { spirit: 12, foe: 1.25, mid: 1.6, big: 4 };
