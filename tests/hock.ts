import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import assert from 'node:assert/strict'
import {empty,Sim} from '../web/sim'
import {visit,coursesAt} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
import {schooling} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const before of [15,16,17,18,20]){
const reach=[0,0],lift=[0,0]
const contacts:number[][]=[],prior:number[][]=[]
let total=0,diff=0,missed=0,hit=0,newHit=0,bad=0,largest=0,far=0,changed=0,ticks=0,taps=0,priorTaps=0
for(let i=0;i<10;i++)for(let m=0;m<3;m++){
 const c=visit(coursesAt(i)[3],i,m,false)
 const zones=paceSections(c)
 const run=new Run(wasm,c,m,0)
 const reference=before===20?null:new Sim(wasm,c,m,0,0,before>=17?before+1:17)
 const previous=new Sim(wasm,c,m,0,0,before)
 let gate=0
 let passed:number[]=[]
 while(!run.finished&&run.s[0]<c.limit*132){
  const cmd=empty();cmd[6]=0;if(run.s[0]<3)cmd[5]=1
  cmd[2]=Number(zones[run.j]===Pace.Extend)
  const old=(reference?.state??run.s).slice()
  // Retain the original airborne comparisons against revision 17.
  // Check the new support separately on the same guided inputs.
  const observe=(e:import('../web/sim').RideEvent)=>{
   if(e.type===5){taps++;contacts.push([i,m,e.tick,e.index,e.limb,e.plane])}
   if(e.type===3){gate=e.index;passed=[0,0];total++}
  }
  run.step(cmd,e=>{if(!reference)observe(e)})
  reference?.step(cmd,observe)
  // Run writes its steering aid into cmd. Replay the resulting input.
  previous.step(cmd,e=>{if(e.type===5){priorTaps++;prior.push([i,m,e.tick,e.index,e.limb,e.plane])}})
  const s=reference?.state??run.s,g=c.g[gate]
  ticks++
  let moving=false
  for(let k=0;k<128;k++){
   if(s[k]===previous.state[k])continue
   if(before===20){
    assert.ok([48,49,51,56,57,59].includes(k)&&s[19]>.21&&s[19]<.971&&g.k===1)
    assert.ok(s[44]<.2031&&!(s[15]&(k<56?1:4)))
    const d=s[k]-previous.state[k],type=Number(g.l>0)
    if(k%4===0){assert.ok(d<0);reach[type]=Math.max(reach[type],-d)}
    else if(k%4===1){assert.ok(d>0);lift[type]=Math.max(lift[type],d)}
    else assert.ok(d>0)
    moving=true
    continue
   }
   if(before>=17){
    // Moving the support also changes turn placement. The earlier
    // trailing foot can lift a few ticks sooner during breakover.
    const release=s[19]>=0&&s[19]<.235
    const mask=k===15&&release&&((s[k]^previous.state[k])&~5)===0
    const hind=release?[48,49,50,51,56,57,58,59]:s[19]<0?[48,50,56,58]:[]
    assert.ok(mask||hind.includes(k),'Unexpected change at '+[i,m,s[0],k])
    moving=true
    continue
   }
   const allowed=before===15?[48,51,56,59].includes(k)&&s[19]>.25:
    [48,56].includes(k)&&s[19]>0&&(1-s[19])*s[43]<.10701
   assert.ok(allowed&&g.k===1,'Unexpected state change at '+[i,m,s[0],k])
   assert.ok(!(s[15]&(k<56?1:4)))
   moving=true
  }
  if(moving)changed++
  if(old[19]>=0||s[19]>=0){
   for(const j of [0,1]){
    const idx=48+8*j
    const along=(q:Float32Array)=>{
     const x=q[idx],z=q[idx+2]
     return (q[1]+x*Math.sin(q[3])+z*Math.cos(q[3])-g.p[0])*g.d[0]+(q[2]+x*Math.cos(q[3])-z*Math.sin(q[3])-g.p[1])*g.d[1]
    }
    const a=along(old),b=along(s)
    if(b>=g.l&&a<g.l)passed[j]++
    if(b<g.l&&a>=g.l)far++
    largest=Math.max(largest,Math.abs(s[idx]-old[idx]))
    if(s[19]<0&&passed[j]!==1)missed++
   }
  }
 }
 if(run.score||run.s[29]!==1)bad++
}
const file=JSON.parse(readFileSync('tests/traces/contact.json','utf8'))
for(let t=1080;t<=1190;t++){
 const commands=structuredClone(file.steps)
 for(const st of commands)if(st.tick===1086||st.tick===1087)st.tick+=t-1086
 const pair=[]
 for(const version of [before,before>=17?before+1:17]){
  const run=new Run(wasm,schooling,0,file.help,0,0,{...file,steps:commands,c:schooling,version})
  for(let k=0;k<1420;k++)run.step(empty())
  pair.push(run.score)
 }
 if(pair[0]!==pair[1]){diff++;console.log("change",t,pair)}
 if(pair[0])hit++
 if(pair[1])newHit++
}
console.log({before,total,diff,hit,newHit,missed,bad,largest,far,ticks,changed,taps,priorTaps})
assert.equal(total,648)
assert.equal(bad+missed+far+diff,0)
assert.ok(largest<.0951)
if(before===15)assert.ok(changed>10000)
else if(before===20){
 console.log({reach,lift})
 assert.ok(reach[0]>.14&&reach[0]<.16&&reach[1]>.25&&reach[1]<.28)
 assert.ok(lift[0]>.04&&lift[0]<.05&&lift[1]>.07&&lift[1]<.082)
 assert.ok(taps>0&&taps<=priorTaps)
 for(const tap of contacts)assert.ok(prior.some(hit=>hit.every((v,k)=>v===tap[k])))
}else if(before>=17){
 assert.ok(changed>10000)
 assert.deepEqual(contacts,prior)
}else{
 assert.equal(changed,7525)
 assert.deepEqual(contacts,prior)
}
assert.equal(hit,7)
if(before===16)assert.equal(taps,priorTaps)
}
