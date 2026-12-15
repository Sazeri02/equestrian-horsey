"""Compare the four stereo game renders from tests/mix.mjs --gaits."""
import json
from pathlib import Path
import sys
import wave
import numpy as np

def metrics(path):
    with wave.open(str(path)) as w:
        assert (w.getnchannels(),w.getframerate(),w.getnframes(),w.getsampwidth())==(2,24000,144000,2)
        pcm=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,2)/32768
    db=lambda power:10*np.log10(power)
    power=np.abs(np.fft.rfft(pcm,axis=0))**2
    hz=np.fft.rfftfreq(len(pcm),1/24000)
    band=lambda a,b:db(power[(hz>=a)&(hz<b)].sum()/power.sum())
    return np.array([db(np.max(pcm**2)),db(np.mean(pcm**2)),band(100,180),band(300,700),band(1400,5500)])

old,new=map(Path,sys.argv[1:])
print('gait   peak dBFS, RMS dBFS, relative energy in 100–180, 300–700 and 1400–5500 Hz (dB)')
for gait in ('walk','trot','canter','gallop'):
    assert json.loads((old/(gait+'.json')).read_text())==json.loads((new/(gait+'.json')).read_text())
    a,b=(metrics(folder/(gait+'.wav')) for folder in (old,new))
    print(gait,a.round(2),'->',b.round(2))
    assert b[0]<-12 and abs(b[1]-a[1])<1 and b[2]-a[2]>2 and b[3]-a[3]<-5 and b[4]>-26
