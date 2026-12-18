import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {Impacts,BeatClock,RideClock,type Hit,type Timbre,offsets,space,fall,polePose,timbres,horizon} from '../web/impacts'
import {voice} from '../web/voices'
import {dressage,schooling,xc,ring} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const hashes=new Set<string>()
let bytes=0
for(const k of timbres)for(let j=0;j<(['grass','earth','sand'].includes(k)?16:k==='breath'?8:6);j++){
 const pcm=voice(k,j)
 assert.deepEqual(pcm,voice(k,j))
 assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<.951))
 assert.equal(Math.abs(pcm[0]),0)
 hashes.add(createHash('sha256').update(pcm).digest('hex'))
 bytes+=pcm.byteLength
}
assert.equal(hashes.size,98)
console.log('Distinct deterministic mono buffers',hashes.size,'bytes',bytes)
const left=space({u:0,v:0,rightX:1,rightV:0},-2,4,false)
const right=space({u:0,v:0,rightX:0,rightV:1},-2,4,false)
assert.ok(left.pan<0&&right.pan>0&&space({u:0,v:0,rightX:1,rightV:0},-2,41,false).gain<left.gain)
for(const [name,c] of [['school',schooling],['contact',schooling],['c',ring[2]],['test',dressage('test','Schooling test')],['xc',xc]] as const){
 const data=JSON.parse(readFileSync('tests/traces/'+name+'.json','utf8'))
 data.c=c
 const r=new Run(wasm,c,0,data.help,0,0,data),s=r.s,model=new Impacts()
 const contacts:number[][]=[],events:number[][]=[]
 let slots=0
 while(!r.finished&&s[0]<data.ticks){
  r.step(empty(),e=>{
   if(e.type===1){
    assert.ok(s[15]&(1<<e.limb))
    contacts.push([e.tick,e.limb])
   }else if([3,5,6,12].includes(e.type))events.push([e.tick,e.type,e.index,e.plane])
   model.event(e,c,s)
  })
  model.step(c,s)
  while(slots<model.hits.length){
   const h=model.hits[slots++]
   if(h.kind==='scuff')assert.equal(s[15]&(1<<h.limb),0)
   assert.ok(Number.isFinite(h.level)&&Math.abs(h.pan)<=1)
  }
 }
 const hits=model.hits.slice(),legs=hits.filter(h=>['grass','sand','earth','water'].includes(h.kind))
 assert.deepEqual(legs.map(h=>[h.tick,h.limb]),contacts)
 const last=new Map()
 for(const h of hits){
  assert.notEqual(last.get(h.kind),h.sample)
  last.set(h.kind,h.sample)
 }
 const counts=Object.fromEntries(timbres.map(k=>[k,hits.filter(h=>h.kind===k).length]))
 if(name==='xc')assert.ok(counts.water>0)
 if(name==='contact'){
  const touch=events.find(e=>e[1]===5&&e[2]===2)!,f=fall(c.g[2],touch[3])
  const score=events.find(e=>e[1]===6&&e[2]===2)!
  assert.equal(score[0]-touch[0],35)
  assert.equal(hits.find(h=>h.kind==='cup')!.tick,touch[0])
  assert.deepEqual(hits.filter(h=>h.kind==='pole').slice(0,2).map(h=>h.tick),[f.impact,f.end].map(t=>Math.ceil(t*120)+touch[0]))
  assert.ok(Math.abs(polePose(f,f.impact).y-.055)<1e-6)
  assert.ok(Math.abs(polePose(f,f.end).y-.055)<1e-6)
  for(const delta of [1,14,35,59]){
   model.clear()
   r.seek(touch[0]+delta)
   while(s[0]<touch[0]+130){r.step(empty(),e=>model.event(e,c,s));model.step(c,s)}
   const times=model.hits.filter(h=>h.kind==='pole').map(h=>h.tick)
   assert.deepEqual(times,[f.impact,f.end].map(t=>Math.ceil(t*120)+touch[0]).filter(t=>t>touch[0]+delta))
  }
  console.log('Contact, penalty, turf and rebound ticks',touch[0],score[0],...[f.impact,f.end].map(t=>Math.ceil(t*120)+touch[0]))
 }
 let pairs=0
 for(const steps of [[2],[4],[1,3,2,2,1],[61,1,2,1,57]]){
  const clock=new BeatClock()
  let current=0,last=-Infinity,a=0,j=0,worst=0
  while(a<hits.length){
   current+=steps[j++%steps.length]
   let b=a
   while(b<hits.length&&hits[b].tick<=current)b++
   if(a===b)continue
   const now=current/120,batch=hits.slice(a,b)
   const times=clock.times(batch,current,now)
   for(let k=0;k<batch.length;k++){
    const t=times[k]
    assert.ok(t>=last-1e-10&&t>=now&&t<=now+horizon+1e-9)
    worst=Math.max(worst,Math.abs(t-(.024+batch[k].tick/120)))
    last=t
   }
   a=b
  }
  if(steps[0]<4)assert.ok(worst<1e-8)
  clock.reset()
  assert.ok(clock.times([hits[0]],hits[0].tick,0)[0]<.025)
 }
 for(const size of [2,4,8,12,48,78]){
  let a=0
  while(a<legs.length){
   const end=Math.ceil(legs[a].tick/size)*size
   let b=a+1
   while(b<legs.length&&legs[b].tick<=end)b++
   const batch=legs.slice(a,b),times=offsets(batch,end)
   for(let i=0;i<times.length;i++){
    assert.ok(times[i]>=0&&times[i]<=horizon+1e-8)
    if(i){
     const gap=(batch[i].tick-batch[i-1].tick)/120
     if(size<=12){assert.ok(Math.abs(times[i]-times[i-1]-gap)<1e-8);if(gap>0)pairs++}
     if(gap>0)assert.ok(times[i]>times[i-1])
    }
   }
   a=b
  }
 }
 console.log(name,contacts.length,'strikes, distinct pairs preserved across batches',pairs,JSON.stringify(counts))
 if(process.env.MIX){
  mkdirSync(process.env.MIX,{recursive:true})
  writeFileSync(process.env.MIX+'/'+name+'.json',JSON.stringify({hits,events}))
 }
}

