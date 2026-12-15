"""Measure luminance changes caused by the outer hair layer alone."""
from pathlib import Path
import sys
from PIL import Image
import numpy as np

def read(path):
    return np.array(Image.open(path).convert('RGB'),dtype=float)

def measure(folder):
    total=np.zeros(4,dtype=int)
    for path in sorted(Path(folder).glob('*-1.png')):
        bare=path.with_name(path.name[:-5]+'0.png')
        delta=np.abs((read(path)-read(bare))@np.array([.2126,.7152,.0722]))
        row=np.array([(delta>2).sum(),(delta>10).sum(),(delta>20).sum(),1])
        print(path.name,*row[:3],round(delta.max(),2))
        total+=row
    print(folder,total)
    assert total[-1]==8
    return total

a,b=map(measure,sys.argv[1:])
assert 0<b[0]<a[0] and b[1]<a[1] and b[2]<=a[2]
