"""Compare both arms across the two stored deterministic landing runs."""
import json
from pathlib import Path
from math import dist
import numpy as np

root=Path('../review')
versions=[json.loads((root/f'receive-arm{v}.json').read_text()) for v in [943,944]]
assert all(len(v)==200 for v in versions)
for field in [False,True]:
    print('Field' if field else 'Stadium')
    for low in [False,True]:
        def pick(v):return [r for r in v if r['low']==low and (r['id'] in ('xc','return'))==field]
        prior,now=map(pick,versions)
        n=len(prior)
        assert len(now)==n==(70 if field else 30)
        for j in (0,1):
            print('Compact' if low else 'Full','left' if j==0 else 'right')
            for k in ['elbow','grip']:
                def measure(records):
                    x=np.asarray([[f['arms'][j][k] for f in r['rows'][44:103]] for r in records])
                    dv=np.abs(np.diff(x,axis=1,n=2)*120)
                    total=np.linalg.norm(dv,axis=2).max(axis=1)
                    return [np.median(total),total.max(),*dv.max(axis=(0,1))]
                old,new=map(measure,[prior,now])
                print(k,'median peak, max 3D, x, y, z (m/s)',*[list(map(float,np.round(v,3))) for v in (old,new)])
                assert new[1]<1.55 and new[2]<old[2]
            delta,angular,span=[],[],[]
            for p,q in zip(prior,now):
                for a,b in zip(p['rows'],q['rows']):
                    x,y=a['arms'][j],b['arms'][j]
                    assert x['bit']==y['bit']
                    delta.append(dist(x['grip'],y['grip'])*1000)
                    span.append(dist(x['elbow'],y['elbow'])*1000)
                    angular.append(abs(x['angle']-y['angle']))
            print('Largest change at glove and elbow in mm, elbow angle in degrees',*[round(max(v),3) for v in (delta,span,angular)])