// Independently delayed scuffs must leave footfalls in time. Compare
// simultaneous pairs, both surface families and a reset after a seek.
{
 const clock=new RideClock()
 const hit=(tick:number,kind:Timbre):Hit=>({tick,kind,limb:1,level:1,rate:1,sample:0,pan:0})
 for(const k of ['grass','earth','sand','water'] as const){
  clock.reset()
  assert.deepEqual(clock.times([],0,0),[])
  for(let tick=12;tick<=480;tick+=12){
   const batch=[hit(tick-10,'leather'),hit(tick,k),hit(tick,k),hit(tick,'scuff')]
   const times=clock.times(batch,tick,tick/120)
   assert.equal(times[1],times[2])
   assert.ok(Math.abs(times[1]-(tick/120+.024))<1e-9)
   assert.ok(times.every(t=>t>=tick/120&&t<=tick/120+horizon+1e-9))
  }
 }
 for(const ratio of [.89,1,1.02]){
  clock.reset()
  let then=0
  for(let tick=0;tick<1200;tick+=17){
   const now=tick*ratio/120
   const [time]=clock.times([hit(tick,'sand')],tick,now)
   assert.ok(time>=now&&time<=now+horizon+1e-9)
   if(tick>120)assert.ok(Math.abs(time-then-17*ratio/120)<.009)
   then=time
  }
 }
}

// Same limb, tick and patch under a left and right aid. Treat the
// steering adjustment as a mixing cue, never a second contact.
{
 const strike=(limb:number,turn:number,u=0,landing=false)=>{
  const model=new Impacts(),s=new Float32Array(128)
  s[0]=500;s[4]=8;s[8]=1;s[14]=turn;s[15]=1<<limb;s[19]=landing?.9:-1
  model.event({tick:500,type:1,index:0,value:8,limb,plane:0,u,v:0},schooling,s)
  const h=model.hits[0]
  assert(h.kind==='grass'&&h.tick===500&&h.limb===limb)
  return h
 }
 for(const limb of [0,1,2,3]){
  const out=limb<2?1:-1
  assert(strike(limb,out).level>strike(limb,-out).level)
  assert.equal(strike(limb,out,0,true).level,strike(limb,-out,0,true).level)
  assert.notEqual(strike(limb,0).rate,strike(limb,0,1).rate)
 }
}

// Each chip of the rail has a short, quieter bracket rattle underneath
// the wood. Check every take without depending on a particular noise seed.
for(const kind of ['cup','wood','pole'] as const)for(let i=0;i<6;i++){
 const samples=voice(kind,i)
 const energy=(a:number,b:number)=>{
  let e=0
  for(const v of samples.subarray(a,b))e+=v*v
  return e
 }
 const early=energy(0,960),late=energy(960,1920)
 assert(early>0&&Math.abs(samples.at(-1)!)<1e-6)
 if(kind==='cup'){
  assert(samples.length<=2400&&late<early*.006)
  assert(early<energyOfWood(i)*.17)
 }else{
  assert(late>early*.005&&late<early*.23)
  const rough=samples.reduce((s,x,j)=>s+(x-(samples[j-1]??0))**2,0)
  assert(rough/early<(kind==='pole'?.10:.22))
 }
}
function energyOfWood(i:number){
 return voice('wood',i).subarray(0,960).reduce((e,v)=>e+v*v,0)
}
