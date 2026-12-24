# Nhân giọng Tuyết Dao từ tuyet_dao_goc.wav (giọng AI tạo từ mô tả chữ, seed 8, giống mẫu lanh_khe.mp3 nhất). Đọc các câu zh trong truyen.js, mỗi câu 3 bản; nghe lại rồi chọn. Mô hình: Qwen3-TTS-12Hz-1.7B-Base.
# Nhân giọng: chọn bản gốc giống mẫu 1 nhất rồi nói mọi câu bằng giọng ấy
import sys,json,torch,time,numpy as np,soundfile as sf,re,glob
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(8); m=Qwen3TTSModel.from_pretrained('base',device_map='cpu',dtype=torch.float32)
T='我叫慕雪瑶。山上风大，台阶也滑，你跟在我后面走，离我三步远，不要靠得太近。'
def vec(f): return m.create_voice_clone_prompt(ref_audio=f,x_vector_only_mode=True)[0].ref_spk_embedding.flatten().float()
def gan(a,b): return float(torch.nn.functional.cosine_similarity(a,b,0))
mau=vec('1_lanh_khe.mp3'); d={f:gan(vec(f),mau) for f in sorted(glob.glob('goc_*.wav'))}; print(d,flush=True); goc=max(d,key=d.get); print('chọn',goc,flush=True); vg=vec(goc)
p=m.create_voice_clone_prompt(ref_audio=goc,ref_text=T)
s=open(sys.argv[1],encoding='utf8').read(); ds=re.findall(r"noi: \['td', '([^']*)', '(\w+)'\], zh: '([^']*)'",s)
for vi,ten,zh in ds:
    ra=[]
    for k in range(3):
        torch.manual_seed(40+k); t=time.time(); w,sr=m.generate_voice_clone(text=zh,language='Chinese',voice_clone_prompt=p); x=np.asarray(w[0],'float32')
        to=np.abs(x)>.012; a,b=max(0,int(to.argmax()-.04*sr)),min(len(x),int(len(x)-to[::-1].argmax()+.18*sr)); x=x[a:b]; noi=x[np.abs(x)>.02]; x=x*min(.075/np.sqrt((noi**2).mean()),.9/np.abs(x).max()); q=int(.02*sr); x[:q]*=np.linspace(0,1,q); q=int(.12*sr); x[-q:]*=np.linspace(1,0,q)
        f=f'ra/{ten}_{k}'; sf.write(f+'.wav',x,sr); g=gan(vec(f+'.wav'),vg); print(ten,k,zh,round(len(x)/sr,1),'s giống',round(g,3),'mất',round(time.time()-t),flush=True)
