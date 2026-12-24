import sys,os,glob
S=sys.argv[1]; sys.path[:0]=[S+'/nghe_lib']; sys.path.append(S+'/thu_vien'); os.environ['HF_HOME']=S+'/nghe_model'; os.environ['HF_HUB_OFFLINE']='1'
from faster_whisper import WhisperModel
import numpy as np, soundfile as sf
m=WhisperModel('medium',device='cpu',compute_type='int8',download_root=S+'/nghe_model',cpu_threads=8)
for f in sorted(glob.glob(S+'/tts/ra/*.wav')):
    x,sr=sf.read(f,dtype='float32'); n=int(len(x)*16000/sr); y=np.interp(np.arange(n)*sr/16000,np.arange(len(x)),x).astype('float32')
    s,_=m.transcribe(y,language='zh',beam_size=5,condition_on_previous_text=False,initial_prompt='以下是普通话的句子，古风仙侠。'); print(os.path.basename(f),''.join(a.text for a in s),flush=True)
