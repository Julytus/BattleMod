# bash thu54.sh <tên lượt>: chạy kich_ban_54 ở ba kiểu cùng lúc, và 53 (kiếp cũ). KB=td2: chạy kich_ban_td2 thay cho 54
cd "$(dirname "$0")/.."; S="$(cygpath -m "${SN_TAM:-$PWD/moc_game/sn_tam}")"; O=$S/sn54/$1; mkdir -p $O/a $O/b $O/c $O/d
cp -r mods/song_nguyet $S/gop/mods/
export WEB=1 SN=1 APPDATA="$(cygpath -w "$PWD/moc_game/ban_game")" MODS=$S/gop/mods; node may_hinh.mjs "$S/gop/du_lieu" & H=$!; P=()
timeout 115 node thu_game.mjs $O/a ./kich_ban_${KB:-54}.mjs > $O/a/log 2>&1 & P+=($!)
LE=1 timeout 115 node thu_game.mjs $O/b ./kich_ban_${KB:-54}.mjs > $O/b/log 2>&1 & P+=($!)
DT=1 timeout 115 node thu_game.mjs $O/c ./kich_ban_${KB:-54}.mjs > $O/c/log 2>&1 & P+=($!)
[ -n "$CU" ] && { LE=1 timeout 115 node thu_game.mjs $O/d ./kich_ban_53.mjs > $O/d/log 2>&1 & P+=($!); }
wait ${P[@]}; kill $H; for x in a b c d; do [ -f $O/$x/log ] && { echo "=== $x: $(grep -ac '^đạt' $O/$x/log) đạt"; grep -av "^đạt\|^{" $O/$x/log | tail -12 | cut -c1-600; }; done; ls $O/a
