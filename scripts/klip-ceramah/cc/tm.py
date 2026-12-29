import subprocess,numpy as np,json
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8',cpu_threads=2)
P='Ceramah Buya Yahya: masyaallah, naudzubillah, wahai hamba Allah, kewajibanmu, menuntut, nafkah, salihah, ibu mertua, akhlak, qanaah, menahan amarah, memaafkan, wal kadziminal ghaidh, kekasih Allah.'
S={'niat':('paksu',129.5,244),'belanja':('kiat',702,831),'nuntut':('kiat',1261,1397),'bakti':('kiat',580,720),'marah':('bahagia',60,197),'maaf':('bahagia',194,328)}
for k,(f,a,b) in S.items():
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f+'.mp4','-ar','16000','-ac','1','-f','f32le','-']),np.float32)
 O=[[(w.word.strip(),round(w.start+a,2),round(w.end+a,2)) for w in s.words] for s in m.transcribe(x,language='id',word_timestamps=True,beam_size=4,initial_prompt=P,condition_on_previous_text=False)[0]]
 json.dump(O,open(f't_{k}.json','w'),ensure_ascii=False);print(k,flush=True)
