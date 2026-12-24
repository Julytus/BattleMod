import sys,torch,soundfile as sf,time
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(8); m=Qwen3TTSModel.from_pretrained('m',device_map='cpu',dtype=torch.float32)
G='年轻女性，声音清冷、干净，音色偏低，古风仙侠大师姐，语速缓慢，气息轻，冷漠疏离，压低声音轻轻说出，不喊叫，语气冰冷，但藏着一点关心。'
T='我叫慕雪瑶。山上风大，台阶也滑，你跟在我后面走，离我三步远，不要靠得太近。'
for s in (7,8,9,11,21):
    torch.manual_seed(s); t=time.time(); w,sr=m.generate_voice_design(text=T,language='Chinese',instruct=G); sf.write(f'goc_{s}.wav',w[0],sr); print(s,round(len(w[0])/sr,1),'s mất',round(time.time()-t),flush=True)
