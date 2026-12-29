import certifi,os,asyncio,subprocess,json,re,sys,time,numpy as np,cv2
CA=os.path.expanduser('~/.ccr/ca-bundle.crt');certifi.where=lambda:CA
import edge_tts
from cfg import C
from playwright.sync_api import sync_playwright
K=sys.argv[1];c=C[K];only=[float(x) for x in sys.argv[2:]];W,H,TH,FPS,SR=1080,1920,1010,30,48000
SRC='../cc/paksu.mp4';run=lambda *a:subprocess.run(a,check=True)
rd=lambda *a:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error',*a,'-ac','1','-ar',str(SR),'-f','f32le','-']),np.float32).astype(float)
def norm(x,db):
 r=np.sqrt(np.mean(x[np.abs(x)>.01]**2));return x*(10**(db/20)/r)
if not os.path.exists(f'{K}.json'):
 from faster_whisper import WhisperModel
 m=WhisperModel('small',compute_type='int8');cn=lambda s:len(re.sub(r'\W','',s));O=[]
 for i,x in enumerate(c['vo']):
  f=f'{K}{i}';asyncio.run(edge_tts.Communicate(x,'en-US-BrianMultilingualNeural',rate='+5%',pitch='-2Hz').save(f+'.mp3'))
  run('ffmpeg','-v','error','-y','-i',f+'.mp3','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','48000','-ac','1',f+'.wav')
  a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f+'.wav','-ar','16000','-f','f32le','-']),np.float32);d=len(a)/16000
  w=[(z.word.strip(),float(z.start)) for q in m.transcribe(a,language='id',word_timestamps=True)[0] for z in q.words if cn(z.word)];print(' '.join(z for z,_ in w),d)
  tot=sum(cn(z) for z,_ in w);k=0;P=[]
  for z,b in w:P.append((k/tot,b));k+=cn(z)
  k=0;ws=[]
  for z in x.split():ws.append([z,float(np.interp(k/cn(x),[p[0] for p in P]+[1],[p[1] for p in P]+[d]))]);k+=cn(z)
  O.append(dict(d=d,w=ws))
 json.dump(O,open(f'{K}.json','w'))
V=json.load(open(f'{K}.json'))
# garis waktu: (jenis, sumber, mulai sumber, t0, t1)
t=0;TLN=[];CAP=[];AU=[]
def vo(i,pad):
 global t
 TLN.append(('br',c['br'][i],0,t,t+V[i]['d']+pad));CAP.append((t+.08,[(w,b+t+.08) for w,b in V[i]['w']],t+V[i]['d']+pad));AU.append((t+.08,norm(rd('-i',f'{K}{i}.wav'),-19)));t+=V[i]['d']+pad
vo(0,.4);tc=t
for s,e,ws in c['seg']:
 q=[(x.rsplit('@',1)[0],float(x.rsplit('@',1)[1])-s+t) for x in ws.split()];TLN.append(('cl',SRC,s,t,t+e-s));CAP.append((t,q,t+e-s));x=norm(rd('-ss',str(s),'-t',str(e-s),'-i',SRC,'-af','highpass=f=90,afftdn=nf=-28,acompressor=threshold=-22dB:ratio=3'),-18.5);n=int(.012*SR);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);AU.append((t,x));t+=e-s
