import json,subprocess
R=r'C:\Users\imjyx\Documents\Github\ridges-rebuild'
settles={'c8c384d':['e_qbusp8nb'],'be1b8dc':['e_qbusp8nb'],'a122cd4':['e_4qfznmma','e_xya95ztw'],'c556bb5':['e_qbusp8nb','e_4qfznmma'],
'1015b0b':['e_96m6fwuu'],'b0b6f8b':['e_qbusp8nb','e_c3ea5bxg'],'12dde75':[],'de50c41':[],'64848a2':['e_cjsfny5g'],
'af29190':['e_45krurwx'],'d3c88cd':['e_sgdzbkcz','e_bsteagu5'],'db1fa53':['e_pwgq6nt5'],'7ba0219':['e_pwgq6nt5'],
'caa6be4':['e_45krurwx'],'15edff4':['e_pwgq6nt5'],'326d9bb':[],'1042bea':['e_sgdzbkcz','e_bsteagu5'],'d435bb3':['e_xgacz9pq'],
'b7b7fdf':['e_b9c2wvr9'],'3244b79':['e_cjsfny5g']}
out=subprocess.run(['git','-C',R,'log','--all','--reverse','--format=%h%x1f%H%x1f%ai%x1f%s%x1f%b%x1e'],capture_output=True,text=True,encoding='utf-8').stdout
ops=[];meta=[]
for rec in out.split('\x1e'):
  rec=rec.strip()
  if not rec: continue
  h,H,ai,s,b=rec.split('\x1f')
  paras=[p.strip().replace('\n',' ') for p in b.split('\n\n') if p.strip() and not p.strip().startswith(('Co-Authored','Closes','# Conflicts'))]
  lead=paras[0] if paras else 'A merge, no further words.'
  body=f"{lead}\n\n## Commit\n- `{h}`, {ai[11:16]} on 2 Nov, ridges-rebuild\n- Its picture: the hero, dark, drawn from this commit's own code."
  if len(s)>60: print('LONG',h,len(s),s)
  ops.append({'op':'create','ref':'c'+h,'type':'commit','title':s[:60],'body':body,'status':'current','props':{'sha':H,'accounted':True}})
  ops.append({'op':'link','type':'part_of','from':'{c'+h+'}','to':'e_58nh62ez'})
  for t in settles[h]: ops.append({'op':'link','type':'settles','from':'{c'+h+'}','to':t})
  meta.append((h,H,ai,s))
json.dump({'run':'e_gk63r3tu','reason':'The ridges rebuild\'s commits on the map, each settling the task it moved (second pass, e_nn2mjtxw)','authority':{'of':'agent','basis':'Read from each commit\'s message and the tasks\' notes'},'source':{'uri':'git:ridges-rebuild c8c384d..3244b79','kind':'commit'},'ops':ops},open('commits-change.json','w'),ensure_ascii=False)
json.dump(meta,open('meta.json','w'))
print(len(ops))
