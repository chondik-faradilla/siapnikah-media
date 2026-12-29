import cv2,subprocess,numpy as np,json,sys
from cfg3 import C,SRC
D=cv2.FaceDetectorYN.create('yunet.onnx','',(960,540),.6)
for k in sys.argv[1:] or C:
 f,(y0,y1),ch,_=SRC[C[k]['src']];a,b=C[k]['r'];W,H=960,540
 p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',f,'-vf',f'fps=3,scale={W}:{H}','-pix_fmt','bgr24','-f','rawvideo','-'],stdout=subprocess.PIPE);R=[];prev=None;last=None
 while 1:
  q=p.stdout.read(W*H*3)
  if len(q)<W*H*3:break
  g=np.frombuffer(q,np.uint8).reshape(H,W,3);cut=last is not None and np.mean(cv2.absdiff(g,last))>14;last=g
  z=D.detect(g)[1];F=[tuple(map(float,x[:4])) for x in z if x[2]>50] if z is not None else []
  if F:
   c=max(F,key=lambda z:z[2]-(.0 if prev is None or cut else abs(z[0]+z[2]/2-prev)*.8));v=(c[0]+c[2]/2)
   if prev is None or cut or abs(v-prev)<90:prev=v;R.append([v*2,(c[1]+c[3]/2)*2,c[2]*2,cut]);continue
  R.append([None,None,None,cut])
 n=sum(r[0] is not None for r in R);X=[r for r in R if r[0]];print(k,len(R),n,'x',int(min(x[0] for x in X)),int(np.median([x[0] for x in X])),int(max(x[0] for x in X)),'y',int(np.median([x[1] for x in X])),'w',int(np.median([x[2] for x in X])),'potongan',[i/3 for i,r in enumerate(R) if r[3]][:12]);json.dump([[None if z is None else (bool(z) if i==3 else float(z)) for i,z in enumerate(r)] for r in R],open(f'f_{k}.json','w'))