t+=.0;to=t;vo(1,.25);td=t;vo(2,1.6);END=t
html='''<meta charset=utf8><style>@font-face{font-family:PJ;src:url(PlusJakartaSans.ttf);font-weight:200 800}@font-face{font-family:FR;src:url(FR.ttf);font-style:italic}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:PJ;font-weight:800;color:#105C43;letter-spacing:-.02em}.l{position:absolute;display:none;text-align:center}.fr{font-family:FR;font-style:italic;font-weight:400;color:#C4553A}.pill{background:#105C43;color:#F8F4E3;border-radius:26px;padding:4px 28px 12px;display:inline-block}</style>
<div class=l id=bg style="inset:0;overflow:hidden"><div style="position:absolute;left:0;top:860px;width:1080px;height:1060px;background:linear-gradient(#EFE0C6,#F3E6CD 30%)"></div>IMG</div>
<div class=l id=a style="left:380px;top:962px;width:620px"><div style="background:#FFFaf0;border:5px solid #105C43;border-radius:46px;padding:12px 16px 26px;box-shadow:0 14px 30px #105c4330"><div style="font-size:58px;line-height:1.05">A0</div><div class=fr style="font-size:138px;line-height:.98">A1</div></div></div>
<div class=l id=b style="left:540px;top:1236px;width:480px"><div style="font-size:52px;line-height:1.1">B0</div><div class=pill style="font-size:66px;margin-top:6px;line-height:1.15">B1</div></div>
<div class=l id=c style="left:540px;top:1408px;width:480px;line-height:1.14"><div style="height:4px;background:#C4553A;width:150px;margin:0 auto 16px;border-radius:9px"></div><div style="font-size:42px;font-weight:700">C0</div><div class=fr style="font-size:62px;line-height:1.08">C1</div><div style="font-size:44px">C2</div></div>
<div class=l id=d style="left:520px;top:1236px;width:510px;line-height:1.1"><div style="font-size:52px">D0</div><div class=fr style="font-size:72px;white-space:nowrap">D1</div><div style="font-size:48px">D2</div><div style="font-size:30px;font-weight:700;margin-top:34px;letter-spacing:0">Cek kesiapanmu gratis di</div><div class=pill style="font-size:46px;margin-top:8px">siapnikah.id</div></div>
<div class=l id=logo style="left:0;right:0;top:92px;color:#fff;font-size:38px;font-weight:700"><span style="background:#0d2b20cc;border-radius:40px;padding:10px 28px 12px">siapnikah.id</span></div>
<div class=l id=n1 style="left:0;right:0;top:166px"><span style="color:#fff;font-size:25px;font-weight:600;letter-spacing:0;background:#0009;border-radius:20px;padding:6px 18px">Narasi siapnikah.id · video ilustrasi</span></div>
<div class=l id=n2 style="left:0;right:0;top:166px"><span style="color:#fff;font-size:25px;font-weight:600;letter-spacing:0;background:#0009;border-radius:20px;padding:6px 18px">Buya Yahya · Sumber: Al-Bahjah TV (CC BY)</span></div>'''.replace('IMG',c['img'])
for k in 'abcd':
 for j,x in enumerate(c[k]):html=html.replace(f'>{k.upper()}{j}<',f'>{x}<')
open(f'{K}.html','w').write(html)
png=lambda b:cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_UNCHANGED).astype(np.float32);LY={};CP=[]
with sync_playwright() as p:
 b=p.chromium.launch(args=['--allow-file-access-from-files']);pg=b.new_page(viewport=dict(width=W,height=H));pg.goto(f'file:///home/claude/w/klip/{K}.html');pg.evaluate('document.fonts.ready')
 for i in ['bg','a','b','c','d','logo','n1','n2']:
  pg.evaluate("i=>document.querySelectorAll('.l').forEach(e=>e.style.display=e.id==i?'block':'none')",i);pg.wait_for_timeout(150);im=png(pg.screenshot(omit_background=True));y,x=np.where(im[:,:,3]>0);LY[i]=(x.min(),y.min(),im[y.min():y.max()+1,x.min():x.max()+1])
 pg.evaluate("document.querySelectorAll('.l').forEach(e=>e.remove());document.body.insertAdjacentHTML('beforeend','<div id=k style=\"position:absolute;left:0;top:0;width:1080px;text-align:center;font-size:62px;color:#FFE24A;-webkit-text-stroke:12px #101;paint-order:stroke fill;padding-top:10px\"></div>')")
 for t0,ws,te in CAP:
  G=[];g=[]
  for j,w in enumerate(ws):
   g.append(w);n=len(' '.join(x[0] for x in g));nx=ws[j+1] if j+1<len(ws) else None;last=nx and nx[0][-1] in '.?,' and n+len(nx[0])<30
   if w[0][-1] in '.?' or (not last and (w[0][-1]==',' and n>9 or n>15)):G.append(g);g=[]
  if g:G.append(g)
  for j,q in enumerate(G):
   pg.evaluate("t=>k.textContent=t",' '.join(x[0] for x in q));CP.append((q[0][1]-.04,G[j+1][0][1]-.04 if j+1<len(G) else te,png(pg.screenshot(omit_background=True,clip=dict(x=0,y=0,width=W,height=110)))))
def over(f,im,x,y,al=1.,s=1.):
 if al<=0:return
 if s!=1:h,w=im.shape[:2];n=cv2.resize(im,None,fx=s,fy=s);x+=(w-n.shape[1])//2;y+=(h-n.shape[0])//2;im=n
 h,w=im.shape[:2];x0,y0=max(x,0),max(y,0);x1,y1=min(x+w,W),min(y+h,H);im=im[y0-y:y1-y,x0-x:x1-x];a=im[:,:,3:]/255*al;r=f[y0:y1,x0:x1];f[y0:y1,x0:x1]=(r*(1-a)+im[:,:,:3]*a).astype(np.uint8)
