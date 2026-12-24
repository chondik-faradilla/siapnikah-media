import json
L=json.load(open('narr.json'))
# shot name, line indices, min duration
plan=[('intro',[0]),('warung',[1]),('kamar',[2]),('bench',[3]),('dapur',[4,5]),('fitri',[6,7]),('gambar',[8,9]),
('cvy',[10]),('kelas',[11,12]),('total',[13]),('ibu',[14,15]),('cv',[16]),('notify',[17]),('taaruf',[18,19,20]),('harapan',[21]),('endcard',[22])]
MIN={'notify':4.0,'total':4.4,'intro':5.8,'endcard':6.8,'gambar':6.9}
t=0; shots=[]
for name,ix in plan:
  s0=t; c=s0+(.3 if name!='total' else .3)
  for k,i in enumerate(ix):
    L[i]['t']=round(c,2); c+=L[i]['dur']+.4
  e=max(c,s0+MIN.get(name,0)); e=round(e,1) if round(e,1)>=c-.05 else round(e+.05,1)
  shots.append([round(s0,1),round(e,1),name]); t=round(e,1)
json.dump(L,open('narr.json','w'),indent=1,ensure_ascii=False)
print(shots, t)
lines=[{'t':v['t'],'who':v['who'],'text':v['text'],'d':v['dur'],**({'nosub':True} if v.get('nosub') else {})} for v in L]
json.dump({'shots':shots,'lines':lines,'dur':t},open('layout.json','w'),indent=1,ensure_ascii=False)
for i,v in enumerate(L): 
  sh=[s for s in shots if s[0]<=v['t']<s[1]][0]; print(i,v['who'],v['t'],round(v['t']+v['dur'],2),sh, 'OVER' if v['t']+v['dur']>sh[1]-.1 else '')
