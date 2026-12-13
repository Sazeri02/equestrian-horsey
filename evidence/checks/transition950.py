"""Check that display interpolation changes no complete simulation samples."""
import json
import numpy as np
from pathlib import Path

old,new=[json.loads(Path('../review/receive-blend'+i+'.json').read_text()) for i in ['950','trial']]
assert len(old)==len(new)==100
for x,y in zip(old,new):
    for k in ('id','start','end','low'):
        assert x[k]==y[k]
    assert len(x['rows'])==len(y['rows'])==60
    for a,b in zip(x['rows'],y['rows']):
        assert (a['j'],a['alpha'])==(b['j'],b['alpha'])
        if a['j']!=0 or a['alpha']==1:
            assert a==b
print('100 efforts. All whole ticks and samples outside the launch step match.')
for field in (False,True):
    ix=[i for i,r in enumerate(old) if (r['id'] in ('xc','return'))==field]
    assert len(ix)==(70 if field else 30)
    print('Field' if field else 'Stadium',len(ix))
    for k in ('arm','elbow','bit'):
        for label,runs in [('0.9.50',old),('trial',new)]:
            v=np.array([[p[k] for p in runs[i]['rows']] for i in ix]).reshape(len(ix),12,5,3)
            gap=np.linalg.norm(v[:,5,0]-v[:,4,4],axis=-1)*1000
            step=np.linalg.norm(np.diff(v[:,5],axis=1),axis=-1)*1000
            print(k,label,'max boundary gap mm',round(gap.max(),4),'max quarter-step mm',round(step.max(),4))
            if label=='trial':
                assert gap.max()<.03 and step.max()<5
