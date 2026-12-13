"""Measure uncompressed browser PNG pairs. Run after both pace captures."""
from pathlib import Path
import json,sys
import numpy as np
from PIL import Image

left,right=sys.argv[1:3]
review=Path('../review')
def read(label,frame):
    with Image.open(review/('pace-'+label)/(frame+'.png')) as image:
        assert image.size==(680,384)
        return np.array(image.convert('RGB'),dtype=np.int16)
meta=[]
for f in [f'{i:04d}' for i in range(120)]+['run','flight','side','turn','bridle','test','night','bank','water']:
    diff=np.abs(read(left,f)-read(right,f))
    changed=(diff>0).any(axis=2)
    y,x=np.nonzero(changed)
    bounds=list(map(int,(min(x),min(y),max(x),max(y)))) if x.size else None
    meta.append(dict(frame=f,changed=int(x.size),bounds=bounds,maximum=int(diff.max()),mean=float(diff.mean()),over8=int((diff.max(axis=2)>8).sum())))
for group,rows in [('Turn',meta[:60]),('Side',meta[60:120]),('Other cameras',meta[120:])]:
    changed=sum(r['changed'] for r in rows)
    print(group,len(rows),'frames.',sum(not r['changed'] for r in rows),'identical.',changed,'changed pixels.',round(100*changed/(len(rows)*680*384),6),'percent.',sum(r['over8'] for r in rows),'over 8 levels. Largest frame difference',max(rows,key=lambda r:r['changed']))
    assert all(r['changed']<=680*384*.005 for r in rows), 'Inspect large image difference'
(review/'flow-pixels.json').write_text(json.dumps(meta,indent=2))
