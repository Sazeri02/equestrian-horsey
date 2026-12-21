import type {Rails} from './rail-motion'
import {carriageHeight} from './carriage'
import {margin} from './verge'
import {breathing} from './coat'
import type {Gate,Course} from '../content/courses'
import type {RideEvent} from './sim'

export function water(g:Gate,c:Course){return c.mode===2&&(g.num===11||g.num===26)&&g.k}
export function wet(c:Course,x:number,v:number){
 return c.g.some(g=>(water(g,c)||g.k===2)&&Math.abs((x-g.p[0])*g.d[1]-(v-g.p[1])*g.d[0])<g.w*.5+(g.k===2?0:3)&&
 (x-g.p[0])*g.d[0]+(v-g.p[1])*g.d[1]>=0&&(x-g.p[0])*g.d[0]+(v-g.p[1])*g.d[1]< (g.k===2?g.l:14))
}
// The pole centre drops to one radius above the ground. The loss at first
// impact leaves enough energy for at most one audible rebound.
export function fall(g:Gate,plane:number){
 const rest=g.h-(!plane&&g.l?.11:0),height=Math.max(0,rest-.055)
 const impact=Math.sqrt(height/4.905),velocity=9.81*impact
 const rebound=velocity*.215
 return {rest,height,impact,velocity,rebound,end:impact+2*rebound/9.81}
}
export function polePose(f:ReturnType<typeof fall>,t:number){
 const drop=Math.min(f.height,4.905*t*t),after=t-f.impact
 const bounce=after<=0?0:Math.max(0,after*(f.rebound-4.905*after))
 return {y:f.rest-drop+bounce,tilt:Math.min(drop,f.height-drop)*.4,slide:.35*(1-Math.exp(-3*t))}
}
export const timbres=['grass','sand','earth','water','wood','cup','pole','scuff','leather','buckle','breath'] as const
export type Timbre=typeof timbres[number]
export type Hit={tick:number,kind:Timbre,level:number,sample:number,pan:number,limb:number,rate:number,light?:boolean,turf?:boolean,grassMix?:number,rolling?:boolean,yielding?:number}
type Listener={u:number,v:number,rightX:number,rightV:number}
export function space(l:Listener,x:number,v:number,near:boolean){
 const dx=x-l.u,dv=v-l.v,d=Math.hypot(dx,dv)
 return {gain:1/Math.hypot(1,Math.max(0,d-7)/(near?19:13)),
  pan:Math.min(1,Math.max(-1,(dx*l.rightX+dv*l.rightV)/Math.max(near?5:3,d)))*(near?.42:.82)}
}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
export const horizon=.096
// Fit a late batch into a bounded window. Keep offsets at full precision when
// the contacts fit. Never predict a contact that the simulation has yet to make.
export function offsets(batch:Hit[],tick:number){
 if(!batch.length)return []
 const first=batch[0].tick,span=(batch[batch.length-1].tick-first)/120
 const head=Math.max(0,.024-(tick-first)/120)
 const scale=span>horizon?horizon/span:1
 return batch.map(h=>head+(h.tick-first)/120*scale)
}
// Quarter steps across the metre where the worn line gives way to
// standing grass. Sample at the planted shoe, including for toe-off.
function pasture(c:Course,x:number,v:number){
 return c.mode===2?Math.round(4*margin(c)(x,v))/4:0
}
// Keep adjacent contacts and the next stride on different recordings.
// Distribute heavy and light takes across four sets. Shuffle the limbs
// within a set, advancing on the simulation clock so a seek needs no
// prior feet. Skip a set occasionally to break lock with a steady trot.
const hoofTakes=[6,11,9,12,13,10,1,14,0,8,7,3,5,4,15,2]
function hoofTake(tick:number,limb:number){
 // A 47-tick window is shorter than one gallop stride. An odd
 // multiplier permutes all four limbs without duplicating a take.
 const slot=Math.floor(tick/47),set=(slot+(slot>>3))&3
 const n=Math.imul(slot+17,2654435761),bits=Math.imul(n^(n>>>16),0x85ebca6b)
 const index=(limb*((bits>>>8)|1)+(bits>>>24))&3
 return hoofTakes[set*4+index]
}
export class Impacts{
 hits:Hit[]=[]
 private feet:(RideEvent|undefined)[]=[]
 private last=new Map<Timbre,number>()
 private air=0
 private touch=-Infinity
 private lastBreath=-Infinity
 private collection=false
 private listener?:Listener
 listen(l?:Listener){this.listener=l}
 clear(){this.feet=[];this.hits.length=0;this.last.clear();this.collection=false;this.air=0;this.touch=-Infinity;this.lastBreath=-Infinity}
 private add(kind:Timbre,s:Float32Array,x:number,v:number,level:number,limb=-1,speed=1,turf=false){
  const tick=s[0],hash=(Math.imul(tick+limb*13+17,2654435761)>>>0)
  const light=s[4]<3.85
  const count=kind==='breath'?4:kind==='grass'||kind==='earth'||kind==='sand'?16:6
  // Mix high and low bits. A steady cadence previously selected the
  // same few takes as the period and the variant count shared factors.
  const scheduled=kind==='grass'||kind==='sand'
  let sample=scheduled?hoofTake(tick,limb):((hash^(hash>>>16)^(hash>>>9))>>>0)%count
  const start=kind==='breath'&&!light&&hash%7===0?4:0
  if(!scheduled&&start+sample===this.last.get(kind))sample=(sample+1+(hash>>>5)%(count-1))%count
  sample+=start
  this.last.set(kind,sample)
  const point=this.listener||{u:s[1],v:s[2],rightX:Math.cos(s[3]),rightV:-Math.sin(s[3])}
  const {gain,pan}=space(point,x,v,limb>=0)
  this.hits.push({kind,tick,limb,pan,sample,light,turf,level:gain*level*(.948+.104*(hash&255)/255),rate:speed*(.975+.05*((hash>>>8)&255)/255)})
 }
 event(e:RideEvent,c:Course,s:Float32Array,horse=0){
  if(e.type===12)this.touch=e.tick
  if(e.type===1){
   if(!(s[15]&(1<<e.limb)))return
   this.feet[e.limb]=e
   const mix=pasture(c,e.u,e.v)
   const kind=wet(c,e.u,e.v)?'water':(c.mode===1||c.circuit?.sand)?'sand':c.mode===2&&mix<1?'earth':'grass'
   const landing=e.impression?.landing||s[19]>.7
   const speed=clamp(Math.abs(e.value)/9)
   // Separate a light walk from a driving hind foot and a receiving
   // forefoot. Retain the actual onset, even on a near-synchronous pair.
   const gallop=clamp((s[4]-4.1)/3.7),lead=(s[8]>0)===(e.limb>=2)
   const support=e.limb%2?1+.12*gallop*(lead?1:-1):.79+.15*speed
   // Weight transfers to the outside on a turn. The trailing hind
   // gathers under the body and the leading hind carries the push.
   // Preserve the exact tick and receiving load of the landing.
   const turn=Math.max(-1,Math.min(1,s[14]))
   const outside=(e.limb>=2?-1:1)*turn
   const push=e.limb%2?0:(lead?.082:-.111)
   const supportShift=landing?1:1+gallop*(push+.114*outside-.067*clamp(s[13]))
   const load=(.074+.143*speed)*(landing?1.59:1)*support*supportShift
   const fore=!!(e.limb%2)
   const pace=kind==='water'?.95+speed*.11:.85+speed*.11+(fore?.029:-.046)+(lead?.013:-.013)
   // Neighbouring contacts sample similar firmness. Two scales in
   // course coordinates avoid a fixed timbre at steady stride length.
   const firm=.57*Math.sin(1.73*e.u+.91*e.v)+.43*Math.sin(4.27*e.u-3.81*e.v)
   const change=(kind==='sand'?.52:kind==='water'?0:1)*firm
   this.add(kind,s,e.u,e.v,load*(kind==='water'?1:.81+.12*speed)*(1+.092*change),e.limb,
    pace-(landing?.085:0)+.048*change-.017*outside*gallop)
   const foot=this.hits[this.hits.length-1]
   if(kind==='earth'&&mix>0)foot.grassMix=mix
   const softGround=kind==='earth'?mix:kind==='water'?0:1
   if(!landing&&softGround&&(s[6]===1||s[6]===2)){
    // A trotting diagonal takes weight together, but each hoof lands
    // on a different patch. At a walk the load passes one foot at a time.
    const ground=.59*Math.sin(.62*s[1]+1.33*s[2])+.41*Math.sin(3.07*s[1]-2.02*s[2])
    const share=s[6]===2?.46:.28
    const bearing=share*ground+(1-share)*firm
    // Restore the half decibel lost as the heel settles. Fade the
    // response across the grass at the edge of a packed track.
    foot.level*=(1+.06*softGround)*Math.sqrt(1+.81*bearing*softGround)
    foot.yielding=softGround*clamp((fore?.56:.68)+(s[6]===1?.06:-.06)-.36*firm)
   }
   if(!landing&&s[6]>=3&&kind!=='water'){
    // Sample the ground beneath the start of this stride. In a straight
    // run all four feet share a patch, even after a seek. As the horse
    // reaches lower more of the load comes onto the receiving forefoot.
    const travel=s[9]*s[7],u=s[1]-travel*Math.sin(s[3]),v=s[2]-travel*Math.cos(s[3])
    const balance=.37*Math.sin(.79*u+.63*v)-2.4*carriageHeight(c.circuit?.mount??horse)-.11*clamp(s[13])
    // The leading hind pushes into the receiving fore. At a canter they
    // share a beat. As they separate the weight can fall on either shoe
    // of each pair, depending on the give along that stretch of ground.
    const split=s[6]===4,drive=fore!==lead
    const patch=fore?Math.sin(.67*u+.87*v):Math.sin(1.67*u-1.93*v)
    const grip=split?Math.min(.73,.24+.78*patch):.18
    const bearing=(1+(fore?1:-1)*balance)*(1+(drive?1:-1)*grip)
    const spread=split?(lead?.96:1.16):1
    foot.level*=1+gallop*(spread*Math.sqrt(bearing)-1)
    if(split&&bearing<.8&&(kind==='grass'||kind==='sand'))foot.rolling=true
   }
   if(e.limb===1||landing)this.add('leather',s,s[1],s[2],load*.084,e.limb)
   if(e.limb===3&&s[6]>=2)this.add('buckle',s,s[1],s[2],.0021,e.limb)
  }else if(e.type===5){
   const g=c.g[e.index],d=e.plane?g.l:0,x=g.p[0]+g.d[0]*d,v=g.p[1]+g.d[1]*d
   this.add('wood',s,x,v,.09+.19*clamp(e.value/.065))
   if(s[64+e.index]===(e.plane?e.tick:-e.tick))this.add('cup',s,x,v,.154)
  }
 }
 step(c:Course,s:Float32Array,rails?:Rails){
  // Trigger on the same descending breath as the rib cage. A seek
  // starts with an empty history, so it cannot emit a partial breath.
  const air=breathing(s[0]/120,s[7],s[4])
  if(this.air>=.35&&air<.35&&s[0]-this.lastBreath>=47){
   const work=clamp((s[4]-1)/8)
   // Keep the exhale locked to the falling rib cage, but vary the
   // pressure across consecutive strides. A tucked head over a rail
   // damps the puff, with a stronger release on the recovery stride.
   const t=s[0]/120
   const cycle=.51*Math.sin(2.38*t+.52*Math.sin(1.63*t))+.33*Math.cos(4.81*t+.17)+.16*Math.sin(8.22*t)
   const airTime=s[19]>=0
   const landing=airTime?0:clamp(1-(s[0]-this.touch)/62)
   const pressure=.84+.31*cycle+.29*landing-(airTime?.24:0)
   const pitch=.89+.264*work+.057*Math.sin(3.56*t)+.038*cycle
   this.add('breath',s,s[1]+1.3*Math.sin(s[3]),s[2]+1.3*Math.cos(s[3]),(.016+.021*work)*pressure,-1,pitch)
   this.lastBreath=s[0]
  }
  this.air=air
  if(!this.collection&&s[13]>.27)this.add('leather',s,s[1],s[2],.083,0,.84)
  this.collection=s[13]>.19
  for(let i=0;i<4;i++){
   const e=this.feet[i]
   if(!e||s[15]&(1<<i))continue
   this.feet[i]=undefined
   // Release noise follows actual support loss. Steering and hind propulsion
   // are proxies for disturbed surface, not a measurement of hoof sliding.
   if(wet(c,e.u,e.v))continue
   const force=clamp(Math.abs(s[14])*.54+Math.abs(s[4])*(i%2?.027:.076))
   if(force>.09){
    const sand=c.mode===1||c.circuit?.sand
    const mix=pasture(c,e.u,e.v)
    // At low speed the hoof rolls off its toe and brushes loose
    // material even with very little drive. Ease out on tight turns.
    const turf=c.mode===0||c.mode===3?1:mix
    const low=!e.impression?.landing&&(s[6]===1||s[6]===2)
    const brush=low?clamp((force-.09)*32)*(1-force)*(sand?.35:.75*turf):0
    this.add('scuff',s,e.u,e.v,(force+brush)*(sand?.059:.031),i,sand?.78:1.08,!sand&&turf===1)
    if(!sand&&mix>0&&mix<1)this.hits[this.hits.length-1].grassMix=mix
   }
  }
  if(c.mode===1||c.mode===2)return
  for(let i=0;i<c.g.length;i++){
   const t=s[64+i],age=s[0]-Math.abs(t)
   if(!t||age<1||age>120)continue
   const g=c.g[i],p=t>0?1:0
   const motion=rails?.get(t)
   if(motion){
    const sand=c.circuit?.sand
    for(const hit of motion.sounds)if(hit.age===age){
     const d=(p?g.l:0)+hit.advance
     const x=g.p[0]+g.d[0]*d+g.d[1]*hit.across
     const v=g.p[1]+g.d[1]*d-g.d[0]*hit.across
     this.add('pole',s,x,v,.077*hit.speed*(sand?.74:1),-1,(hit===motion.sounds[0]?1:1.13)*(sand?.89:1))
    }
    continue
   }
   const f=fall(g,p)
   const first=age===Math.ceil(f.impact*120)
   if(!first&&!(age===Math.ceil(f.end*120)&&f.rebound>.79))continue
   const d=(p?g.l:0)+polePose(f,age/120).slide
   const sand=c.circuit?.sand
   const level=(first?.077*f.velocity:.092*f.rebound)*(sand?.74:1)
   this.add('pole',s,g.p[0]+g.d[0]*d,g.p[1]+g.d[1]*d,level,-1,(first?1:1.13)*(sand?.89:1))
  }
 }
}

