"""Compare matched gait and surface renders from tests/mix.mjs."""
import json
from pathlib import Path
import sys
import wave
import numpy as np


def read(path):
    with wave.open(str(path.with_suffix('.wav'))) as w:
        assert (w.getnchannels(),w.getframerate(),w.getsampwidth()) == (2,24000,2)
        return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768


old, new = map(Path,sys.argv[1:])
for name in ('walk','trot','canter','gallop','sand','grass'):
    logs=[json.loads((d/(name+'.json')).read_text()) for d in (old,new)]
    assert logs[0] == logs[1]
    a,b=[read(d/name) for d in (old,new)]
    assert a.shape == b.shape
    level=10*np.log10(np.sum(b*b)/np.sum(a*a))
    assert abs(level)<.75 and np.max(np.abs(b))<.15
    if name not in ('trot','sand'):
        assert np.max(np.abs(b-a))<=1/32768
    print(name, 'RMS change (dB)',round(level,3))
    if name!='trot':
        continue
    starts=sorted(set((h['tick']-140)*200 for h in logs[0]['hits']
                      if h['kind']=='sand' and 220<=h['tick']<835))
    assert len(starts)==14

    def decay(s):
        pressure=np.stack([s[i:i+6000].mean(1) for i in starts])
        energy=(pressure.reshape(len(starts),25,240)**2).mean((0,2))
        assert np.argmax(energy)<3
        return 10*np.log10(np.sum(energy[5:9])/np.sum(energy[:4]))

    print('50–90 ms relative to first 40 ms',decay(a),decay(b))
    assert -18<decay(b)<decay(a)-3
