import json,sys,os,subprocess,glob
S,MOD,RA=sys.argv[1:]; FF=glob.glob(S+'/ff/imageio_ffmpeg/binaries/ffmpeg*.exe')[0]; os.makedirs(RA,exist_ok=True)
for i,d in enumerate(('t54_pc','t54_dt'),1):
    K=f'{S}/quay54/{d}'
    if not os.path.exists(K+'/moc.json'): print('thiếu',d); continue
    j=json.load(open(K+'/moc.json')); m=j['moc']; t0=m[0][1]
    with open(K+'/ds.txt','w') as f:
        for a,b in zip(m,m[1:]): f.write(f"file '{a[0]}'\nduration {(b[1]-a[1])/1000:.4f}\n")
        f.write(f"file '{m[-1][0]}'\n")
    tieng=[x for x in j['tieng'] if x[1]>t0]; dai=(m[-1][1]-t0)/1000
    c=[FF,'-y','-v','error','-f','concat','-i',K+'/ds.txt','-f','lavfi','-t',f'{dai:.3f}','-i','anullsrc=r=44100:cl=mono']; g=''
    for n,(tep,t,to) in enumerate(tieng): c+=['-i',f'{MOD}/tieng/{tep}.mp3']; g+=f'[{n+2}:a]volume={to},adelay={int(t-t0)}:all=1[t{n}];'
    g+='[1:a]'+''.join(f'[t{n}]' for n in range(len(tieng)))+f'amix=inputs={len(tieng)+1}:normalize=0:duration=first[a];[0:v]fps=24,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p[v]'
    o=f'{RA}/{i}_{d}.mp4'; subprocess.run(c+['-filter_complex',g,'-map','[v]','-map','[a]','-c:v','libx264','-crf','20','-preset','medium','-c:a','aac','-b:a','128k','-movflags','+faststart',o],check=True)
    p=subprocess.run([FF,'-i',o,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    print(os.path.basename(o),f'{dai:.1f}s',round(os.path.getsize(o)/1e6,1),'MB',[(a,round((b-t0)/1000,1)) for a,b,_ in tieng],[l.split(']')[-1].strip() for l in p.splitlines() if 'max_volume' in l])
    subprocess.run([FF,'-y','-v','error','-i',o,'-vf',f"fps=8/{dai:.2f},scale={'200' if d=='t54_dt' else '480'}:-2,tile={'8x1' if d=='t54_dt' else '4x2'}",'-frames:v','1',f'{S}/quay54/xem_{d}.png'],check=True)
