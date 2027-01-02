# Klip kajian >= 2 menit: bumper + ceramah menerus (wajah & suara asli) + CTA. python3 klip3.py <kunci> [detik pratinjau...]
import certifi,os,asyncio,subprocess,json,re,sys,time,numpy as np,cv2
CA=os.path.expanduser('~/.ccr/ca-bundle.crt')
if os.path.exists(CA):certifi.where=lambda:CA
import edge_tts
from cfg3 import C,SRC
from playwright.sync_api import sync_playwright
from scipy.signal import butter,sosfilt
from scipy.ndimage import gaussian_filter1d
K=sys.argv[1];c=C[K];NAMA=c.get('nama','Buya Yahya');LIS=c.get('lis','CC BY');B=c['b_'];only=[float(x) for x in sys.argv[2:]];W,H,SR,FPS,TH=1080,1920,48000,30,890
SF,_,_,CH=SRC[c['src']];R0,R1=c['r'];HERE=os.path.abspath('.')
rd=lambda *a:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error',*a,'-ac','1','-ar',str(SR),'-f','f32le','-']),np.float32).astype(float)
def norm(x,db):r=np.sqrt(np.mean(x[np.abs(x)>.01]**2));return x*(10**(db/20)/r)
VO=[]
for i,x in enumerate(c['vo']):
 f=f'{K}_{i}.wav'
 if not os.path.exists(f):
  for k in range(4):
   try:asyncio.run(edge_tts.Communicate(x,'en-US-BrianMultilingualNeural',rate='+5%',pitch='-2Hz').save('t_'+f+'.mp3'));break
   except Exception:time.sleep(4)
  subprocess.run(['ffmpeg','-v','error','-y','-i','t_'+f+'.mp3','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','48000','-ac','1',f],check=True)
 VO.append(norm(rd('-i',f),-19))
tc=.08+len(VO[0])/SR+.35;to=tc+R1-R0;END=to+len(VO[1])/SR+1.5;tv=tc+c.get('lead',0) # lead: bumper ditahan (detik) saat awal sumber masih kartu judul, suara tetap utuh
# subtitle: teks koreksi dipasangkan ke waktu kata whisper
cn=lambda s:max(1,len(re.sub(r'\W','',s)));CAP=[]
SEG=[(s[0][1],s[-1][2],s,c['t'].get(i,' '.join(w[0] for w in s).replace(' -','-'))) for i,s in enumerate(json.load(open(f'../cc/t_{K}.json'))) if s]+[(a,b,None,t) for a,b,t in c.get('ex',[])]
for a,b,s,t in SEG:
 if not t or b<R0+.2 or a>R1-.2:continue
 P=[(0,a),(1,b)]
 if s:
  T=sum(cn(w[0]) for w in s);k=0;P=[]
  for w in s:P.append((k/T,w[1]));k+=cn(w[0])
  P.append((1,s[-1][2]))
 ws=t.split();T=sum(map(cn,ws));k=0;q=[]
 for w in ws:q.append((w,float(np.interp(k/T,[p[0] for p in P],[p[1] for p in P]))-R0+tc));k+=cn(w)
 G=[];g=[]
 for j,w in enumerate(q):
  g.append(w);n=len(' '.join(x[0] for x in g));nx=q[j+1] if j+1<len(q) else None;last=nx and nx[0][-1] in '.?,' and n+len(nx[0])<29
  if w[0][-1] in '.?' or (not last and (w[0][-1]==',' and n>9 or n>16)):G.append(g);g=[]
 if g:G.append(g)
 for j,g in enumerate(G):CAP.append([g[0][1]-.04,G[j+1][0][1]-.04 if j+1<len(G) else b-R0+tc+.35,' '.join(x[0] for x in g)])
