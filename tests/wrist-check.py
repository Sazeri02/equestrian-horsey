"""Run tests/arc.mjs with VERSION=arc949 and arc950 on their respective Vite servers."""
from pathlib import Path
import json
import numpy as np

root = Path('../review')
prior, current = [json.loads((root/f'receive-arc{v}.json').read_text()) for v in (949,950)]
assert len(prior)==len(current)==200
n = 0
for a,b in zip(prior,current):
    for key in ('id','low','start','end'):
        assert a[key]==b[key]
    assert len(a['rows'])==len(b['rows'])==b['end']-b['start']+65
    for x,y in zip(a['rows'],b['rows']):
        for key in ('t','hash','mask','hip','head'):
            assert x[key]==y[key]
        if not -5<=x['t']-b['start']<=6:
            assert x['arms']==y['arms']
        for old,new in zip(x['arms'],y['arms']):
            assert old['bit']==new['bit']
        n+=1
print(n,'paired poses, matched simulation and hoof hashes, hip, head, mask and both bit anchors')

def stats(runs):
    flat=[arm for r in runs for row in r['rows'] for arm in row['arms']]
    result={key:max(a[key] for a in flat) for key in ('error','length','angle')}
    result["max_drop_mm"]=max(a["sag"] for a in flat)*1000
    for key in ('sag','leather','socket','grip','elbow'):
        for phase in ('takeoff','window','landing'):
            vals=[]
            for r in runs:
                rows=r['rows']
                if phase=='takeoff':
                    rows=rows[:22]
                if phase=='landing':
                    i=len(rows)-55
                    assert rows[i]['t']==r['end']
                    rows=rows[i-21:i+37]
                pts=np.array([[a[key] for a in row['arms']] for row in rows])
                if key in ('sag','leather'):
                    vals.append(abs(np.diff(pts,axis=0)).max()*1000)
                else:
                    vals.append(abs(np.diff(pts,axis=0,n=2)).max(axis=(0,1))*120)
            result[phase+'_'+key]=np.max(vals,axis=0).tolist()
    return result

report={'poses':n,'groups':{}}
for low in (False,True):
    for field in (False,True):
        group=('compact' if low else 'full')+('_field' if field else '_stadium')
        groups=[[r for r in runs if r['low']==low and (r['id'] in ('xc','return'))==field] for runs in (prior,current)]
        assert len(groups[1])==(70 if field else 30)
        old,new=map(stats,groups)
        report['groups'][group]={'prior':old,'current':new}
        print(group)
        for k in new:
            print(k,np.round(old[k],9 if k in ('error','length') else 4),'->',np.round(new[k],9 if k in ('error','length') else 4))
        assert new['error']<1e-6 and new['length']<1e-6 and new['angle']<165
        for k in ('takeoff_grip','takeoff_elbow','takeoff_socket'):
            for axis in (0,1):
                assert new[k][axis]<old[k][axis],k
        assert new["takeoff_grip"][1]<.65*old["takeoff_grip"][1]
        assert new["takeoff_leather"]<18
        assert new["max_drop_mm"]<=old["max_drop_mm"]
        for key in new:
            if key.startswith("landing_"):
                assert new[key]==old[key],key
(root/'wrist950-summary.json').write_text(json.dumps(report,indent=2,allow_nan=False)+'\n')
