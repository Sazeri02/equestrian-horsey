import {ArenaAudio} from '../web/audio'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fieldAudio} from '../web/fieldAudio'
import {Impacts,type Hit} from '../web/impacts'
import {voice,rate} from '../web/voices'
import {breathing} from '../web/coat'
import {visit,coursesAt} from '../content/circuit'
import {schooling} from '../content/courses'
import {empty,Sim} from '../web/sim'
import {Run} from '../web/run'
const wav=Uint8Array.from(readFileSync('public/sound/stride.wav'))
assert.throws(()=>fieldAudio(wav.buffer.slice(0,-4)))
const bank=fieldAudio(wav.buffer)
const energy=(pcm:Float32Array)=>pcm.reduce((sum,x)=>sum+x*x,0)
// Mute just the eight recorded grass rustles to check their contribution
// to the toe release even on a very short contact.
const muted=wav.slice()
new Int16Array(muted.buffer,44).fill(0,76800,119040)
const noLeaves=fieldAudio(muted.buffer)
const variants=new Set<string>()
for(const kind of ['grass','earth','sand','scuff','breath'] as const){
 for(const light of kind==='breath'?[false]:[false,true]){
  for(let i=0;i<(kind==='breath'?8:kind==='scuff'?12:16);i++){
   const h:Hit={kind,tick:1,sample:kind==='scuff'?i%6:i,light,turf:kind==='scuff'&&i>=6,level:1,rate:1,limb:0,pan:0}
   const a=bank(h)
   assert.notDeepEqual(a,voice(kind,h.sample))
   assert.deepEqual(a,bank(h))
   assert.ok(a[0]===0&&a.at(-1)===0&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<.951))
   if(kind==='scuff'){
    if(h.turf){
     const base=noLeaves(h)
     assert.ok(energy(a.map((x,i)=>x-base[i]))>.025*energy(a))
    }else assert.ok(energy(a.subarray(2400))<.05*energy(a))
   }
   variants.add(createHash('sha256').update(a).digest('hex'))
   if(kind==='earth'||kind==='sand'||kind==='grass'){
    const fore=bank({...h,limb:1})
    assert.deepEqual(fore,bank({...h,limb:3}))
    assert.deepEqual(a,bank({...h,limb:2}))
    assert.notDeepEqual(a,fore)
    if(!light&&kind!=='earth')for(const limb of [0,1]){
     const rolled=bank({...h,limb,rolling:true})
     const power=energy(rolled)
     assert.notDeepEqual(rolled,limb?fore:a)
     assert.ok(rolled[0]===0&&rolled.at(-1)===0&&rolled.every(x=>Math.abs(x)<.951))
     assert.ok(power>12&&power<60&&energy(rolled.subarray(2160))<.012*power)
    }
    // The next hoof can arrive in about 100 ms at a gallop.
    if(kind==='sand')for(const pcm of [a,fore]){
     assert.ok(energy(pcm.subarray(2160))<.012*energy(pcm))
    }
    assert.ok(fore[0]===0&&fore.at(-1)===0&&fore.every(x=>Number.isFinite(x)&&Math.abs(x)<.951))
    variants.add(createHash('sha256').update(fore).digest('hex'))
   }else assert.deepEqual(a,bank({...h,limb:1}))
  }
 }
}
assert.equal(variants.size,224)
// Check every shoe and load. A late burst of bright fibres can
// sound like a second impact, even at a comfortable overall level.
for(const light of [true,false])for(const limb of [0,1]){
 const centres:number[]=[]
 let brush=0,lateBrush=0
 for(let sample=0;sample<16;sample++){
  const a=bank({kind:'grass',tick:1,sample,light,turf:false,level:1,rate:1,limb,pan:0})
  let low=0,power=0,late=0,rasp=0,moment=0
  for(let i=0;i<a.length;i++){
   low+=.27*(a[i]-low)
   power+=a[i]**2
   moment+=i*a[i]**2
   if(i>=1200){
    late+=a[i]**2
    rasp+=(a[i]-low)**2
    if(i>=2160)lateBrush+=(a[i]-low)**2
   }
  }
  brush+=rasp
  centres.push(1000*moment/power/rate)
  assert.ok(power>16&&power<78&&late/power>.001&&late/power<.022)
  assert.ok(rasp/power>.00005&&rasp/power<(light?.0022:.0016))
 }
 // Most of the brush after 50 ms should subside by 90 ms.
 assert.ok(lateBrush<.25*brush)
 // Leave room for shorter stamps and longer loading without moving
 // the body of the strike away from the first contact.
 const mean=centres.reduce((a,b)=>a+b)/centres.length
 const spread=Math.sqrt(centres.reduce((sum,c)=>sum+(c-mean)**2,0)/centres.length)
 assert.ok(centres.every(ms=>ms>8&&ms<22)&&spread>2.3)
}
// At a trot the diagonal contacts coincide. Keep enough low weight
// in each sand take, without sharp grit or a sustained buckle ring.
for(const kind of ['leather','buckle','scuff','sand'] as const){
 const energies=[]
 for(let sample=0;sample<(kind==='sand'?16:6);sample++){
  const h:Hit={kind,tick:1,sample,light:true,turf:false,level:1,rate:1,limb:1,pan:0}
  const a=bank(h),power=energy(a)
  assert.deepEqual(a,bank(h))
  assert.ok(power>0&&a[0]===0&&a.at(-1)===0)
  energies.push(power)
  const fraction=energy(a.subarray(1200))/power
  if(kind==='buckle')assert.ok(fraction<.006)
  if(kind==='leather')assert.ok(fraction>.35&&fraction<.6)
  if(kind==='sand'){
   let low=0,edge=0
   for(const v of a){low+=.27*(v-low);edge+=(v-low)**2}
   assert.ok(power>34&&power<82&&edge/power<.027&&fraction<.1)
  }
 }
 if(kind==='scuff'||kind==='buckle')assert.ok(Math.max(...energies)>2*Math.min(...energies))
}

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const runs=[],poles:Hit[]=[]
for(const sand of [false,true]){
 const c=visit(schooling,6,0,sand)
 const sim=new Sim(wasm,{...c,g:c.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]})),spawn:[0,-28],yaw:0})
 const s=sim.state,fx=new Impacts(),feet:number[][]=[],breaths:number[]=[]
 let lastAir=0
 for(let i=0;i<1500;i++){
  const cmd=empty()
  if([0,382,757].includes(i))cmd[5]=1
  sim.step(cmd,e=>{
   if(e.type===1)feet.push([e.tick,e.limb])
   const start=fx.hits.length
   fx.event(e,c,s)
   if(e.type===1){
    // A cold seek straight to either foot of a diagonal must select
    // the same take as continuous playback.
    const cold=new Impacts()
    cold.event(e,c,s)
    assert.deepEqual(cold.hits[0],fx.hits[start])
    assert.ok(!cold.hits[0].rolling)
   }
  })
  fx.step(c,s)
  const air=breathing(s[0]/120,s[7],s[4])
  if(air<.35&&lastAir>=.35&&i+1-(breaths.at(-1)??-Infinity)>=47)breaths.push(i+1)
  lastAir=air
 }
 const hits=fx.hits
 const foot=hits.filter(h=>h.kind===(sand?'sand':'grass'))
 assert.deepEqual(foot.map(h=>[h.tick,h.limb]),feet)
 assert.deepEqual(hits.filter(h=>h.kind==='breath').map(h=>h.tick),breaths)
 assert.ok(breaths.length>6&&feet.length>50&&new Set(foot.map(h=>h.sample)).size>=14)
 assert.ok(hits.filter(h=>h.kind==='scuff').every(h=>h.turf===!sand))
 const last=new Map<number,number>()
 for(const h of foot){
  assert.ok(h.tick-(last.get(h.sample)??-Infinity)>90)
  last.set(h.sample,h.tick)
 }
 runs.push(feet)
 if(process.env.MIX){
  mkdirSync(process.env.MIX,{recursive:true})
  writeFileSync(process.env.MIX+'/'+(sand?'sand':'grass')+'.json',JSON.stringify({hits,feet,breaths}))
 }
 console.log(sand?'Sand':'Turf',feet.length,'contacts',breaths.length,'breaths',new Set(foot.map(h=>h.sample)).size,'takes')
 fx.clear()
 const data=JSON.parse(readFileSync('tests/traces/contact.json','utf8'))
 data.c=c
 const r=new Run(wasm,c,0,data.help,0,0,data)
 while(!r.finished&&r.s[0]<data.ticks){
  r.step(empty(),e=>fx.event(e,c,r.s))
  fx.step(c,r.s)
 }
 const pole=fx.hits.find(h=>h.kind==='pole')!
 assert.ok(pole&&pole.tick===1321)
 poles.push(pole)
 console.log('Pole',pole.tick,pole.level)
}
assert.deepEqual(runs[0],runs[1])
assert.ok(poles[1].level<poles[0].level&&poles[1].rate<poles[0].rate)

