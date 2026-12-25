# Tranh TD2: bát canh đóng băng

Dòng kể: "Bữa cơm đã tan từ lâu. Bát canh bên cạnh cô đã đóng băng."
Ảnh gửi kèm nằm ở `cot_truyen/gui_gemini_td2/`.

## Cách 1 (nên dùng): ngồi một mình trong tối
Gửi kèm: `1_ngoi_mot_minh.png`, rồi `mau_tuyet_dao.png`

```
Edit the FIRST image. The second image only shows how the woman must look: use her hairstyle and robe, not her pose or drawing style.

CHANGE ONLY THESE:
- Hair: long, straight and black, hanging loose, with one small topknot held by a small silver crown. One flat near-black shape with very few strands.
- Robe: plain white robe with a high closed collar, long wide sleeves, simple sash. Light grey, very few fold lines.
- Add one plain soup bowl on the floor in the empty space to the left, a short distance from her knees. The soup is frozen solid: a flat pale ice surface with two or three thin cracks, white frost on the rim. No steam.
- Add a thin patch of white frost on the floor around the bowl, fading out toward her robe.

KEEP EXACTLY: her sitting pose, her position and size, her lowered face half hidden by hair, the dark empty background, the soft white specks like falling snow, the framing.

STYLE: identical to the first image. Loose dry-brush ink sketch, thin to medium charcoal outlines with gaps, flat greys, subtle paper grain, greyscale, landscape 16:10. Every added object and the background must use the same loose dry-brush strokes as the first image: broken uneven outlines, softer and fainter than the woman, no wood grain, no clean vector edges.
AVOID: steam, food, chopsticks, table, large ice crystals, extra people, white hair, open neckline, detailed jewelry, heavy black outlines, clean line art, anime style, realistic rendering, bright background, color, text, border, watermark.
```

## Cách 2: ngồi bên bàn ăn
Gửi kèm: `2_ngoi_ben_ban.png`, rồi `mau_tuyet_dao.png`

```
Edit the FIRST image. The second image only shows how the woman must look: use her hairstyle and robe, not her pose or drawing style.

CHANGE ONLY THESE:
- Hair: long, straight and black, with one small topknot held by a small silver crown. Her eyes stay hidden in shadow. One flat near-black shape with very few strands.
- Robe: plain white robe with a high closed collar, chest fully covered, long wide sleeves, simple sash. Light grey, very few fold lines.
- Table: remove the teapot and cups. Put one plain soup bowl in their place. The soup is frozen solid: a flat pale ice surface with two or three thin cracks, white frost on the rim and on the table around it. No steam.
- Background: remove the tree, the grass and the moon. Leave an empty, dim room, darker than now.

KEEP EXACTLY: her pose, her position and size, her lowered face, the edge of the table, the framing.

STYLE: identical to the first image. Loose dry-brush ink sketch, thin to medium charcoal outlines with gaps, flat greys, subtle paper grain, greyscale, landscape 16:10. Every added object and the background must use the same loose dry-brush strokes as the first image: broken uneven outlines, softer and fainter than the woman, no wood grain, no clean vector edges.
AVOID: steam, teapot, chopsticks, large ice crystals, extra people, white hair, open neckline, detailed jewelry, heavy black outlines, clean line art, anime style, realistic rendering, bright background, color, text, border, watermark.
```

## Làm ấm lại (người dùng thấy bản cách 1 lạnh lẽo quá)
Gửi tiếp trong cùng cuộc trò chuyện, hoặc gửi kèm `3_ban_lanh.png`

```
Edit this image. It feels too cold and bleak. Make it a quiet, gentle moment after a shared dinner, using light only, still greyscale.

CHANGE ONLY THESE:
- Remove all the floating white specks.
- Add one small oil lamp on the floor at the far left, behind the bowl, with a small soft flame. Its light makes a wide soft glow on the wall and fades slowly to mid grey at the right edge.
- Background: lighter than now, a soft mid grey instead of near black. Add a faint line where the wall meets the floor.
- Behind the bowl, add the end of a low wooden table with two empty bowls and a pair of chopsticks, drawn small, faint and simple.
- Frost: keep only a thin rim of frost on the soup bowl and the cracked ice inside it. Remove the frost patch on the floor.
- Face: add soft simple features, eyes lowered, calm and a little lonely, not sad. Light grey shadow under the hair.
- Robe: slightly darker light grey, less contrast with the background.

KEEP EXACTLY: her sitting pose, position and size, her hair and crown, the soup bowl and its position, the framing.

STYLE: loose dry-brush ink sketch, thin to medium charcoal outlines with gaps, flat greys, subtle paper grain, greyscale, landscape 16:10. Every added object and the background must use the same loose dry-brush strokes as the first image: broken uneven outlines, softer and fainter than the woman, no wood grain, no clean vector edges.
AVOID: snow, floating specks, steam, extra people, tears, heavy black outlines, clean line art, anime style, realistic rendering, pure white areas, color, text, border.
```

## Bản đã dùng
Gemini ra đồ vật nét quá sắc, làm mềm lại bằng `cong_cu_song_nguyet/tranh_td2.py`: `nguon/gemini/td2.png` thành `td2_mem.png`.
Prompt sau này luôn phải bắt nét như Quỷ Cốc cho cả đồ vật thêm vào (câu "Every added object…" ở trên).
