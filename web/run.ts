import {Rails} from './rail-motion'
import {newPlant,plantStep,plantAt,type Plant} from './plant'
import {aim,newSight,trackSight,type Sight} from './sight'
import type {Impression} from './footing'
import {Course,suggested} from '../content/courses'
import {Sim,currentRevision,Controls,RideEvent,empty,hash,nearest,followLine} from './sim'
import {Judge} from './dressage'
import {Ride} from './vault'
import {clip} from './mesh'
import {eventKey,reduceSheet} from './judging'
export type Snapshot={plant:Plant,travel:number,advance:number,state:Uint8Array,move:number,judge?:object,prepared:number,lean:[number,number,number],sight:Sight}
export class Run{
 line?:[number,number][];sim:Sim;judge?:Judge;rec:Ride;j=0;snaps:Snapshot[]=[];cursor=0;active:Controls=empty();replaying=false;follow=false;attempt=0
 constructor(wasm:WebAssembly.Module,public course:Course,horse:number,help:number,fatigue=0,start=0,ride?:Ride){
  this.sim=new Sim(wasm,course,horse,start,fatigue,ride?.version??currentRevision)
  if(course.mode===1)this.judge=new Judge(course.id,ride?ride.choreography??1:2)
  this.follow=help===0&&!this.judge
  this.rec=ride||{id:Date.now().toString(36),c:course,horse,help,version:currentRevision,choreography:2,hash:hash(course),fatigue,start,steps:[],marks:[],events:[],result:{time:0,score:0,status:0},time:Date.now(),ticks:0,follow:this.follow}
  this.replaying=!!ride;this.checkpoint()
 }
 // Transient view data. Replaying from a checkpoint may visit a tick
 // many times. Keep one ordered contact stream outside the score file.
 // How much of the rider’s preparation actually happened on the ground.
 // A late button press can trigger takeoff with no preceding gather.
 // Carry that fraction into flight and store it with the seek checkpoint.
 prepared=0
 // Two short responses at the 120 Hz simulation cadence. The horse's
 // lean follows the turn without changing the actual path or foot anchors.
 // Save both stages and the prior output so seeking can also interpolate.
 readonly rails=new Rails()
 private plant=newPlant()
 shoesAt(s=this.s){return plantAt(this.plant,clip(this.s[0]-s[0]))}
 private demand=0
 private tilt=0
 private previousTilt=0
 leanAt(s=this.s){
  const lag=clip(this.s[0]-s[0])
  return this.tilt+(this.previousTilt-this.tilt)*lag
 }
 // Signed travel for the tracking shot on the arena screen. Leave the
 // competition state and saved ride format alone. Rebuild on replay.
 private travel=0
 private advance=0
 travelAt(s=this.s){
  return this.travel-clip(this.s[0]-s[0])*this.advance
 }
 private sight=newSight()
 lookAt(s=this.s){
  const lag=clip(this.s[0]-s[0]),a=this.sight
  return {eye:a[0]+lag*(a[3]-a[0]),head:a[2]+lag*(a[4]-a[2])}
 }
 private collected=0
 private contacts:Impression[]=[]
 private planted:(Impression|undefined)[]=[]
 restoreFooting(press:(m:Impression)=>void){
  for(const m of this.contacts){
   if(m.tick>this.s[0])break
   press(m)
  }
 }
 get s(){return this.sim.state}
 // Use the event record so a seek into a recovery looks the same
 // as a continuous pass over the fence, even at fractional ticks.
 landingAt(s=this.s){
  return s[19]<0?this.sinceTouchdown(s):Infinity
 }
 // An unprepared second takeoff may interrupt the previous recovery.
 // Keep that clock for the rider only. A replay can already contain
 // the next contact event, even when displaying the last airborne tick.
 sinceTouchdown(s=this.s){
  if(s[43]>0){
   const events=this.rec.events
   for(let i=events.length-1;i>=0;i--){
    const e=events[i]
    if(e.type===12&&s[0]>=e.tick-(s[19]<0?1:0))return Math.max(0,(s[0]-e.tick)/120)
   }
  }
  return Infinity
 }
 get finished(){return !!(this.s[29]||this.judge?.done)}
 get score(){return this.judge?this.judge.score:this.s[27]}
 get path(){return this.line||this.judge?.m?.path||suggested(this.course,!!this.rec.wide)}
 checkpoint(){
  const state=this.sim.snapshot(),move=this.replaying?this.cursor:this.rec.steps.length
  let judge
  if(this.judge){let {moves,...rest}=this.judge;judge=structuredClone(rest)}
  this.snaps[this.s[0]/240]={plant:structuredClone(this.plant),travel:this.travel,advance:this.advance,state,move,judge,prepared:this.prepared,lean:[this.demand,this.tilt,this.previousTilt],sight:[...this.sight]}
 }
 seek(tick:number){
  tick=clip(Math.round(tick),0,this.rec.ticks)
  let k=Math.floor(tick/240);while(!this.snaps[k]&&k>0)k--
  const item=this.snaps[k]
  this.plant=structuredClone(item.plant)
  this.travel=item.travel;this.advance=item.advance
  this.sim.restore(item.state);this.cursor=item.move;this.prepared=item.prepared
  ;[this.demand,this.tilt,this.previousTilt]=item.lean
  this.sight=[...item.sight]
  if(this.judge)Object.assign(this.judge,structuredClone(item.judge))
  this.active=this.rec.steps[this.cursor-1]?.input||empty()
  while(this.s[0]<tick&&!this.finished)this.step(empty())
 }
 step(cmd:Controls,onEvent?:(e:RideEvent)=>void){
  if(this.finished)return
  const s=this.s,judge=this.judge,rec=this.rec
  if(this.replaying){
   if(rec.steps[this.cursor]?.tick===s[0]+1)this.active=rec.steps[this.cursor++].input
   cmd=this.active
  }else{
   if(!judge)this.j=nearest(this.path,s[1],s[2],this.j)
   if(this.follow&&Math.abs(cmd[0])<.05&&this.path.length>1){
    cmd[0]=Math.round(followLine(s,this.path,judge?judge.j:this.j)*1000)/1000
   }
   const prev=rec.steps.at(-1)
   if(!prev||cmd.some((v,j)=>v!==prev.input[j]))rec.steps.push({tick:s[0]+1,input:[...cmd]})
   if(this.follow)rec.follow=true
  }
  const x=s[1],v=s[2],mask=s[15],heading=s[3]
  this.rails.before(s)
  this.sim.step(cmd,e=>{
   if(e.type===5)this.rails.strike(s,this.course,e)
   if(e.type===1&&this.course.mode!==2){
    judge?.onStep(e.limb,e.tick,s[10])
    if(e.tick>this.collected){
     const m:Impression={x:e.u,v:e.v,dir:s[3],tick:e.tick,limb:e.limb,speed:e.value}
     if(!judge){
      m.landing=!!(e.limb%2)&&(s[19]>.69||this.landingAt()<.16)
      this.planted[e.limb]=m
     }
     this.contacts.push(m);e.impression=m
    }else{
     for(let j=this.contacts.length-1;j>=0&&this.contacts[j].tick>=e.tick;j--){
      const m=this.contacts[j]
      if(m.tick===e.tick&&m.limb===e.limb){e.impression=m;break}
     }
    }
   }
   if(judge&&e.type===13)judge.changes++
   if(!this.replaying&&e.type!==1){
    if(e.type===3||e.type===7)this.attempt++
    e.id=eventKey(e);e.attempt=this.attempt
    if([9,11].includes(e.type)){e.elapsed=s[26];e.status=s[29]}
    if([3,7].includes(e.type)){
     e.approach=[s[4],s[11],s[21],s[22],s[44],s[8],s[9]]
     if(e.type===7){
      const g=this.course.g[e.index]
      e.decision=s[4]<(g.k===2?5.25:4.03)?'pace':Math.abs(s[22])>g.w*.5-.17?'line':Math.cos(s[3])*g.d[1]+Math.sin(s[3])*g.d[0]<.775?'angle':'request'
     }
    }
    if(e.type===4&&this.course.mode===2)e.workload=s[12]
    rec.events.push(e)
   }
   onEvent?.(e)
  })
  plantStep(this.plant,mask,s[15],s[3]-heading)
  this.advance=(s[1]-x)*Math.sin(s[3])+(s[2]-v)*Math.cos(s[3])
  this.travel+=this.advance
  trackSight(this.sight,aim(this.course,s))
  this.previousTilt=this.tilt
  this.demand+=.38*(s[32]-this.demand)
  this.tilt+=.38*(this.demand-this.tilt)
  if(s[19]<0)this.prepared=Math.max(this.prepared-.08,Math.min(this.prepared+.08,s[36]))
  if(this.course.mode!==2&&s[0]>this.collected){
   if(!judge)for(let i=0;i<4;i++){
    const m=this.planted[i]
    if(m&&!(s[15]&(1<<i))){
     m.off=s[0];m.releaseDir=s[3];this.planted[i]=undefined
    }
   }
   this.collected=s[0]
  }
  if(judge)judge.update(s,!!(cmd[5]&8),!!(cmd[5]&128))
  if(s[0]%240===0)this.checkpoint()
 }
 finish(status=0){
  const r=this.rec
  if(this.replaying||r.result.status)return r
  r.ticks=this.s[0];r.marks=this.judge?.marks||[]
  if(status||this.judge?.done){
   const end:RideEvent={type:status===6?17:status===7?18:19,index:-1,limb:-1,plane:-1,u:this.s[1],v:this.s[2],tick:r.ticks,value:this.score,elapsed:this.s[26],status:status||1}
   end.id=eventKey(end);r.events.push(end)
  }
  const sheet=reduceSheet(r.events,r.marks,!!this.judge)
  r.result=sheet.result
  return r
 }
}
