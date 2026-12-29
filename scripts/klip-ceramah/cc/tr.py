import sys,subprocess,numpy as np,json
from faster_whisper import WhisperModel
f=sys.argv[1];a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-']),np.float32)
O=[]
for s in WhisperModel(sys.argv[2],compute_type='int8').transcribe(a,language='id',word_timestamps=True,vad_filter=True,condition_on_previous_text=False,beam_size=2,initial_prompt='Ceramah Buya Yahya tentang rumah tangga, suami, istri.')[0]:O.append([round(s.start,1),round(s.end,1),s.text,[(w.word,round(w.start,2),round(w.end,2)) for w in s.words]])
json.dump(O,open(f[:-4]+'.json','w'),ensure_ascii=False)
