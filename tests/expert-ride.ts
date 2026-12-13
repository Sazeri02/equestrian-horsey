import {Run} from '../web/run'
import {empty} from '../web/sim'
import {singles} from '../content/field'
// The same manual commands as the neutral Expert line in expert.ts.
export function expertRide(wasm:WebAssembly.Module,version:number,horse=0,number=20){
 const course=singles[number-1],run=new Run(wasm,course,horse,2)
 let asked=0
 while(run.s[0]<1800&&!run.finished){
  const cmd=empty()
  cmd[6]=2
  if(run.s[0]<4)cmd[5]=1
  if(run.s[21]<6.8&&!asked){cmd[5]=8;asked=run.s[0]+1}
  run.step(cmd)
 }
 if(run.s[29]!==1||!asked||run.s[30]!==1)throw Error('Incomplete manual line')
 const data={...run.finish(),version}
 return new Run(wasm,course,horse,2,0,0,data)
}