// The audio device can fall behind wall time under load. Follow
// its measured rate to keep receiving beats evenly spaced instead
// of resetting the whole lead every time the two clocks drift apart.
export class FootClock{
 private latest=-Infinity
 private lastTick=0
 private anchor=0
 private stamp=0
 private rate=1
 reset(){this.latest=-Infinity;this.rate=1}
 times(list:Hit[],tick:number,now:number){
  if(!list.length)return []
  if(this.latest===-Infinity){
   this.anchor=tick
   this.stamp=now
  }else if(tick-this.anchor>=45){
   const elapsed=(tick-this.anchor)/120
   const observed=Math.min(1.03,Math.max(.82,(now-this.stamp)/elapsed))
   this.rate+=.48*(observed-this.rate)
   this.anchor=tick
   this.stamp=now
  }
  const first=list[0].tick,last=list[list.length-1].tick
  const span=(last-first)*this.rate/120
  const due=.024-(tick-first)*this.rate/120
  const gap=(first-this.lastTick)*this.rate/120
  const ideal=this.latest-now+gap
  // Small corrections across several hits preserve the accent on
  // short pairs. Keep the original lead for an on-time device.
  const trim=Math.max(-.012,Math.min(.012,(due-ideal)*.06))
  const target=Number.isFinite(ideal)?ideal+trim:due
  const head=Math.min(horizon,Math.max(.003,this.latest-now+.0005,Math.min(horizon-span,target)))
  const scale=span>0?Math.min(1,(horizon-head)/span):1
  const schedule=list.map(h=>now+head+(h.tick-first)*this.rate*scale/120)
  this.latest=schedule[schedule.length-1]
  this.lastTick=last
  return schedule
 }
}

