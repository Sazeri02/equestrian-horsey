"""Audit paired OfflineAudioContext output with the same event log."""
from pathlib import Path
import sys
import wave
import json
import numpy as np

def energy(p):
    with wave.open(str(p)) as w:
        assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(24000,2,2)
        x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768.
    assert abs(x).max()<.95
    f=np.fft.rfftfreq(len(x),1/24000)
    spectrum=np.sum(abs(np.fft.rfft(x,axis=0))**2,axis=1)
    def share(a,b):
        return spectrum[(f>=a)&(f<b)].sum()/spectrum.sum()
    return np.array([10*np.log10(np.mean(x*x)),100*share(70,160),10*np.log10(share(450,1750))])

before,after=map(Path,sys.argv[1:])
for gait in ['walk','trot','canter','gallop','grass','sand']:
    def events(folder):
        return json.loads((folder/(gait+'.json')).read_text())
    assert events(before)==events(after)
    a,b=[energy(folder/(gait+'.wav')) for folder in (before,after)]
    print(gait,a.round(2),b.round(2))
    assert abs(a[0]-b[0])<.7
    assert b[1]<a[1]
    assert b[2]>a[2]+1
