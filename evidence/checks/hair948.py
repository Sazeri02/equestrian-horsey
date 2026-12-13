from pathlib import Path as P
import json,statistics as st,shutil
dest=P('evidence/checks')
root=P('../review/hair948')
data=[]
for tag in ['prior','now']:
 f=root/tag/'data.json'
 shutil.copyfile(f,dest/('hair-'+tag+'.json'))
 data.append(json.loads(f.read_text())['samples'])
assert all(len(rows)==120 for rows in data)
out={}
for idx,name in enumerate(['Grandstand','Landing','Fence 10']):
 a,b=[r[idx*40:idx*40+40]for r in data]
 for x,y in zip(a,b):
  for k in ['tick','cam','mask','id','hash','triangles','calls']:assert x[k]==y[k]
 stats={}
 for tag,rows in [('before',a),('after',b)]:
  widths=[r['r90']for r in rows]
  stats[tag]={'median':round(st.median(widths),2),'max':max(widths),'min':min(widths)}
 print(name,stats)
 stats['pngChanges']=sum(x['sha256']!=y['sha256'] for x,y in zip(a,b))
 print(stats['pngChanges'],'different frames')
 out[name]=stats
assert out['Landing']['after']['max']<out['Landing']['before']['max']
rig=json.loads(P('../review/hair-948.json').read_text())
out['crossSection']=[]
for r in rig:
 mins=[min(u['widths'])for u in r['rows']]
 out['crossSection'].append(dict(id=r['id'],compact=r['low'],n=len(mins),minMM=round(1000*min(mins),3),maxStepMM=round(1000*r['tipStep'],3)))
print('Poses',sum(r['n'] for r in out['crossSection']),'min diameter',min(r['minMM'] for r in out['crossSection']),'max step',max(r['maxStepMM']for r in out['crossSection']))
(dest/'hair948.json').write_text(json.dumps(out,indent=2)+'\n')
