import {Run} from '../web/run'
import {empty,nearest,followLine} from '../web/sim'
import {linked} from '../content/field'
import {suggested} from '../content/courses'

// Replay the identical rider controls after the ditch. The fixture steers
// along the wide practice line. There is no automatic steering in Expert.
export function gatherRide(wasm:WebAssembly.Module,version:number,horse=2,pace=-.32,wide=true,sector=4,changeAt=21,askAt=6.8){
 const c=linked.find(c=>c.id==='sector'+sector)!
 const line=suggested(c,wide),run=new Run(wasm,c,horse,2)
 const s=run.s
 let k=0,last=-1
 while(!run.finished&&s[0]<c.limit*220){
  const cmd=empty()
  cmd[6]=2
  if(s[0]<4)cmd[5]=1
  if((changeAt===21&&Math.abs(pace)<.3)||s[21]<changeAt)cmd[1]=pace
  k=nearest(line,s[1],s[2],k)
  cmd[0]=Math.round(followLine(s,line,k)*1000)/1000
  if(s[20]>0&&s[21]<(c.g[s[20]].num===(sector===33?33:5)?askAt:6.8)&&s[20]!==last){cmd[5]|=8;last=s[20]}
  run.step(cmd)
 }
 if(s[29]!==1||s[30]!==3)throw Error('Incomplete field line '+[sector,horse,pace,wide])
 return new Run(wasm,c,horse,2,0,0,{...run.finish(),version,wide})
}
