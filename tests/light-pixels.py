"""Compare browser PNGs before lossy movie encoding."""
from pathlib import Path
from PIL import Image
import numpy as np
import json,sys

review=Path('../review')
film=review/'light937'
def compare(a,b):
    with Image.open(a) as older, Image.open(b) as newer:
        assert older.size==newer.size==(680,384)
        rgb=np.abs(np.asarray(older.convert('RGB'),dtype='int16')-np.asarray(newer.convert('RGB'),dtype='int16'))
    peak=rgb.max(axis=2)
    return dict(name=a.stem,changed=int((peak>0).sum()),above8=int((peak>8).sum()),maximum=int(peak.max()),delta=int(rgb.sum()))

def summary(rows):
    n=680*384*len(rows)
    changed=sum(r['changed'] for r in rows)
    total=sum(r['delta'] for r in rows)
    largest=max(r['maximum'] for r in rows)
    above=sum(r['above8'] for r in rows)
    print(len(rows),'pairs',n,'pixels',changed,'changed',above,'above 8','maximum',largest,'mean abs RGB delta',total/(n*3))
    assert changed/n<0.001 and above/n<1e-5,'Check projected shadows'
    return rows

result={}
result['landing']=summary([compare(film/'prior'/f'{i:03}.png',film/'now'/f'{i:03}.png') for i in range(120)])
result['rail']=summary([compare(film/'prior'/f'rail{i}.png',film/'now'/f'rail{i}.png') for i in range(2)])
shots=sorted((review/'pace-937').glob('*.png'))
assert len(shots)==9
result['other']=summary([compare(review/'pace-936'/f.name,f) for f in shots])
Path(sys.argv[1] if len(sys.argv)>1 else review/'pixels937.json').write_text(json.dumps(result,indent=2)+'\n')
