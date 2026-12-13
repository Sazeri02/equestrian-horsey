"""Read uncompressed browser captures before encoding or JPEG export."""
from pathlib import Path
import json
import numpy as np
from PIL import Image
root=Path('../review/lantern943')
angles=Path('../lantern943/angles')
out=Path('evidence/checks')
stats={}
for side in ('prior','now'):
 data=json.loads((root/side/'data.json').read_text())
 rows=data['samples']
 assert len(rows)==120
 for i,r in enumerate(rows):
  frame=np.asarray(Image.open(root/side/f'{i:03d}.png').convert('RGB'))
  y=frame@[.2126,.7152,.0722]
  x,z=r['centre']
  patch=y[z-24:z+25,x-24:x+25]
  assert patch.shape==(49,49)
  r['luma']=round(float(patch.mean()),1)
  r['peak']=round(float(patch.max()),1)
  r['deviation']=round(float(patch.std()),1)
  assert r['tick']==2774+i
 stats[side]={k:[min(r[k] for r in rows),max(r[k] for r in rows)] for k in ['luma','peak','deviation','calls','triangles']}
 (out/f'lantern-{side}.json').write_text(json.dumps(data,indent=2)+'\n')
for a,b in [('rail','clean'),('housing','core')]:
 images=[np.asarray(Image.open(angles/(f+'.jpg')).convert('RGB'),dtype=float) for f in (a,b)]
 delta=np.abs(images[0]-images[1])
 light,base=(delta[:142],delta[300:]) if a=='rail' else (delta[200:360],delta[420:])
 stats[a]={'light_band_deviation':round(float(light.mean()),3),'lower_deviation':round(float(base.mean()),3)}
 assert light.max()>2 and base.mean()<.15
assert stats['now']['luma'][0]>stats['prior']['luma'][1]+20
assert stats['now']['deviation'][0]>stats['prior']['deviation'][1]
summary=json.dumps(stats,indent=2)+'\n'
(root.parent/'lantern943-summary.json').write_text(summary)
print(stats)
