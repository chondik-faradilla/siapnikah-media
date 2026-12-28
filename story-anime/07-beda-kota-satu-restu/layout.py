import json
L=json.load(open('narr.json'))
plan=[('intro',[0]),('padang',[1,2]),('rizal',[3]),('solo',[4]),('dewi',[5]),('cvmeet',[6,7]),('pendamping',[8,9]),
('tanda',[10]),('total',[11]),('amak',[12,13]),('ibud',[14]),('notify',[15]),('taaruf',[16]),('dialog',[17,18]),('peta',[19]),('endcard',[20])]
MIN={'notify':4.0,'total':4.8,'intro':6.4,'endcard':6.8,'ibud':4.0,'rizal':5.0,'dewi':4.4,'tanda':5.0,'peta':4.8,'taaruf':6.0}
t=0; shots=[]
for name,ix in plan:
  s0=t; c=s0+.3
  for i in ix:
    L[i]['t']=round(c,2); c+=L[i]['dur']+.4
  e=max(c,s0+MIN.get(name,0)); e=round(e+.05,1)
  shots.append([round(s0,1),e,name]); t=e
json.dump(L,open('narr.json','w'),indent=1,ensure_ascii=False)
print(json.dumps(shots), t)
lines=[{'t':v['t'],'who':v['who'],'text':v['text'],'d':v['dur'],**({'nosub':True} if v.get('nosub') else {})} for v in L]
json.dump({'shots':shots,'lines':lines,'dur':t},open('layout.json','w'),indent=1,ensure_ascii=False)
for i,v in enumerate(L):
  sh=[s for s in shots if s[0]<=v['t']<s[1]][0]; print(i,v['who'],v['t'],round(v['t']+v['dur'],2),sh[2],sh[1], 'OVER' if v['t']+v['dur']>sh[1]-.1 else '')