// Anchor successive frames on the audio clock. A long display stall may
// leave a previous batch pending. Never let later contacts overtake it.
export class BeatClock{
 private epoch?:number
 private latest=-Infinity
 reset(){this.epoch=undefined;this.latest=-Infinity}
 times(list:Hit[],tick:number,now:number){
  if(!list.length)return []
  const delta=offsets(list,tick),span=delta[delta.length-1]-delta[0]
  const first=list[0].tick/120
  this.epoch??=now+.024-tick/120
  let head=this.epoch+first-now
  if(head<.003||head+span>horizon){
   head=Math.max(.003,delta[0]);this.epoch=now+.024-tick/120
  }
  head=Math.min(horizon,Math.max(this.latest-now+.0005,head))
  const scale=span>0?Math.min(1,(horizon-head)/span):1
  const schedule=delta.map(d=>now+head+(d-delta[0])*scale)
  this.latest=schedule[schedule.length-1]
  return schedule
 }
}

// Let a delayed breath or tack sound catch up on its own. Only the
// actual foot contacts should influence the spacing of a diagonal.
export class RideClock{
 private feet=new FootClock()
 private effects=new BeatClock()
 reset(){this.feet.reset();this.effects.reset()}
 times(list:Hit[],tick:number,now:number){
  const feet:Hit[]=[],effects:Hit[]=[]
  const contact=(h:Hit)=>h.kind==='grass'||h.kind==='earth'||h.kind==='sand'||h.kind==='water'
  for(const h of list){
   if(contact(h))feet.push(h)
   else effects.push(h)
  }
  const strikes=this.feet.times(feet,tick,now),other=this.effects.times(effects,tick,now)
  let i=0,j=0
  return list.map(h=>contact(h)?strikes[i++]:other[j++])
 }
}
