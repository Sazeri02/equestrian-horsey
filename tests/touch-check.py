"""Pair tests/touch.mjs runs made against 0.9.51 and the current build."""
from pathlib import Path
import json
import numpy as np

old,new=[json.loads(Path('../review/'+v+'952-raw.json').read_text()) for v in ('prior','touch')]
assert len(old)==len(new)==204
for x,y in zip(old,new):
    for k in ('id','start','low','prepared','grade','state','air','next'):
        assert x[k]==y[k],k
    assert x['samples'][-1]==y['samples'][-1]
    for a,b in zip(x['samples'],y['samples']):
        assert a['feet']==b['feet'] and a['mask']==b['mask']
    # Support flags are discrete and can advance while the pose still matches.
    for k in ('feet','arms','hip','head'):
        assert y['samples'][-1][k]==y['next'][k]
print('204 landings, matching states, whole poses, support masks and 1,224 sets of four hoof matrices.')
report={}
for group,ids,n in [('Stadium',['school','c','contact'],30),('Field',['xc','return'],70),('Balanced',['balanced'],1),('Deep',['deep'],1)]:
    stats={}
    for label,runs in [('prior',old),('now',new)]:
        tests=[r for r in runs if r['id'] in ids]
        assert sum(t['low'] for t in tests)==n and len(tests)==2*n
        if group=='Deep':assert all(t['prepared']==0 for t in tests)
        q=np.array([[[side+[a['hip'],a['head']] for side in a['arms']] for a in [r['air'],*r['samples']]]for r in tests])
        delta=np.linalg.norm(np.diff(q,axis=1),axis=-1)*1000
        gap=delta[:,0].max(axis=(0,1))
        near=delta[:,-1].max(axis=(0,1))
        step=np.linalg.norm(np.diff(q[:,[1,2,3,4,6]],axis=1),axis=-1).max(axis=(0,1,2))*1000
        stats[label]={'gap':gap.tolist(),'step':step.tolist(),'end':near.tolist()}
        print(group,label,'glove, elbow, shoulder, bit, hip, head. Gap mm',gap.round(5),'quarter step mm',step.round(5),'end',near.round(5))
        if label=='now':
            assert gap.max()<.03 and step.max()<6 and near.max()<.01
            assert np.isfinite(q).all()
    report[group]=dict(landings=2*n,**stats)
Path('../review/touch952.json').write_text(json.dumps(report,indent=2,allow_nan=False)+'\n')
