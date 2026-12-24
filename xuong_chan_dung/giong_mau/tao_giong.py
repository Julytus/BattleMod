# Giọng do mô tả bằng chữ tạo ra (VoiceDesign), không đưa mẫu giọng của ai vào.
import sys,time,torch,numpy as np,soundfile as sf
from qwen_tts import Qwen3TTSModel
D=sys.argv[1]; torch.set_num_threads(8); t=time.time()
m=Qwen3TTSModel.from_pretrained(D+'/m',device_map='cpu',dtype=torch.float32); print('nạp',round(time.time()-t),flush=True)
GIONG='年轻女性，声音清冷、干净，音色偏低，古风仙侠大师姐，语速缓慢，气息轻，'
CAU=[('1_lanh_khe','你给我滚。',GIONG+'冷漠疏离，压低声音轻轻说出，不喊叫，语气冰冷决绝。'),('2_nen_gian','滚。别再让我看见你。',GIONG+'强压着怒意，声音很轻却寒意逼人，句尾微微发颤。'),('3_dut_khoat','你走吧，滚！',GIONG+'先平静，后一个字短促严厉。')]
for i,(ten,chu,cach) in enumerate(CAU):
    torch.manual_seed(7+i); t=time.time(); w,sr=m.generate_voice_design(text=chu,language='Chinese',instruct=cach); x=np.asarray(w[0],dtype='float32')
    to=np.abs(x)>.012; a,b=max(0,int(to.argmax()-.04*sr)),min(len(x),int(len(x)-to[::-1].argmax()+.18*sr)); x=x[a:b]; noi=x[np.abs(x)>.02]; x=x*min(.075/np.sqrt((noi**2).mean()),.9/np.abs(x).max()); k=int(.02*sr); x[:k]*=np.linspace(0,1,k); k=int(.12*sr); x[-k:]*=np.linspace(1,0,k)
    sf.write(f'{D}/{ten}.mp3',x,sr,format='MP3',subtype='MPEG_LAYER_III'); print(ten,chu,round(len(x)/sr,1),'s, mất',round(time.time()-t),'s',flush=True)