// In a steady gallop every foot can carry weight or roll through.
// Preserve the onset and take across seeks and distribute the load
// within each stride without pumping the overall level.
for(const sand of [false,true]){
 const c=visit(schooling,6,1,sand),compact=visit(schooling,6,2,sand)
 const sim=new Sim(wasm,{...c,g:c.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]})),spawn:[0,-48],yaw:0},1)
 const fx=new Impacts(),s=sim.state
 const feet:Hit[]=[],strides:number[]=[]
 for(let i=0;i<1280;i++){
  const cmd=empty()
  cmd[1]=1
  if(i<3)cmd[5]=1
  sim.step(cmd,e=>{
   const start=fx.hits.length
   fx.event(e,c,s)
   if(e.type!==1||e.tick<320)return
   const h=fx.hits[start],cold=new Impacts(),other=new Impacts()
   cold.event(e,c,s)
   other.event(e,compact,s)
   assert.deepEqual(cold.hits[0],h)
   assert.equal(h.tick,e.tick)
   assert.equal(h.limb,e.limb)
   assert.equal(h.rate,other.hits[0].rate)
   assert.ok(e.limb%2?h.level>other.hits[0].level:h.level<other.hits[0].level)
   feet.push(h)
   if(e.limb===3&&feet.length>=4)strides.push(feet.slice(-4).reduce((sum,x)=>sum+x.level*x.level,0))
  })
 }
 assert.ok(strides.length>=14&&Math.max(...strides)<1.5*Math.min(...strides))
 for(let limb=0;limb<4;limb++){
  const steps=feet.filter(h=>h.limb===limb)
  assert.ok(steps.some(h=>h.rolling)&&steps.some(h=>!h.rolling))
 }
}

