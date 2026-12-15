"""Count changes in matched captures from COAT=1 node tests/flight-ride.mjs."""
from pathlib import Path
from sys import argv
from PIL import Image
import numpy as np

def counts(root, horse, lens):
    def read(enabled):
        image = Image.open(Path(root) / f'{horse}-{lens}-{enabled}.png')
        return np.array(image.convert('RGB'), dtype=float)
    delta = (read(1) - read(0)) @ np.array([.21, .72, .07])
    assert delta.shape == (540, 960) and (delta != 0).any()
    return (int((delta < -20).sum()), int((delta > 20).sum()))

for horse in (0, 3):
    for lens in (6, 5, 0):
        old, new = (counts(root, horse, lens) for root in argv[1:])
        print(horse, lens, 'dark and light', old, 'to', new)
        if lens == 6:
            assert sum(new) < sum(old) / 3
