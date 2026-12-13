"""Compare per-edge reports from matching replay samples."""
import sys,json
from pathlib import Path
def stats(r):
 samples=r['samples']
 a=next(s for s in samples if s['id']=='balanced' and s['tick']==833)
 def counts(ss,k):
  return dict(zip(r['names'],map(sum,zip(*(s[k] for s in ss)))))
 def measure(ss):
  hi,lo=(counts(ss,key)for key in ['stretch','compress'])
  return dict(samples=len(ss),stretched=hi,compressed=lo,outside=sum(hi.values())+sum(lo.values()),
              peakRatio=max(s['peak']for s in ss),underTenPercent=sum(s['tiny']for s in ss))
 return dict(edges=sum(r['totals']),apex=measure([a]),overall=measure(samples))
prior,current=(json.loads(Path(f).read_text()) for f in sys.argv[1:])
summary={}
assert len(prior)==len(current)==3
for a,b in zip(prior,current):
 assert all(a[k]==b[k] for k in ['names','mode','totals'])
 assert [(s['id'],s['tick'])for s in a['samples']]==[(s['id'],s['tick'])for s in b['samples']]
 x,y=stats(a),stats(b)
 summary[a['mode']]=dict(prior=x,current=y)
 for key in ['apex','overall']:
  assert y[key]['outside']<x[key]['outside']
  assert y[key]['stretched']['neck']<x[key]['stretched']['neck']
  assert y[key]['peakRatio']<x[key]['peakRatio']
print(json.dumps(summary,indent=2))
