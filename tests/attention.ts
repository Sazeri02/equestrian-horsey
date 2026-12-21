import assert from 'node:assert/strict'
import {sight} from '../web/equine-eye'
import {attention,pinna} from '../web/attention'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {coursesAt,visit} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
import {empty} from '../web/sim'
import {balance} from '../web/equitation'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
let tipStep=0,forward=0,rebound=0,split=0
let maxAngle=0,maxBlink=0,checked=0,focusTicks=0,quiet=0
const sequences=new Set<string>()
for(let mount=0;mount<6;mount++){
 const c=visit(coursesAt(0)[3],0,mount,false),zones=paceSections(c)
 const run=new Run(wasm,c,mount%3,0)
 const sample=(ride:Run)=>{
  const s=ride.s,bend=balance(s[4],ride.leanAt(),0,s[35],s[13]).bend
  const a=attention(mount,s[0]/120,Math.min(1,s[4]*.57),bend,s[16]-s[17],s[19]>=0?ride.prepared:Math.min(s[36],ride.prepared),s[19],ride.landingAt())
  const ears=[pinna(a,-1),pinna(a,1)]
  const eyes=[-1,1].map(side=>sight(a,side,.51*Math.sin(s[7]*6.283),!!c.night))
  return {a,ears,eyes}
 }
 const history=[sample(run)],blinks=[]
 while(!run.finished&&run.s[0]<c.limit*132){
  const cmd=empty();cmd[6]=0
  if(run.s[0]<3)cmd[5]=1
  cmd[2]=Number(zones[run.j]===Pace.Extend)
  run.step(cmd)
  const prev=history.at(-1)!,next=sample(run)
  history.push(next);checked++
  const {a,ears}=next
  if(a.close>.9&&prev.a.close<=.9)blinks.push(run.s[0])
  maxBlink=Math.max(maxBlink,Math.abs(a.close-prev.a.close))
  for(let j=0;j<2;j++){
   const e=ears[j],p=prev.ears[j]
   const eye=next.eyes[j]
   assert(Math.abs(eye.x)<.009&&Math.abs(eye.y)<.003&&Math.abs(eye.z)<=.46)
   if(a.focus===1)assert(eye.x>.001&&eye.y<0)
   assert(sight(a,1,0,true).w>sight(a,1,0,false).w)
   assert(Number.isFinite(e.tip)&&Math.abs(e.tip)<=1)
   tipStep=Math.max(tipStep,Math.abs(e.tip-p.tip))
   const time=run.landingAt()
   if(time<.1&&e.tip>.62)forward++
   if(time>.14&&time<.29&&e.tip<-.3)rebound++
   if(!j&&Math.abs(ears[0].tip-ears[1].tip)>.3)split++
   maxAngle=Math.max(maxAngle,Math.abs(e.pitch-p.pitch),Math.abs(e.swivel-p.swivel),Math.abs(e.outward-p.outward))
   if(run.s[19]>.2){
    assert(e.pitch<-.21&&Math.abs(e.swivel)<.23&&a.close<.12)
    focusTicks++
   }
   if(a.listen>.42&&e.pitch>.03)quiet++
  }
 }
 const rec=run.finish()
 assert.equal(rec.result.score,0);assert.equal(rec.result.status,1)
 assert(blinks.length>=12&&blinks.length<60)
 sequences.add(blinks.join(','))
 const replay=new Run(wasm,c,mount%3,0,0,0,rec)
 replay.seek(rec.ticks)
 for(let tick=rec.ticks;tick>=0;tick-=153){
  replay.seek(tick)
  assert.deepEqual(sample(replay),history[tick])
 }
 console.log(mount,blinks.length)
}
console.log({tipStep,forward,rebound,split,maxAngle,maxBlink,checked,focusTicks,quiet})
assert.equal(sequences.size,6)
assert(maxAngle<.08&&maxBlink<.2&&quiet>500&&focusTicks>5000)
assert(tipStep<.16&&forward>1000&&rebound>1500&&split>1500)
