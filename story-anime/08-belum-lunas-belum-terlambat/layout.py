import json
L=json.load(open('narr.json'))
plan=[('intro',[0]),('tagihan',[1]),('bayu',[2]),('perpus',[3]),('rani',[4]),('anggaran',[5]),('rencana',[6]),
('cermin',[7]),('total',[8]),('cvjujur',[9,10]),('ibur',[11,12]),('notify',[13]),('taaruf',[14]),('dialog',[15,16]),('lunas',[17]),('endcard',[18])]
MIN={'notify':4.0,'total':5.0,'intro':6.4,'endcard':6.8,'bayu':4.6,'rani':4.6,'rencana':5.0,'lunas':5.4,'taaruf':5.0,'tagihan':5.2,'perpus':4.6,'anggaran':6.4,'cermin':6.0}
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
