"""Compare two stereo renders from tests/mix.mjs --surfaces."""
import json
from pathlib import Path
import sys
import wave
import numpy as np

def analyse(path):
    with wave.open(str(path)) as wav:
        assert (wav.getnchannels(),wav.getframerate(),wav.getnframes(),wav.getsampwidth())==(2,24000,264000,2)
        pcm=np.frombuffer(wav.readframes(wav.getnframes()),dtype='<i2').reshape(-1,2)/32768
    db=lambda p:10*np.log10(p)
    power=np.abs(np.fft.rfft(pcm,axis=0))**2
    hz=np.fft.rfftfreq(len(pcm),1/24000)
    band=lambda a,b:db(power[(hz>=a)&(hz<b)].sum()/power.sum())
    return np.array([db(np.max(pcm**2)),db(np.mean(pcm**2)),band(60,220),band(300,700),band(1400,5500)])

baseline,new=map(Path,sys.argv[1:])
for surface in ['sand','grass']:
    assert json.loads((baseline/(surface+'.json')).read_text())==json.loads((new/(surface+'.json')).read_text())
    a,b=(analyse(root/(surface+'.wav')) for root in [baseline,new])
    print(surface,'peak, RMS, 60–220, 300–700 and 1400–5500 Hz relative energy (dB)')
    print(a.round(3),b.round(3),(b-a).round(3))
    assert b[0]<-15 and abs(b[1]-a[1])<.4
    if surface=='grass':
        assert np.max(np.abs(b-a))<.01
    else:
        assert b[4]-a[4]<-4 and b[4]>-31
