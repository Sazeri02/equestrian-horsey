import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {singles,linked} from '../content/field'
const builds=['public/ride.wasm',process.env.PROBE_WASM!].map(p=>new WebAssembly.Module(readFileSync(p)))
let diff=0,focus=0,rides=0,steps=0
let total=0,base=0,trial=0,lost=0
for(const pace of [.12,0,-.18])for(let horse=0;horse<3;horse++){
 const score=[0,0],emptyMask=[0,0];let efforts=0,miss=0,gain=0
 for(const c of [...singles,...linked])for(const wide of c.g.some(g=>g.alt)?[true,false]:[false]){
  const a=builds.map(m=>new Run(m,c,horse,0))
  for(const r of a)r.rec.wide=wide
  const ev=[[],[]] as number[][][]
  rides++
  for(let i=0;i<c.limit*220&&!a.some(r=>r.finished);i++){
   steps++
   let jump=-1
   for(const [j,r] of a.entries()){
    const cmd=empty();cmd[6]=0;cmd[1]=pace;if(i<4)cmd[5]=1
    r.step(cmd,e=>{if(!j&&e.type===3)jump=e.index;if(e.type!==1)ev[j].push([e.tick,e.type,e.index,e.value,e.limb,e.plane,e.u,e.v])})
   }
   if(a[0].s[20]!==a[1].s[20]||a[0].s[21]!==a[1].s[21])focus++
   if(jump>=0){
    efforts++
    let was=0
    for(const [j,r] of a.entries()){
     const planted=Number(!!(r.s[15]&5))
     if(j&&!planted)console.log("Miss",c.id,horse,pace,wide,c.g[jump].num,i+1,r.s[15])
     score[j]+=planted;emptyMask[j]+=+(!r.s[15])
     if(j===0)was=planted
     else if(planted>was)gain++
     else if(planted<was)miss++
    }
   }
  }
  if(JSON.stringify(ev[0])!==JSON.stringify(ev[1])||a[0].s[29]!==a[1].s[29]||a[0].s[27]!==a[1].s[27])diff++
 }
 console.log({horse,pace,efforts,score,emptyMask,miss,gain})
 total+=efforts;base+=score[0];trial+=score[1];lost+=miss
}
console.log({rides,steps,diff,focus})

console.log({total,base,trial,lost})
assert.deepEqual({rides,total,base,trial,lost,diff,focus},{rides:459,total:738,base:581,trial:733,lost:0,diff:0,focus:0})
