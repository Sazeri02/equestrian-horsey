from pathlib import Path
from PIL import Image,ImageChops
folder=Path('../release944/replay')
def pixels(a,b):
    def load(k):
        with Image.open(folder/(k+'.png')) as im:
            assert im.size==(1100,688)
            return im.convert('RGB')
    r,g,b=ImageChops.difference(load(a),load(b)).split()
    return sum(ImageChops.lighter(ImageChops.lighter(r,g),b).histogram()[1:])
for name in ['release','flight','first','both']:
    changed=pixels(name+'-on',name+'-off')
    print(name,'HUD pixels changed',changed)
    assert changed>20000
for state in ['on','off']:
    changed=pixels('release-'+state,'repeat-'+state)
    print('Seek back to 656 with HUD',state,'changed pixels',changed)
    assert changed==0