CAP.sort()
for j in range(len(CAP)-1):CAP[j][1]=min(CAP[j][1],CAP[j+1][0])
CAP=[x for x in CAP if x[0]>=tc-.1 and x[0]<to]
# jalur wajah
F=json.load(open(f'f_{K}.json'));F=[[None]*4 if i<c.get('lead',0)*3 else r for i,r in enumerate(F)];xs=np.array([np.nan if r[0] is None else r[0] for r in F]);ii=np.arange(len(xs));ok=~np.isnan(xs);xs=np.interp(ii,ii[ok],xs[ok]);fy=np.median([r[1] for r in F if r[0]])
sp=[0]+[i for i in range(1,len(xs)) if abs(xs[i]-xs[i-1])>170]+[len(xs)];PX=np.concatenate([gaussian_filter1d(xs[a:b],4,mode='nearest') for a,b in zip(sp,sp[1:])])
cw=c.get('cw',{'paksu':800,'kiat':900,'bahagia':800,'cinta':800}.get(c['src'],760));ch=cw*TH/W;cy0=int(np.clip(fy-.46*ch,*{'paksu':(0,846-ch),'kiat':(138,942-ch),'bahagia':(0,1080-ch),'cinta':(0,672-ch)}.get(c['src'],(0,SRC[c['src']][1][1]-ch))))
def crop(fr,u):
 i=u*3;j=int(min(i,len(PX)-1));n=min(j+1,len(PX)-1);x=PX[j] if abs(PX[n]-PX[j])>170 else PX[j]+(PX[n]-PX[j])*(i-j);z=1-.05*min(1,u/(R1-R0));w,h=cw*z,ch*z;x0=float(np.clip(x-w/2,0,1920-w));y0=cy0+(ch-h)/2
 M=np.float32([[W/w,0,-x0*W/w],[0,TH/h,-y0*TH/h]]);g=cv2.warpAffine(fr,M,(W,TH),flags=cv2.INTER_CUBIC);g=cv2.GaussianBlur(g,(0,0),28) if any(p<=u+R0<q for p,q in c.get('blur',[])) else g;return cv2.LUT(g,LUT)
