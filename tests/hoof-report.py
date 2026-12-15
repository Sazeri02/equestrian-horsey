"""Compare tests/mix.mjs --gaits output directories using NumPy."""
from pathlib import Path
import sys,json,wave
import numpy as np
old,new=map(Path,sys.argv[1:3])
def level(x):
    return round(float(20*np.log10(x)),2)
def analyze(folder,gait):
    with wave.open(str(folder/(gait+'.wav'))) as w:
        assert w.getnchannels()==2 and w.getframerate()==24000 and w.getnframes()==144000
        x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float).reshape(-1,2)/32768
    f=np.fft.rfftfreq(len(x),1/24000)
    y=np.fft.rfft(x,axis=0)
    return dict(peakDbFS=level(abs(x).max()),rmsDbFS=level(np.mean(x*x)**.5),
                midDbFS=level(np.mean(np.fft.irfft(y*((f>=300)&(f<700))[:,None],axis=0)**2)**.5))
report={}
for gait in ['walk','trot','canter','gallop']:
    assert (old/(gait+'.json')).read_bytes()==(new/(gait+'.json')).read_bytes()
    a,b=analyze(old,gait),analyze(new,gait)
    assert a['peakDbFS']>b['peakDbFS'] and abs(a['rmsDbFS']-b['rmsDbFS'])<1
    report[gait]=dict(before=a,after=b)
print(json.dumps(report,indent=2))
