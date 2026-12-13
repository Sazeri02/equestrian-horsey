"""Find repeated images in the two **recordings**, not engine frame rates.
The matched window is 44 wall seconds, ending two seconds before EOF.
The screen centre lies clear of the HUD and includes the moving arena."""
import json,subprocess,sys
from pathlib import Path
import numpy as np

def measure(file):
    def capture(*args):
        return subprocess.check_output(list(args))
    meta=json.loads(capture('ffprobe','-loglevel','error','-select_streams','v','-show_entries','stream=nb_frames,width,height,avg_frame_rate','-of','json',file))['streams'][0]
    assert (meta['width'],meta['height'],meta['avg_frame_rate'])==(960,540,'25/1')
    raw=capture('ffmpeg','-loglevel','error','-threads','2','-i',file,'-an','-vf','crop=480:320:240:80,scale=120:80:flags=area','-pix_fmt','gray','-f','rawvideo','-')
    images=np.frombuffer(raw,'u1').reshape(-1,9600)
    assert images.shape[0]==int(meta['nb_frames'])
    start=len(images)-46*25
    assert start>0
    diffs=np.abs(np.diff(images[start-1:start+44*25].astype('i2'),axis=0)).mean(axis=1)
    assert len(diffs)==1100
    threshold=1.
    changes=np.flatnonzero(diffs>threshold)
    print(file,'window s',start/25,(start+1100)/25,'at thresholds 0.5,1,1.5,2:',[int(sum(diffs>m)) for m in [.5,1.,1.5,2.]])
    print('Held <=1 level',max(diffs[diffs<=1]),'first >1 level',min(diffs[diffs>1]),'longest spacing in frames',max(np.diff(changes)))
    return dict(start=start/25,count=int(changes.size),seconds=44,threshold=threshold,changes=changes.tolist(),difference=diffs.round(5).tolist())
result=[measure(file) for file in sys.argv[1:]]
if len(result)==2:Path('../review/flow-live.json').write_text(json.dumps(result,indent=2))
