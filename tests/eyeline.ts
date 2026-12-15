import assert from 'node:assert/strict'
import {eyeline} from '../web/eyeline'
for(let who=0;who<3;who++){
 const peaks:number[]=[],drops:number[]=[],rises:number[]=[]
 let start=-1,peak=-1,last=eyeline(0,who,0,0,Infinity,0,0),holds=0,shifts=0
 for(let tick=1;tick<=120*120;tick++){
  const t=tick/120
  const a=eyeline(t,who,0,0,Infinity,0,0)
  assert(a.closed>=0&&a.closed<=1)
  if(!last.closed&&a.closed)start=tick
  if(a.closed===1&&last.closed<1){peak=tick;peaks.push(tick);drops.push(tick-start)}
  if(!a.closed&&last.closed){assert(peak>start);rises.push(tick-peak)}
  if(a.horizontal===last.horizontal)holds++
  else shifts++
  assert(Math.abs(a.horizontal-last.horizontal)<.13)
  assert(Math.abs(a.vertical-last.vertical)<.00035)
  assert(Math.abs(a.closed-last.closed)<.23)
  for(const contact of [-.84,-.35,0,.15]){
   const b=eyeline(t,who,.4,0,contact,7,0)
   assert.equal(b.closed,0)
   assert.equal(b.horizontal,.4)
  }
  assert.equal(eyeline(t,who,.2,0,Infinity,7,.85).closed,0)
  assert.deepEqual(a,eyeline(t,who,0,0,Infinity,0,0))
  last=a
 }
 const gaps=peaks.slice(1).map((v,i)=>v-peaks[i])
 assert(peaks.length>=23&&peaks.length<=28&&new Set(gaps).size>16)
 assert(Math.min(...gaps)>250&&Math.max(...gaps)<870)
 assert(Math.max(...drops)<Math.min(...rises))
 assert(shifts>900&&holds>12000)
 console.log({who,blinks:peaks.length,holds,shifts,interval:[Math.min(...gaps),Math.max(...gaps)]})
}