// A grass jump-off shares its course surface with the first round.
// Scuffs follow the actual loss of support.
for(const mode of [0,3])for(const sand of [false,true]){
 const c=visit(mode===3?coursesAt(0).find(track=>track.mode===3)!:schooling,0,0,sand),s=new Float32Array(160),fx=new Impacts()
 s[0]=200;s[4]=6;s[15]=1
 fx.event({tick:200,type:1,limb:0,index:0,value:6,plane:0,u:0,v:0},c,s)
 s[15]=0;s[0]+=17
 fx.step(c,s)
 const scuff=fx.hits.find(h=>h.kind==='scuff')!
 assert(scuff&&scuff.tick===217&&scuff.turf===!sand)
 for(const light of [false,true])for(let sample=0;sample<6;sample++){
  const a=bank({...scuff,light,sample})
  if(sand)continue
  const power=energy(a)
  assert(power>.1&&power<3)
  assert(energy(a.subarray(1200))/power<(light?.22:.12))
 }
}

// A brush and a softer onset must keep a single source on the contact
// tick. Render the gain automation against a minimal Web Audio clock.
const audio=new ArenaAudio()
for(const sand of [false,true])for(const gait of [1,2,3,4])for(const landing of [false,true]){
 const c=visit(schooling,0,0,sand),s=new Float32Array(160)
 s[0]=198;s[15]=15;s[6]=gait;s[4]=[0,1.5,3.3,5.1,7.86][gait]
 s[19]=landing?.81:-1
 for(let limb=0;limb<4;limb++){
  const e={type:1,tick:s[0],value:s[4],index:0,limb,u:3.2+.16*limb,v:-17,plane:0}
  const fx=new Impacts(),repeat=new Impacts()
  fx.event(e,c,s)
  repeat.event(e,c,s)
  const hit=fx.hits[0]
  assert.deepEqual(hit,repeat.hits[0])
  assert.equal(hit.kind,sand?'sand':'grass')
  assert.equal(hit.tick,s[0])
  const targets:number[][]=[],starts:number[]=[]
  const gain={value:0,setTargetAtTime:(...args:number[])=>targets.push(args)}
  const node={gain,pan:{value:0},playbackRate:{value:0},connect:(next:unknown)=>next,start:(at:number)=>starts.push(at)}
  const create=()=>node
  audio.strike({createBufferSource:create,createGain:create,createStereoPanner:create} as unknown as BaseAudioContext,hit,{} as AudioBuffer,3.7,node as unknown as AudioNode)
  assert.deepEqual(starts,[3.7])
  if(landing||gait>=3){
   assert.equal(hit.yielding,undefined)
   assert.deepEqual(targets,[])
   assert.equal(gain.value,hit.level)
  }else{
   assert(gain.value>0&&gain.value<hit.level)
   assert.equal(targets.length,2)
   const [soft,tail]=targets
   assert(soft[0]>hit.level&&soft[0]<2.17*hit.level)
   assert(soft[1]===3.7&&tail[1]>soft[1]&&tail[1]<3.77)
   assert(soft[2]>tail[2]&&tail[2]>0)
   assert.equal(tail[0],hit.level)
  }
 }
}
