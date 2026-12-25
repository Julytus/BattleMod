# Thử mod trong game ẩn, 4 bài một lúc: bash kich_ban/chay.sh [bài...]   không ghi bài nào: chạy hết (chừng 6 phút)
#   bash kich_ban/chay.sh c5          mọi lượt của c5.mjs          bash kich_ban/chay.sh c5:PHAN=1,DT=1    đúng một lượt
# DT=1: khổ điện thoại · LE=1: không có Quỷ Cốc Dị Dung · PHAN=n: ngả chọn thứ n. Ảnh và nhật ký ở moc_game/sn_tam/thu/<lượt>/. SONG_SONG=<số>: đổi số bài một lúc.
# GOI=<song_nguyet.zip>: thử đúng gói phát hành thay cho mã nguồn (bài kiểm đủ mọi tệp giọng sẽ kêu thiếu những tệp gói cố ý bỏ).
# Thêm bài mới: viết kich_ban/<tên>.mjs rồi thêm các lượt của nó vào HET.
HET="beta:LE=1 beta:DT=1 1_1:_ 1_1:LE=1 1_1:DT=1 ll:_ ll:LE=1 ll:DT=1 td2:_ td2:LE=1 td2:DT=1 mo1:_ mo1:LE=1 mo1:DT=1 td4:_ td4:LE=1 td4:DT=1 c2:_ c2:LE=1 c2:DT=1 c3:PHAN=1 c3:PHAN=2 c3:PHAN=3 c4:PHAN=1 c4:PHAN=2 c5:PHAN=1 c5:PHAN=2 c5:PHAN=1,DT=1 c5:PHAN=1,LE=1 vien:_ vien:DT=1 luu:LE=1 tong:PHAN=1,LE=1 tong:PHAN=2,LE=1 tong:PHAN=3,LE=1 tong:PHAN=4,LE=1 cap_nhat:PHAN=1,LE=1 cap_nhat:PHAN=2,LE=1"
cd "$(dirname "$0")/.." || exit 1; node kich_ban/kiem_ma.mjs || exit 1
S="$(cygpath -m "${SN_TAM:-$PWD/moc_game/sn_tam}")"; R=$S/thu; rm -rf "$S/gop/mods/song_nguyet"; if [ -n "$GOI" ]; then python -m zipfile -e "$GOI" "$S/gop/mods/"; else cp -r mods/song_nguyet "$S/gop/mods/"; fi
DS=""; for b in ${@:-$HET}; do case $b in *:*) DS="$DS $b";; *) DS="$DS $(tr ' ' '\n' <<< "$HET" | grep "^$b:" || echo "$b:_")";; esac; done
export R WEB=1 SN=1 APPDATA="$(cygpath -w "$PWD/moc_game/ban_game")" MODS="$S/gop/mods"
node may_hinh.mjs "$S/gop/du_lieu" & H=$!; trap 'kill $H 2>/dev/null' EXIT
mot() { b=${1%%:*}; v=${1#*:}; o=$R/${1//[:,=]/_}; rm -rf "$o"; mkdir -p "$o"; [ "$v" = _ ] || export ${v//,/ }
  timeout ${GIO:-140} node thu_game.mjs "$o" ./kich_ban/$b.mjs > "$o/log" 2>&1; n=$(grep -ac '^đạt' "$o/log")
  if grep -aq '^TẤT CẢ ĐẠT' "$o/log"; then echo "đạt   $1 ($n)"; else echo "HỎNG  $1 ($n đạt), xem $o/log"; grep -aE '^HỎNG|Error|Hết giờ' "$o/log" | head -4 | cut -c1-400; [ -s "$o/log" ] || echo "(nhật ký trống)"; fi; }
export -f mot; KQ=$(printf '%s\n' $DS | xargs -P ${SONG_SONG:-4} -I{} bash -c 'mot {}' | tee >(cat >&2))
if grep -q '^HỎNG' <<< "$KQ"; then echo "CÓ BÀI HỎNG"; exit 1; fi; echo "MỌI BÀI ĐẠT: $(grep -c '^đạt' <<< "$KQ") lượt"
