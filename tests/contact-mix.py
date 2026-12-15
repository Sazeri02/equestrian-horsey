"""Compare paired six-second offline gait renders. Supply the old and new MIX directories."""
import json
from pathlib import Path
import sys
import wave
import numpy as np

def read(folder, name):
    with wave.open(str(folder / (name+'.wav'))) as audio:
        assert (audio.getnchannels(), audio.getframerate(), audio.getnframes(), audio.getsampwidth()) == (2,24000,144000,2)
        return np.frombuffer(audio.readframes(144000), '<i2').reshape(-1,2)/32768

def balance(x):
    spectrum = np.abs(np.fft.rfft(x.mean(axis=1)))**2
    hz = np.fft.rfftfreq(len(x), 1/24000)
    return 10*np.log10(spectrum[(hz>=1300)&(hz<4200)].sum()/spectrum.sum())

old, new = map(Path, sys.argv[1:])
for name in ['walk', 'trot', 'canter', 'gallop']:
    events = [json.loads((folder / (name+'.json')).read_text()) for folder in (old,new)]
    assert events[0] == events[1]
    a, b = read(old, name), read(new, name)
    level = 10*np.log10(np.mean(b*b)/np.mean(a*a))
    detail = balance(b)-balance(a)
    print(name, len(events[0]['contacts']), round(level, 2), round(detail, 2))
    assert np.max(np.abs(b)) < .15 and abs(level) < .75
    assert 2 < detail < 7 and balance(b) < -18
