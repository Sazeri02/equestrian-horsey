"""Compare matched stereo OfflineAudioContext renders from two builds."""
import json
from pathlib import Path
import sys
import wave
import numpy as np

def read(path):
    with wave.open(str(path)) as wav:
        assert (wav.getnchannels(),wav.getframerate(),wav.getsampwidth())==(2,24000,2)
        return np.frombuffer(wav.readframes(wav.getnframes()),'<i2').reshape(-1,2)/32768

def measure(pcm):
    energy=np.mean(pcm**2)
    p=np.abs(np.fft.rfft(pcm,axis=0))**2
    f=np.fft.rfftfreq(len(pcm),1/24000)
    def band(a,b):
        return p[(f>=a)&(f<b)].sum()/p.sum()
    return 10*np.log10([np.max(pcm**2),energy,np.max(pcm**2)/energy,band(175,350),band(900,3600)])

old,new=map(Path,sys.argv[1:])
for name in ['walk','canter','grass','trot','sand','gallop']:
    events,after=[json.loads((folder/(name+'.json')).read_text()) for folder in (old,new)]
    assert events==after
    a,b=[read(folder/(name+'.wav')) for folder in (old,new)]
    if name in ["trot","sand"]:
        assert np.max(np.abs(a-b))<=1/32768
        continue
    if name=="gallop":
        left,right=measure(a),measure(b)
        assert abs(right[1]-left[1])<.5 and right[4]<left[4]-.5
        print(name,measure(a).round(2),measure(b).round(2))
        continue
    first=100 if name=='grass' else 140
    starts=[200*(h['tick']-first) for h in events['hits'] if h['kind']=='grass' and h['tick']>=first]
    # Skip paired contacts and incomplete tails. The windows are fixed
    # to the simulation clock even if a different sample dominates.
    isolated=[i for i,j in zip(starts,starts[1:]+[len(a)]) if min(j,len(a))-i>=2400]
    def ratio(x):
        steps=np.stack([x[i:i+2400] for i in isolated])
        return 10*np.log10(np.mean(steps[:,1200:]**2)/np.mean(steps[:,:1200]**2))
    left,right=measure(a),measure(b)
    print(name,len(isolated),'contacts with 100 ms free','late/early energy (dB)',round(ratio(a),2),round(ratio(b),2))
    print('peak, RMS, crest, relative 175–350 and 900–3600 Hz (dB)')
    print(left.round(2),right.round(2))
    assert right[0]<-15 and abs(right[1]-left[1])<.5
    assert abs(right[3]-left[3])<1
    assert 2<ratio(a)-ratio(b)<6 and 4<left[4]-right[4]<8
