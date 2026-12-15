import numpy as np,json
from scipy.io import wavfile as wav
from pathlib import Path
import sys
p=Path(sys.argv[1])
for k in ['walk','trot','canter','gallop']:
 a,b=(json.loads((p/v/(k+'.json')).read_text()) for v in ['old','new'])
 for d in (a,b):d['hits']=[h for h in d['hits'] if h['kind']!='breath']
 assert len(a['hits'])==len(b['hits']) and a['contacts']==b['contacts'] and all((i['tick'],i['kind'],i['limb'])==(j['tick'],j['kind'],j['limb'])for i,j in zip(a['hits'],b['hits']))
 for folder in ['old','new']:
  fs,s=wav.read(p/folder/(k+'.wav'));s=s.mean(axis=1)/32768
  f=np.fft.rfftfreq(len(s),1/fs);e=np.abs(np.fft.rfft(s))**2
  print(k,folder,'RMS',round(np.mean(s*s)**.5,4),'centroid',round(np.average(f,weights=e)),'fractions',*(round(e[(f>=l)&(f<h)].sum()/e.sum(),4)for l,h in [(0,70),(70,250),(250,900),(900,2400),(2400,12000)]))
