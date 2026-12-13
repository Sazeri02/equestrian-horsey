"""Check unmodified game screenshots of the same paused replay tick."""
from pathlib import Path
from PIL import Image, ImageChops
import json

def frame(name):
    with Image.open(Path('../lantern943/ride') / (name + '.png')) as im:
        assert im.size == (960, 540)
        return im.convert('RGB')

a, b, c = map(frame, ('portrait', 'hud', 'reverse'))
def difference(first, second):
    red, green, blue = ImageChops.difference(first, second).split()
    return ImageChops.lighter(ImageChops.lighter(red, green), blue).histogram()

on, off = difference(a, b), difference(a, c)
measure = {'on_changed': sum(on[1:]), 'off_changed': sum(off[1:]),
           'off_mean': sum(i*n for i, n in enumerate(off))/sum(off)}
print(json.dumps(measure))
assert measure['on_changed'] > 20000, 'Expected a visible HUD'
assert measure['off_changed'] == 0, 'Replay frame changed after toggling HUD twice'
