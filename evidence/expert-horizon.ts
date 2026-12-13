// Run against two compiled modules. Ask at 6 and 7.5 m, then omit the request.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {singles} from '../content/field'
import {Sim,empty} from '../web/sim'
const builds=['public/ride.wasm',process.argv[2]].map(p=>new WebAssembly.Module(readFileSync(p)))
let losses=0,wins=0,matched=0
for(const pace of [0,.12,-.18]){
 const counts=[0,0],sample=[0,0]
 let attempts=0,refusals=0
 for(let horse=0;horse<3;horse++)for(const c of singles)for(const distance of [6,7.5,0]){
  const sims=builds.map(m=>new Sim(m,c,horse))
  const events=[[],[]] as number[][][],support=[0,0]
  const label=[pace,horse,c.id,distance].join('/')
  let asked=false
  for(let t=0;t<1800&&!sims[0].state[29]&&events[0].at(-1)?.[0]!==7;t++){
   const cmd=empty();cmd[6]=2;cmd[1]=pace
   if(t<4)cmd[5]=1
   if(distance&&!asked&&sims[0].state[21]<distance){cmd[5]=8;asked=true}
   for(const [j,r] of sims.entries()){
    r.step(cmd,e=>{
     if(e.type===3&&r.state[15]&5)support[j]++
     if(e.type!==1)events[j].push([e.type,e.tick,e.index,e.value,e.limb,e.plane,e.u,e.v])
    })
    if(Math.abs(r.state[38])>.03201)throw Error(label+' cadence budget')
   }
   const [a,b]=sims.map(r=>r.state)
   if(a[20]!==b[20]||a[21]!==b[21]||a[22]!==b[22]||a[23]!==b[23]||a[29]!==b[29])throw Error(label+' cue at '+t)
   matched++
  }
  assert.deepEqual(events[0],events[1],label)
  assert.deepEqual(sims[0].state.slice(26,31),sims[1].state.slice(26,31),label)
  if(distance){
   attempts++
   assert.equal(sims[0].state[29],1,label)
   for(let j=0;j<2;j++){
    counts[j]+=support[j]
    if([1,4,8,11,20,26,35].includes(c.g[1].num))sample[j]+=support[j]
   }
   wins+=+(support[1]>support[0]);losses+=+(support[1]<support[0])
  }else{
   refusals++
   assert.equal(events[0].at(-1)?.[0],7,label)
  }
 }
 console.log({pace,attempts,refusals,counts,sample})
}
console.log({matched,wins,losses})
