"""Inspect each corresponding RGB frame and the seek back to launch."""
from pathlib import Path
import hashlib,json
import numpy as np
from PIL import Image
root=Path('../review/mounts947')
a,b=json.loads((root/'mounts947.json').read_text())
assert len(a)==len(b)==36
def frame(tag,i,entry):
    f=root/f'{tag}-{i}.png'
    assert hashlib.sha256(f.read_bytes()).hexdigest()==entry['imageHash']
    rgb=np.asarray(Image.open(f).convert('RGB'),dtype=np.int16)
    assert rgb.shape==(540,960,3)
    return rgb
for start in range(0,len(a),6):
    changed=[]
    for i in range(start,start+6):
        x,y=a[i],b[i]
        assert all(x[k]==y[k] for k in x if k!='imageHash')
        delta=abs(frame('prior',i,x)-frame('now',i,y))
        changed.append((int(delta.any(axis=2).sum()),int(delta.max())))
    print(a[start]['name'],'compact' if a[start]['compact'] else 'full',
          'changed pixels',sum(x for x,_ in changed),'max channel change',max(y for _,y in changed),
          'launch repeat matches',*[rows[start+1]['imageHash']==rows[start+5]['imageHash'] for rows in (a,b)])