LUT=(np.clip((np.arange(256)/255-.5)*1.12*255+124,0,255) if c['src']!='kiat' else np.clip(((np.arange(256)/255)**.74-.5)*1.2*255+132,0,255)).astype(np.uint8)
fx=float(np.interp((c['face']-R0)*3,range(len(PX)),PX));yb=SRC[c['src']][1][1];wb=int(yb*c.get('bw',.72)/2)*2
if c.get('nama'):subprocess.run(['ffmpeg','-v','error','-y','-ss',str(c['face']),'-i',SF,'-frames:v','1','-vf',f'crop={wb}:{yb//2*2}:{int(np.clip(fx-wb/2,0,1920-wb))}:0,scale=1080:-2:flags=lanczos,hue=s=0,pad=1080:max(ih\\,1500)',f'{K}face.png'],check=True) # sumber dengan banner bawah: ambil bagian atas saja
else:subprocess.run(['ffmpeg','-v','error','-y','-ss',str(c['face']),'-i',SF,'-frames:v','1','-vf',('delogo=x=610:y=662:w=710:h=112,' if c['src']=='cinta' else '')+f'crop=608:{"808:%d:136"%np.clip(fx-304,0,1312) if c["src"]=="kiat" else "1080:%d:0"%np.clip(fx-304,0,1312)},scale=1080:-2:flags=lanczos,hue=s=0',f'{K}face.png'],check=True)
v=lambda s:re.sub(r'@(\w+)@',lambda m:str(B[m[1]]),s)
logo='<span style="background:#fff;border-radius:50px;padding:10px 34px;display:inline-block"><img src=sflogo.png style="height:72px;display:block"></span>' if B['brand']=='sf' else '<span style="background:#0d2b20cc;color:#fff;font-size:38px;font-weight:700;border-radius:40px;padding:10px 28px 12px">siapnikah.id</span>'
ctaimg='<img src=pria-11.png style="position:absolute;left:150px;top:40px;height:1250px"><img src=hijab-12.png style="position:absolute;left:560px;top:90px;height:900px">' if B['brand']=='sn' else '<div style="position:absolute;left:300px;top:0;width:530px;height:760px;overflow:hidden"><img src=m_maaf.png style="position:absolute;left:0;top:-60px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 80%,transparent)"></div>'
html=v('''<meta charset=utf8><style>@font-face{font-family:PJ;src:url(PlusJakartaSans.ttf);font-weight:200 800}@font-face{font-family:FR;src:url(FR.ttf);font-style:italic}@font-face{font-family:MO;src:url(Mont.ttf);font-weight:100 900}
*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;position:relative;overflow:hidden;font-family:@font@;font-weight:800;color:@c1@;letter-spacing:-.02em}.l{position:absolute;display:none;text-align:center}.fr{font-family:@ital@;color:@c2@;'''+('font-style:italic;font-weight:400' if B['brand']=='sn' else 'font-weight:900')+'''}.pill{background:@c1@;color:@light@;border-radius:26px;padding:6px 28px 12px;display:inline-block}</style>
<div class=l id=bg style="inset:0;overflow:hidden;background:@bg@">IMG
<div style="position:absolute;left:380px;top:940px;width:630px;background:@card@;border:5px solid @c1@;border-radius:46px;padding:14px 12px 24px;box-shadow:0 14px 30px #0002"><div style="font-size:58px;line-height:1.05">A0</div><div class=fr id=a1 style="font-size:132px;line-height:1.02;white-space:nowrap"><span>A1</span></div></div>
<div style="position:absolute;left:540px;top:1206px;width:480px;text-align:center"><div style="font-size:50px;line-height:1.1">B0</div><div class=pill id=b1 style="font-size:64px;margin-top:6px;line-height:1.15;white-space:nowrap">B1</div></div></div>
<div class=l id=pt style="left:548px;top:1396px;width:462px"><div style="background:@card@;border-radius:30px;padding:24px 26px 28px;box-shadow:0 10px 26px #0002;text-align:left;border-left:12px solid @c2@"><div id=pn style="font-size:26px;letter-spacing:.04em;color:@c2@"></div><div id=px style="font-size:41px;line-height:1.18;font-weight:700;margin-top:6px"></div></div></div>
<div class=l id=logo style="left:0;right:0;top:64px">'''+logo+'''</div>
<div class=l id=np style="left:44px;top:'''+c.get("nt","606px")+''';text-align:left"><div style="background:@c1@;color:#fff;font-size:'''+c.get('nf','46px;line-height:1')+''';padding:14px 26px 18px;border-radius:18px 18px 18px 0;display:inline-block">'''+NAMA+'''</div><br><div style="background:@light@;color:@c1@;font-size:25px;font-weight:700;letter-spacing:0;padding:7px 20px 9px;border-radius:0 0 14px 14px;display:inline-block">Sumber: '''+CH+''' · '''+LIS+'''</div></div>
<div class=l id=bump style="inset:0;background:@dark@"><img src='''+K+'''face.png style="position:absolute;left:0;top:0;width:1080px;min-height:1500px;object-fit:cover;object-position:center"><div style="position:absolute;inset:0;background:linear-gradient(@dark@44,@dark@22 30%,'''+('@dark@ 59%' if c.get('bw') else '@dark@ee 60%,@dark@ 72%')+''')"></div><div style="position:absolute;left:50px;right:50px;top:1090px;color:#fff"><div style="background:#E76F51;display:inline-block;border-radius:40px;padding:10px 30px 13px;font-size:34px;letter-spacing:.02em">@tag@</div><div style="font-size:92px;line-height:1.05;margin-top:30px">A0 <span class=fr style="color:@hl@;font-size:102px;white-space:nowrap">A1</span></div><div style="font-size:70px;line-height:1.15;margin-top:8px;text-wrap:balance">B0 B1</div><div style="font-size:38px;font-weight:600;margin-top:30px;letter-spacing:0;opacity:.88">bersama '''+NAMA.replace('<br>',' ')+'''</div></div></div>
<div class=l id=cta style="inset:0;background:'''+('linear-gradient(#F8F4E3,#D5EDDF)' if B['brand']=='sn' else '@bg@')+'''"><div style="position:absolute;left:0;top:560px;width:1080px;height:760px;overflow:hidden">'''+ctaimg+'''</div><div style="position:absolute;left:0;right:0;top:250px;line-height:1.1"><div style="font-size:66px">D0 <span class=fr style="font-size:82px;white-space:nowrap">D1</span></div><div style="font-size:64px">D2</div></div><div style="position:absolute;left:0;right:0;top:1290px;height:630px;background:@c1@;color:#fff;padding-top:64px"><div style="font-size:44px;font-weight:700">@ctaline@</div><div style="font-size:96px;line-height:1.25">@site@</div></div></div>
<div id=k style="position:absolute;display:none;left:0;top:0;width:1080px;text-align:center;white-space:nowrap;font-size:62px;color:#FFE24A;-webkit-text-stroke:12px #101;paint-order:stroke fill;padding-top:10px"></div>''').replace('IMG',c['img'])
for k in 'abd':
 for j,x in enumerate(c[k]):html=re.sub(rf'(?<=[> ]){k.upper()}{j}(?=[< ])',lambda m:x,html)
