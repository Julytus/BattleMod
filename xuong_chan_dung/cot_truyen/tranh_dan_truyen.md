# Tranh dẫn truyện của mod Song Nguyệt

Đã đẩy lên nhánh `song-nguyet` theo ý Julytus (24/12/2026), sau này sẽ ẩn.

## Quy ước
- Thi thoảng, ở cảnh thật cần, truyện hiện một bức họa kiểu sự kiện của Quỷ Cốc Bát Hoang để dẫn dắt. Không dùng cho mọi đoạn thoại.
- Khung: tranh ở trên, ô giấy sáng ở dưới gồm lời dẫn 1–3 câu và 1–2 nút chọn. Xem `tranh_mau/khung_1.png` tới `khung_3.png`.
- Tranh dùng cho lời dẫn và khung cảnh. Khi nhân vật nói chuyện thì vẫn dùng khung đối thoại hai người.
- Người dùng tạo tranh. Lúc làm tới cảnh nào cần, Claude gửi prompt; người dùng chạy prompt kèm ảnh tham chiếu `tranh_mau/tranh_1.png` tới `tranh_3.png`, rồi gửi tranh lại.

## Phong cách
- Thủy mặc đơn sắc xám, nền có vân giấy cũ, không màu.
- Nét cọ đen đậm, thô, đứt đoạn; mảng xám phẳng, ít chi tiết.
- Người chỉ là bóng hoặc một phần thân thể (bàn tay, tấm lưng), không vẽ rõ mặt.
- Một điểm sáng trắng nhòe để dẫn mắt. Bố cục trống, một ý chính.
- Tỉ lệ ngang khoảng 16:10. Không chữ, không khung viền, không chữ ký.

## Phần đuôi dùng chung cho mọi prompt
> monochrome Chinese ink wash illustration, rough bold black brush strokes with broken dry-brush edges, flat muted grey tones, aged paper texture, sparse minimal detail, large empty space, soft white glow as the only highlight, faceless silhouetted figures, somber wuxia mood, match the style of the reference images, 16:10 landscape, no color, no text, no border, no signature

## Cảnh dự kiến (chưa gửi prompt)
| Chương | Cảnh |
|---|---|
| 2 | Ngày giỗ trước tòa thành băng; sương trắng nuốt góc thành; bóng một người phụ nữ đứng giữa trời băng |
| 4 | Lò than đỏ trong căn phòng phủ sương |
| 5 | Bóng Mộ trưởng lão phá lớp băng trong đêm |
| 6 | Căn nhà đóng băng cuối phố; hồi ức hai mẹ con dưới phố; người cha trước căn phòng trống |
| 7 | Pháp bảo đã nguội trong lòng bàn tay; dị hỏa lưu chuyển qua ba bóng người |
| Kết | Ấm trà và ván cờ trước mộ (Tịch dương); bàn tay áp pháp bảo lên ngực tới sáng (Song nguyệt) |

## Cách dẫn truyện của DLC Ngũ Đóa Kim Hoa (xem video ngày 2026-12-24)
Nguồn: https://www.youtube.com/watch?v=r0eyu0t3bsY (Shuang Ling), https://www.youtube.com/watch?v=lJw-3IfJB9Y (Ngao Dao, tiếng Việt)
- Lời kể chỉ nằm trong thẻ tranh; khung đối thoại chỉ có lời nói.
- Tranh vẽ một chi tiết cận cảnh (hai bàn tay, hoa héo, giọt nước mắt), thay cho cử động của nhân vật.
- Mỗi lần gặp ngắn, rồi giao một việc nhỏ; làm xong quay lại thì cô ấy khác đi một chút.
- Bí mật lộ dần qua người khác và qua hậu quả, không kể ngay từ đầu.
- Tranh tham chiếu thêm từ video Shuang Ling: `tranh_mau/tranh_4.png` (hai tay chạm nhau), `tranh_5.png` (tay đưa ra, hàn khí). Chỉ dùng làm tham chiếu nét vẽ, không đưa vào mod.
- Đuôi prompt mới, sát nét DLC hơn (thay đuôi cũ): loose hand-drawn black ink line sketch, uneven confident outlines, flat mid-grey background, one or two flat grey shading tones, soft blurred white glow behind the main subject, subtle paper grain, almost no detail, no face, match the line quality and grey tones of the reference images, do not copy their content, 16:10 landscape, no color, no text, no border, no signature
- Tranh đã có: `tranh/1_1a.png` (bậc đá), `tranh/1_1b.png` (bàn tay rụt lại). Bản dùng trong mod: `mods/song_nguyet/tranh/*.webp`, 1120x700.
- Đã gửi prompt đợt 2: TD1 vỏ kiếm, TD2 bát canh, TD3 găng tay, TD4 bó hương, MO1 hai bài vị.

## Mẫu prompt (dùng từ 2026-12-24)
Thứ tự: SCENE (một ý, có nhân vật) / FRAMING (góc máy, cỡ người từ nửa chiều cao tranh) / CHARACTER / SETTING / STYLE / AVOID.
- Tuyết Dao: slender young woman, very long straight black hair falling down her back, small crown-shaped ancient Chinese hairpiece, layered white hanfu with wide flowing sleeves
- STYLE và AVOID: chép nguyên từ prompt TD3 đã gửi.
- Bỏ TD1 Vỏ kiếm (người dùng thấy không thật). TD5 và 5.2 còn nhắc buổi tập kiếm, phải sửa khi viết tới; tính lại điểm thân.

## Khuôn STYLE nét mềm (25/12/2026, thay các STYLE cũ)
Viết "thick black outlines" thì Gemini tô đen dày; viết "remove all shading" thì tranh sáng bừng. Dùng:
- STYLE: loose dry-brush ink sketch like the reference image. Outlines are thin to medium, soft charcoal grey, NOT pure black, pressure changes along each stroke, some parts fade out or break. Only the hair and the belt are near-black. Flat mid-grey tones, dark muted overall exposure, the same average brightness as the reference image. Subtle paper grain, greyscale, landscape 16:10.
- AVOID: heavy black outlines, uniform line thickness, bold comic inking, clean vector lines, pure white areas, bright background, high contrast, anime style, realistic rendering, color, text, border, watermark.
- Tranh lỡ đậm nét: hàm `gay` trong `cong_cu_song_nguyet/tranh_kt.py` làm nét đứt quãng, nhạt bớt mà không làm sáng nền; mọi tranh Gemini đều qua hàm này.
