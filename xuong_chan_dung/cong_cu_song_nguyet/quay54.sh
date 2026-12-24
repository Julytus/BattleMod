# Quay 1.1 trên máy tính và điện thoại, có tiếng: bash cong_cu_song_nguyet/quay54.sh
cd "$(dirname "$0")/.."; S="$(cygpath -m "${SN_TAM:-$PWD/moc_game/sn_tam}")"
mkdir -p $S/quay54/l $S/quay54/phim2; cp -r mods/song_nguyet $S/gop/mods/
export WEB=1 SN=1 APPDATA="$(cygpath -w "$PWD/moc_game/ban_game")" RA="$S/quay54" MODS=$S/gop/mods; node may_hinh.mjs "$S/gop/du_lieu" & H=$!; P=()
for d in t54_pc t54_dt; do DOAN=$d timeout 100 node thu_game.mjs $S/quay54/l "./cong_cu_song_nguyet/quay54.mjs" > $S/quay54/l/$d.log 2>&1 & P+=($!); done; wait ${P[@]}; kill $H; grep -h khung $S/quay54/l/*.log
venv/Scripts/python.exe -X utf8 cong_cu_song_nguyet/ghep54.py $S mods/song_nguyet $S/quay54/phim2