open(f'{K}.html','w').write(html)
def png(b):im=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_UNCHANGED);return im if im.shape[2]==4 else cv2.cvtColor(im,cv2.COLOR_BGR2BGRA)
trim=lambda im:(lambda y,x:(x.min(),y.min(),im[y.min():y.max()+1,x.min():x.max()+1].astype(np.float32)))(*np.where(im[:,:,3]>0))
def over(f,L,al=1.,s=1.):
 x,y,im=L;im=im if s==1 else cv2.resize(im,None,fx=s,fy=s)
 if s!=1:x+=(L[2].shape[1]-im.shape[1])//2;y+=(L[2].shape[0]-im.shape[0])//2
 h,w=im.shape[:2];a=im[:,:,3:]*(al/255);r=f[y:y+h,x:x+w];f[y:y+h,x:x+w]=(r*(1-a)+im[:,:,:3]*a).astype(np.uint8)
with sync_playwright() as p:
 b=p.chromium.launch(args=['--allow-file-access-from-files']);pg=b.new_page(viewport=dict(width=W,height=H));pg.goto(f'file://{HERE}/{K}.html');pg.evaluate('document.fonts.ready')
 show=lambda i:(pg.evaluate("i=>document.querySelectorAll('.l').forEach(e=>e.style.display=e.id==i?'block':'none')",i),pg.wait_for_timeout(150))
 show('bg');pg.evaluate("()=>{for(const [q,m] of [['#a1',590],['#b1',470]]){const e=document.querySelector(q),n=e.firstElementChild||e;let s=parseFloat(getComputedStyle(e).fontSize);while(n.getBoundingClientRect().width>m&&s>30){s-=2;e.style.fontSize=s+'px'}}}")
 bg=png(pg.screenshot())[:,:,:3].copy();L={}
 for i in('logo','np'):show(i);L[i]=trim(png(pg.screenshot(omit_background=True)))
 PT=[];show('pt')
 for i,(a,t) in enumerate(c['pts']):
  pg.evaluate("([n,t])=>{pn.textContent=n;px.textContent=t}",[f'{i+1} / {len(c["pts"])}',t]);q=bg.copy();over(q,trim(png(pg.screenshot(omit_background=True))));PT.append((tc+a,q))
 CD={}
 for i in('bump','cta'):show(i);CD[i]=png(pg.screenshot())[:,:,:3].copy()
 show('');pg.evaluate("k.style.display='block'");CP=[]
 for a,b_,t in CAP:pg.evaluate("t=>{k.textContent=t;let s=62;k.style.fontSize='62px';k.style.width='max-content';while(k.offsetWidth>1000&&s>38){s-=2;k.style.fontSize=s+'px'}k.style.width='1080px'}",t);x,y,im=trim(png(pg.screenshot(omit_background=True,clip=dict(x=0,y=0,width=W,height=110))));CP.append((a,b_,(x,y+782,im)))
