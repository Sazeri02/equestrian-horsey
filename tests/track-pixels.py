"""Compare the uncompressed frames written by node tests/track-film.mjs."""
from pathlib import Path
import hashlib,json
import numpy as np
from PIL import Image

root=Path('../review/track947')
data=[json.loads((root/d/'data.json').read_text())['samples'] for d in ['prior','now']]
assert len(data[0])==len(data[1])==120
report={}
for i,(before,after) in enumerate(zip(*data)):
    for key in ['id','cam','tick','hash','mask','calls','triangles','marks']:
        assert before[key]==after[key],(i,key)
    pair=[]
    for name,row in zip(['prior','now'],[before,after]):
        f=root/name/f'{i:03}.png'
        assert hashlib.sha256(f.read_bytes()).hexdigest()==row['sha256']
        pair.append(np.asarray(Image.open(f).convert('RGB'),dtype=np.int16))
    diff=abs(pair[0]-pair[1])
    assert diff.shape==(384,680,3)
    changed=int(np.count_nonzero(diff.any(axis=2)))
    g=report.setdefault(after['id'],dict(frames=0,identical=0,changed=0,largest=0,peak=0,absolute=0))
    g['frames']+=1
    g['identical']+=int(changed==0)
    g['changed']+=changed
    g['largest']=max(g['largest'],changed)
    g['peak']=max(g['peak'],int(diff.max()))
    g['absolute']+=int(diff.sum())
for name,g in report.items():
    assert g['frames']==40
    g['mean_absolute_channel_difference']=g['absolute']/(g['frames']*384*680*3)
    print(name,g)
(root/'pixels947.json').write_text(json.dumps(report,indent=2)+'\n')
