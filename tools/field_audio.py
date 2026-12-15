"""Cut the CC0 field recordings listed in docs/field-audio.md into mono cues."""
import hashlib
from pathlib import Path
import subprocess
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

root=Path(sys.argv[1])
rate=24000
digests={
    675425:'c9eec5576a34f5dc85b22b1e14bed7f978a3877bdd6da7e69e324fd8f615cbac',
    684446:'48459c264502a714f93ada0c5468691d3b3564c55274d5ace9b619c90bff6aff',
    531429:'f84cb21270e1b6f154057d6d4064d380cd62dd6dc13587970027be9c857b4934',
    619069:'c03a800b5228a20ea3d33cfb3dbf229e74c77aa0f8e065c032330a793ee02d78',
}
def read(n):
    path=root/f'{n}.mp3'
    assert hashlib.sha256(path.read_bytes()).hexdigest()==digests[n]
    data=subprocess.check_output(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(rate),'-f','f32le','-'])
    return np.frombuffer(data,dtype='<f4')

def cut(data,start,end,low,high,fade_in,fade_out):
    q=data[round(rate*start):round(rate*end)]
    clip=signal.sosfiltfilt(signal.butter(2,(low,high),btype='bandpass',fs=rate,output='sos'),q)
    t=np.arange(len(clip))/rate
    fade=np.minimum(1,np.minimum(t/fade_in,t[::-1]/fade_out))
    clip*=np.sin(.5*np.pi*fade)**2
    return clip

def bank(parts,n,energy):
    for take in parts:
        assert len(take)<=n
        gain=min(.88/max(abs(take)),energy/np.linalg.norm(take))
        yield np.pad(gain*take,(0,n-len(take)))

def assemble():
    horse=read(675425)
    dirt=read(684446)
    rustle=read(531429)
    breath=read(619069)
    # Each contact ends before the next transient in the source.
    points=[(4.624,4.78),(4.916,5.08),(5.817,5.98),(6.011,6.098),
            (6.203,6.343),(6.426,6.509),(6.614,6.799),(6.838,6.925),
            (7.034,7.217),(7.252,7.339),(7.454,7.62),(7.701,7.767),
            (7.886,7.995),(8.308,8.472),(9.632,9.755),(10.086,10.184)]
    yield from bank((cut(horse,a,b,65,2400,.007,.032) for a,b in points),4800,6.85)
    # High-frequency surface movement, independently delayed at runtime.
    leaves=[1.46,2.065,5.18,14.46,15.18,17.21,18.67,19.47]
    yield from bank((cut(rustle,t,t+.212,320,5100,.031,.051) for t in leaves),5280,7.6)
    grains=[(.303,.474),(.582,.818),(.814,1.03),(1.082,1.31),(1.294,1.53),
            (1.565,1.795),(1.767,1.99),(2.163,2.392)]
    yield from bank((cut(dirt,a,b,205,3600,.027,.048) for a,b in grains),5760,7.7)
    # Soft nose puffs and stronger, fluttering blows. No room loops.
    for src,points in [(rustle,[(2.72,3.095),(3.397,3.76),(4.655,4.986),(5.791,6.15)]),
                       (breath,[(5.714,6.126),(6.478,6.925),(7.293,7.697),(8.053,8.504)])]:
        yield from bank((cut(src,a,b,108,3960,.034,.069) for a,b in points),11520,14.6)

pcm=np.rint(np.concatenate(list(assemble()))*32767).astype('<i2')
wavfile.write('public/sound/stride.wav',rate,pcm)
print(len(pcm),len(pcm)/rate)
