"""Rebuild the four local stereo programme assets. Python 3, NumPy, SciPy and FFmpeg."""
from pathlib import Path
from subprocess import run, check_output
import numpy as np
from scipy.signal import butter, sosfiltfilt
root=Path(__file__).resolve().parents[1]
rate=32000
def load(name):
    pcm=check_output(['ffmpeg','-loglevel','error','-i',str(root/'audio-source'/(name+'.mp3')),'-f','f32le','-ar',str(rate),'-ac','2','-'])
    return np.frombuffer(pcm,dtype='<f4').astype(np.float64).reshape(-1,2)
def cut(x,start,end):
    return x[round(rate*start):round(rate*end)].copy()
def bed(x,cross,lo,hi):
    # Distant sound through the air. Level slow swells and place the equal
    # power crossfade INSIDE the file. Tail and head meet on adjacent samples.
    x=sosfiltfilt(butter(3,(lo,hi),'bandpass',fs=rate,output='sos'),x,axis=0)
    rms=np.sqrt(np.maximum(1e-7,sosfiltfilt(butter(2,.7,fs=rate,output='sos'),np.mean(x*x,axis=1))))
    x=x/np.maximum(np.median(rms)*.3,rms[:,None])**.82
    n=round(rate*cross)
    phi=np.linspace(0,np.pi/2,n)[:,None]
    return np.concatenate((x[n:-n],x[-n:]*np.cos(phi)+x[:n]*np.sin(phi)))
def save(name,x,kbps,target):
    d=root/'public'/'sound'
    d.mkdir(exist_ok=True)
    x*=min(.82/np.max(abs(x)),10**(target/20)/np.std(x))
    f=d/(name+'.mp3')
    run(['ffmpeg','-y','-loglevel','error','-ar',str(rate),'-ac','2','-f','f32le','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a',str(kbps)+'k',str(f)],input=x.astype('<f4').tobytes(),check=True)
    print(name,'seconds',len(x)/rate,'stereo dBFS',round(20*np.log10(np.std(x)),1),'peak',round(np.max(abs(x)),3),'bytes',f.stat().st_size)
# Omit the conspicuous cheering in the middle of the tribune take.
tribune=load('tribune')
def join(left,right,seconds):
    n=round(rate*seconds)
    w=np.linspace(0,np.pi/2,n)[:,None]
    return np.concatenate((left[:-n],left[-n:]*np.cos(w)+right[:n]*np.sin(w),right[n:]))
save('tribune',bed(join(cut(tribune,1.58,5.39),cut(tribune,10.18,14.21),.77),.92,140,1520),80,-21)
save('hillside',bed(cut(load('hillside'),2.8,15.1),1.53,420,10800),96,-22)
# Only use the first wave. Keep the initial rise and fade away before the
# second, much louder response, so it cannot swamp the results phrase.
applause=cut(load('finish'),.15,4.03)
applause[:320]*=np.linspace(0,1,320)[:,None]
applause[-48000:]*=np.cos(np.linspace(0,np.pi/2,48000))[:,None]**2
save('finish',applause,112,-19)
save('before-the-bell',load('before-the-bell'),128,-20)