clip=lambda v:min(1,max(0,v));back=lambda v:1+2.4*(clip(v)-1)**3+1.4*(clip(v)-1)**2
def card(n,u,d):z=1+.04*clip(u/d);return cv2.warpAffine(CD[n],np.float32([[z,0,W*(1-z)/2],[0,z,H*(1-z)/2]]),(W,H),flags=cv2.INTER_LINEAR)
bar=tuple(int(B['c2'][i:i+2],16) for i in(5,3,1))
def frame(t,fr):
 i=max(j for j,q in enumerate(PT) if j==0 or t>=q[0]);f=PT[i][1].copy();u=(t-PT[i][0])/.3
 if i and u<1:f[TH:]=cv2.addWeighted(PT[i][1][TH:],clip(u),PT[i-1][1][TH:],1-clip(u),0)
 f[:TH]=cv2.cvtColor(crop(fr,t-tc),cv2.COLOR_GRAY2BGR);cv2.rectangle(f,(0,TH-4),(W,TH+8),(225,225,225),-1);cv2.rectangle(f,(0,TH-4),(int(W*clip((t-tc)/(to-tc))),TH+8),bar,-1)
 over(f,L['logo']);over(f,L['np'])
 for a,b,q in CP:
  if a<=t<b:over(f,q,clip((t-a)/.08+.4),.92+.08*back((t-a)/.2));break
 return f
class Src:
 def __init__(s,a):s.p=subprocess.Popen(['ffmpeg','-v','quiet','-ss',str(a),'-i',SF,'-vf','fps=30','-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE,bufsize=1<<23);s.l=None
 def rd(s):
  b=s.p.stdout.read(1920*1080)
  if len(b)==1920*1080:s.l=np.frombuffer(b,np.uint8).reshape(1080,1920)
  return s.l
if only:
 R=[]
 for t in only:
  if t<0:t=END+t
  if t<tv or t>=to:R.append(card('bump' if t<tv else 'cta',.5,3))
  else:S=Src(R0+t-tc);R.append(frame(t,S.rd()));S.p.kill()
 cv2.imwrite(f'{K}_s.jpg',cv2.hconcat([cv2.resize(x,(270,480),interpolation=cv2.INTER_AREA) for x in R]));print(K,round(END,1),len(CAP),max(len(x[2]) for x in CAP));sys.exit()
A=np.zeros(int(END*SR)+SR);rng=np.random.default_rng(2)
def wh(d=.6):n=int(d*SR);u=np.linspace(0,1,n);return sosfilt(butter(2,[350,2800],'bandpass',fs=SR,output='sos'),rng.normal(size=n))*np.sin(np.pi*u)**2*.12
x=norm(rd('-ss',str(R0),'-t',str(R1-R0),'-i',SF,'-af','highpass=f=90,afftdn=nf=-28,acompressor=threshold=-22dB:ratio=3'),-18.5);n=int(.03*SR);x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n)
for a,q in[(.08,VO[0]),(tc,x),(to+.08,VO[1]),(tc-.35,wh()),(to-.3,wh()),(to+.1,rd('-i','ding.wav')*.14)]:i=int(a*SR);q=q[:len(A)-i];A[i:i+len(q)]+=q
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atrim=0:{END},loudnorm=I=-15:TP=-1.5:LRA=8','-ar','48000','-ac','2',f'{K}mix.wav'],input=A.astype(np.float32).tobytes(),check=True)
N=int(END*FPS);O=f'out/{c["slug"]}';e=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','30','-i','-','-i',f'{K}mix.wav','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','23','-maxrate','1000k','-bufsize','2500k','-preset','faster','-threads','1','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-shortest','-movflags','+faststart',f'out/_{K}.mp4'],stdin=subprocess.PIPE)
S=None
for n in range(N):
 t=n/FPS
 if t<tv:f=card('bump',t,tv)
 elif t<to:
  if S is None:S=Src(R0+tv-tc)
  f=frame(t,S.rd())
 else:f=card('cta',t-to,END-to)
 for q in(tv,to):
  if 0<=t-q<.13:f=cv2.add(f,np.full_like(f,int(130*(1-(t-q)/.13))))
 e.stdin.write(f.tobytes())
 if n==0:cv2.imwrite(O+'-cover.jpg',f,[1,92])
e.stdin.close();assert e.wait()==0;os.rename(f'out/_{K}.mp4',O+'.mp4');print('selesai',K,round(END,1),flush=True)
