"""Compare paired, fixed-camera gallery-light.mjs runs. Requires Pillow."""
from pathlib import Path
import sys, json, statistics
from PIL import Image, ImageChops
root = Path(sys.argv[1])
def records(file):
    return {s['i']:s for s in map(json.loads,(root/file).read_text().splitlines())}
before,after=records('old.log'),records('new.log')
rows=[]
for i,city in enumerate('Athens Aachen Calgary Dublin Rome Paris Monaco Doha Geneva London'.split()):
    def view(path):
        return Image.open(root/path/f'{i}.jpg').convert('L')
    a,b=view('prior'),view('current')
    assert a.size==b.size==(1104,624)
    for key in ['triangles','calls']:
        assert before[i][key]==after[i][key]
    hist=ImageChops.difference(a,b).histogram()
    changed=round(100*sum(hist[8:])/sum(hist),2)
    assert changed>0
    rows.append(dict(city=city,changedPercent=changed,**after[i]['shade'],
                     drawCalls=after[i]['calls'],renderedTriangles=after[i]['triangles']))
print(json.dumps(dict(profile='Performance WebGL 2',resolution=a.size,absoluteLumaThreshold=8,
                      drawCallsAndTrianglesMatch=True,venues=rows),indent=2))