clip=lambda v:min(1,max(0,v));back=lambda v:1+2.4*(clip(v)-1)**3+1.4*(clip(v)-1)**2
class Src:
 def __init__(s,kind,f,ss):
  bw='hue=s=0,eq=contrast=1.1:brightness=-0.04'
  if kind=='cl':cy=200 if 129<ss<134.5 or 105<ss<120 else 150;a=['-ss',str(ss),'-i',f];vf=f'fps=30,crop=784:732:629:{cy},scale=1210:1132:flags=lanczos,setsar=1,{bw},unsharp=5:5:.5'
  else:a=['-ss','3','-stream_loop','-1','-i',f'../br/{f}.mp4'];vf=f'fps=30,scale=1210:1132:force_original_aspect_ratio=increase:flags=lanczos,crop=1210:1132,setsar=1,{bw}'
  s.p=subprocess.Popen(['ffmpeg','-v','quiet',*a,'-vf',vf+',format=bgr24','-f','rawvideo','-'],stdout=subprocess.PIPE);s.l=None
 def rd(s,z):
  b=s.p.stdout.read(1210*1132*3)
  if len(b)==1210*1132*3:s.l=np.frombuffer(b,np.uint8).reshape(1132,1210,3)
  w,h=int(W*z),int(TH*z);x,y=(1210-w)//2,min(1132-h,(1132-h)//2);return cv2.resize(s.l[y:y+h,x:x+w],(W,TH))
bx,by,bim=LY['bg'];ramp=np.clip((np.arange(by,H)-(872))/110,0,1).astype(np.float32)[:,None,None];sh=bim[:,:,:3]
# audio
A=np.zeros(int(END*SR)+SR);rng=np.random.default_rng(2)
from scipy.signal import butter,sosfilt
def wh(d=.6):n=int(d*SR);u=np.linspace(0,1,n);return sosfilt(butter(2,[350,2800],'bandpass',fs=SR,output='sos'),rng.normal(size=n))*np.sin(np.pi*u)**2*.12
for a,x in AU+[(tc-.35,wh()),(to-.35,wh()),(td+.05,rd('-i','ding.wav')*.16)]:i=int(a*SR);A[i:i+len(x)]+=x
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atrim=0:{END},loudnorm=I=-15:TP=-1.5:LRA=8','-ar','48000','-ac','2',f'{K}mix.wav'],input=A.astype(np.float32).tobytes(),check=True)
ramp2=np.clip((np.arange(by,H)-835)/45,0,1).astype(np.float32)[:,None,None]
def frame(t,fr,cap=True,cover=False):
 q=[x for x in TLN if x[3]<=t+1e-6][-1];ramp=ramp2 if q[0]=='cl' and (129<q[2]<134.5 or 105<q[2]<120) else globals()['ramp']
 f=np.zeros((H,W,3),np.uint8);f[:TH]=fr;f[by:H]=(f[by:H].astype(np.float32)*(1-ramp)+sh*ramp).astype(np.uint8)
 x,y,im=LY['a'];over(f,im,x,y,1,1+.01*np.sin(t*2))
 for id,ts,te in(('b',-1,td),('c',to+.9,td),('d',td,99)):
  if t<ts or t>te:continue
  x,y,im=LY[id];k=back((t-ts)/.4) if ts>0 else 1;over(f,im,x,y,clip((t-ts)/.2)*(clip((te-t)/.18) if te<90 else 1),.8+.2*k)
 for id in('logo','n2' if tc<=t<to else 'n1'):x,y,im=LY[id];over(f,im,x,y)
 if cap:
  for a,b,im in CP:
   if a<=t<b:over(f,im,0,790,clip((t-a)/.08+.4),.92+.08*back((t-a)/.2));break
 return f
if only:
 R=[]
 for t in only:
  i=max(j for j,q in enumerate(TLN) if t>=q[3]);k,s,ss,a,b=TLN[i];S=Src(k,s,ss+(t-a));R.append(cv2.resize(frame(t,S.rd(1.05)),(324,576)));S.p.kill()
 cv2.imwrite(f'{K}s.jpg',cv2.hconcat(R));print(END,tc,to,td);sys.exit()
out=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-i',f'{K}mix.wav','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',f'out/{c["slug"]}.mp4'],stdin=subprocess.PIPE)
cur=-1;S=None;N=int(END*30);cov=False
for n in range(N):
 t=n/30;i=max(j for j,q in enumerate(TLN) if t>=q[3]-1e-6);k,s,ss,a,b=TLN[i]
 if i!=cur:
  if S:S.p.kill()
  S=Src(k,s,ss);cur=i
 z=(1.12-.05*clip((t-a)/(b-a)))-(.12*(i%2) if k=='cl' else 0);z=max(.86,z);fr=S.rd(z)
 if t-a<.12 and i and (k=='br' or TLN[i-1][0]=='br'):fr=cv2.add(fr,int(120*(1-(t-a)/.12)))
 f=frame(t,fr);out.stdin.write(f[:,:,::-1].tobytes())
 if not cov and k=='cl' and t>tc+.8:cv2.imwrite(f'out/{c["slug"]}-cover.jpg',frame(t,fr,False),[1,93]);cov=True
out.stdin.close();print(K,out.wait(),END)
