"""Pass the VERSION tags used for the before and after runs of hair.mjs and landings.mjs."""
import json,sys
from pathlib import Path
def report(tag):
 data=json.loads(Path('../review/hair-'+tag+'.json').read_text())
 for s in data:
  rows=s.pop('rows')
  s.update(poses=len(rows),minWidthMm=round(min(min(r['widths']) for r in rows)*1000,1),
   tipStepMm=round(1000*s.pop('tipStep'),2),maxOffsetMm=round(max(abs(r['lateral']) for r in rows)*1000,1))
 return data
prior,name=sys.argv[1:]
r=json.loads(Path('../review/landings-'+name+'.json').read_text())
result={"before":report(prior),"after":report(name),"landings":len(r),"peakTickAfterContact":[min(a["at"] for a in r),max(a["at"] for a in r)],"highestTipRelativeToRoot":max(a["lift"] for a in r)}
print(json.dumps(result,indent=2))
