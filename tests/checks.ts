import {strict as ok} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty,hash} from '../web/sim'
import {create,advance,order,placeOf,teamSheet,programs,practice,pairs} from '../web/competition'
import {reduceSheet,overTime} from '../web/judging'
import {checked,fresh,type Ride} from '../web/vault'
import {schooling,intro,ring} from '../content/courses'
import {Judge} from '../web/dressage'
import {Input,defaults} from '../web/controls'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const archived=(r:Ride)=>checked({...fresh(),rides:[r]})
function ride(c=schooling,assist=0,lead=false,request=false){
 const run=new Run(wasm,c,0,assist)
 run.follow=true
 const contacts:Array<[number,number]>=[],s=run.s
 let last=-1
 while(!run.finished&&s[0]<15000){
  let cmd=empty()
  cmd[6]=assist
  if(s[0]<3||s[0]>1500&&s[5]<3)cmd[5]=1
  if(s[0]===5&&lead)cmd[5]|=16
  if(request&&s[20]>0&&s[21]<(s[20]===2?7.55:5.4)&&last!==s[20]){last=s[20];cmd[5]|=8}
  run.step(cmd,e=>{if(e.type===1&&e.limb%2)contacts.push([e.tick,e.limb])})
 }
 const rec=run.finish()
 ok.ok(rec.result.status)
 ok.equal(rec.result.status,s[29])
 ok.equal(rec.result.time,s[26])
 ok.ok(Math.abs(rec.result.score-s[27])<.0001)
 ok.equal(run.finish(),rec)
 const sum=reduceSheet(rec.events,rec.marks)
 ok.deepEqual(reduceSheet(rec.events.concat(rec.events),rec.marks),sum)
 ok.equal(new Set(rec.events.map(e=>e.id)).size,rec.events.length)
 ok.deepEqual(archived(rec).rides[0].result,rec.result)
 return {rec,contacts}
}
for(const left of [false,true]){
 const {rec,contacts}=ride(intro,0,left)
 const land=rec.events.find(e=>e.type===12)!.tick
 const legs=contacts.filter(([tick])=>tick>=land-12&&tick<=land+8)
 ok.equal(legs.length,2,'Forefeet contact once on landing')
 ok.deepEqual(legs.map(a=>a[1]),left?[3,1]:[1,3])
 ok.ok(legs[0][0]<legs[1][0],'First support precedes leading forefoot')
 console.log('Forefoot contacts',left?'left lead':'right lead',legs)
}
let {rec}=ride(schooling,1,false,true)
ok.equal(rec.result.score,4)
const e=rec.events.find(e=>e.type===5)!
const replay=new Run(wasm,schooling,0,1,0,0,rec)
replay.seek(e.tick+4)
const snap=replay.sim.snapshot()
ok.equal(replay.s[27],0)
replay.seek(e.tick+36);ok.equal(replay.s[27],4)
replay.seek(e.tick+4);ok.deepEqual(replay.sim.snapshot(),snap)
const bad=(mutate:(q:Ride)=>void)=>{const q=structuredClone(rec);mutate(q);ok.throws(()=>archived(q))}
bad(q=>q.steps[0].tick=3);bad(q=>q.steps[0].input[0]=NaN);bad(q=>q.result.score=8);bad(q=>q.events[0].index=62)
bad(q=>q.marks.push({} as any));bad(q=>q.c.g[2].h=0);bad(q=>q.start=-1)
const foreign=structuredClone(rec)
foreign.c.g[0].p[0]+=1e-13
foreign.hash=hash(foreign.c)
ok.notEqual(foreign.hash,rec.hash)
const normalized=archived(foreign)
ok.equal(normalized.rides[0].hash,rec.hash)
ok.equal(checked(normalized).rides[0].c,schooling)
bad(q=>{q.c.g[0].p[0]+=.001;q.hash=hash(q.c)})
bad(q=>{q.c.g[1].h+=.0001;q.hash=hash(q.c)})
bad(q=>{q.c.g[2].d[0]=.0001;q.hash=hash(q.c)})
bad(q=>{q.hash++})
console.log('Engine rounding normalized. Changed height, position, direction and digest rejected')
const q=structuredClone(rec);q.c.name='Wrong title';q.c.route=[]
ok.equal(archived(q).rides[0].c,schooling)
console.log('Round sheet rebuild, delayed fall, duplicate decisions, damaged saves and local course restoration passed')
for(const [secs,mode,want] of [[55,0,0],[55.01,0,1],[59,0,1],[59.01,0,2],[59.01,3,5],[601,2,6],[586.01,2,.4]]){
 ok.equal(overTime(secs,mode===2?586:55,mode),want)
}
const cut=create('short',0)
for(let r of cut.field){r.total=4;r.results.push({status:1,time:55,score:4})}
ok.equal(placeOf(cut,order(cut),cut.field[63]),1,'Equal final places')
cut.field[63].results[0].time=55.01;ok.equal(placeOf(cut,order(cut),cut.field[63]),72)
for(const id of ['team','event','jump','short','dress']){
 let campaign=create(id,1)
 advance(campaign,{status:6,score:0,time:9},0)
 ok.equal(campaign.reason,'Retired');ok.ok(campaign.ended)
 const copy=structuredClone(campaign)
 advance(campaign,{status:1,score:100,time:50},0)
 ok.deepEqual(campaign,copy)
 ok.deepEqual(checked({...fresh(),session:campaign}).session,campaign)
}
for(const id of ['team','event','jump','short','dress']){
 const s=create(id,0)
 let sealed=''
 for(let [i,c] of programs.find(p=>p.id===id)!.stages.entries()){
  advance(s,{status:1,time:c.mode===2?570:54,score:c.mode===1?90:0},.1)
  ok.deepEqual(checked({...fresh(),session:s}).session,s)
  if(id==='event'&&i===2){sealed=JSON.stringify(s.teams);ok.ok(s.teams.find(t=>t.team==='GRE')!.names.includes(pairs[0].name))}
  if(id==='event'&&i===3)ok.equal(JSON.stringify(s.teams),sealed)
  if(id==='dress'&&i===2)ok.equal(s.field.find(a=>a.player)!.total,90)
 }
 ok.ok(s.ended)
}
console.log('Tie places, overtime, retirement, sealed teams and a valid resume at every stage passed')
// Synthetic judges' fixtures isolate the centre hold, wrong lead and change counts.
const halt=new Judge('test'),s=new Float32Array(128)
s[11]=1;halt.index=1;s[2]=27
for(let n=0;n<400;n++){s[0]++;halt.update(s,true)}
ok.equal(halt.index,1)
s[2]=30
for(let n=0;n<270;n++){s[0]++;halt.update(s,true)}
s[4]=.1;s[0]++;halt.update(s,true);ok.equal(halt.hold,0)
s[4]=0
for(let n=0;n<360;n++){s[0]++;halt.update(s,true)}
ok.equal(halt.index,2,'Salute must follow a continuous hold')
function marked(wrong=false,changes=false){
 const j=new Judge('special')
 j.index=j.moves.findIndex(m=>changes?m.special===8:!!m.lead)
 const m=j.m
 j.changes=wrong?0:4
 for(let a=0;a<m.path.length&&!j.marks.length;a++){
  const p=m.path[a],b=m.path[a+1]||p
  s[0]+=18;s[1]=p[0];s[2]=p[1];s[3]=Math.atan2(b[0]-p[0],b[1]-p[1])
  s[6]=m.gait;s[8]=m.lead*(wrong?-1:1);j.update(s,false)
 }
 return j.marks[0].mark
}
ok.ok(marked()>marked(true),'Wrong lead deduction')
ok.ok(marked(false,true)>marked(true,true),'Missing flying changes')
console.log('Early halt, drift during salute, wrong lead and absent changes earned the expected deductions')
// A synthetic standard pad checks edge handling without claiming physical hardware coverage.
let pad:any={id:'Fixture',index:0,connected:true,buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]}
Object.defineProperty(navigator,'getGamepads',{value:()=>[pad],configurable:true})
let calls:string[]=[]
const input=new Input(defaults,a=>calls.push(a),()=>{})
function tap(i:number,ride=false){pad.buttons[i].pressed=true;input.poll(ride,.01);pad.buttons[i].pressed=false;input.poll(ride,.01)}
tap(13);tap(0);tap(12,true);tap(12,true);ok.equal(input.read(0)[5],1);ok.equal(input.read(0)[5],1)
pad=null;input.poll(true,.01);ok.deepEqual(calls,['downnav','enter','lost'])
console.log('Simulated standard controller navigation, two gait requests and disconnect passed')
// Enter B, reverse at E, then ride the full circuit. The return along the same
// arc should unwind the accumulated angle instead of earning a circle twice.
const circle=new Judge('test')
circle.index=circle.moves.findIndex(m=>m.name.includes('20 m circle'))
const startId=circle.index
const motion=new Float32Array(128);motion[6]=2;motion[11]=1
function tracePoint(t:number){
 motion[0]+=12;motion[1]=10*Math.cos(t);motion[2]=30+10*Math.sin(t);motion[3]=-t
 circle.update(motion,false)
}
for(let i=0;i<=100;i++)tracePoint(i*Math.PI/100)
for(let i=99;i>=0;i--)tracePoint(i*Math.PI/100)
ok.equal(circle.index,startId);ok.ok(Math.abs(circle.travel)<.001)
for(let i=0;i<=200&&circle.index===startId;i++)tracePoint(i*Math.PI/100)
ok.equal(circle.index,startId+1,'Full circle must advance after a reversed half')
ok.equal(new Judge('gp',1).moves.length,20,'Old GP recording uses original sheet')
ok.equal(new Judge('gp',2).moves.length,35,'Current GP sheet')
console.log('Reversed half-circle, full left circle and previous dressage choreography passed')

import {PoseBuffer} from '../web/pose'
const interpolator=new PoseBuffer(),before=interpolator.previous,now=new Float32Array(128)
before[0]=30;now[0]=31;before[3]=Math.PI-.05;now[3]=-Math.PI+.05
before[7]=.996;now[7]=.006;before[19]=now[19]=-1
before[48]=.7;now[48]=.65;now[15]=9;now[27]=4;now[64]=123
const keep=now.slice(),pose=interpolator.sample(now,.5)
ok.ok(Math.abs(pose[3]-Math.PI)<1e-6&&Math.abs(pose[7]-.001)<1e-6,'Yaw or phase wrap error')
ok.ok(Math.abs(pose[48]-.675)<.0001)
ok.deepEqual([pose[15],pose[27],pose[64]],[9,4,123])
ok.deepEqual(keep,now);interpolator.reset();ok.equal(interpolator.sample(now,0),now)
console.log('Wrapped half-frame pose, discrete support, scoring and seek reset passed')

// Takeoff must inherit the prepared side of the gait boundary. All
// scoring, support and jump records still come from the current state.
before[0]=30;before[7]=.996;before[19]=-1;before[36]=.988
now[19]=1/96;now[36]=0
const launched=now.slice()
for(const t of [0,.25,.5,.75]){
 const v=interpolator.sample(now,t)
 ok.ok(Math.abs(v[19]-t/96)<1e-7)
 ok.ok(Math.abs(v[7]-(.996+.01*t)%1)<1e-6)
 ok.equal(v[36],before[36])
 ok.deepEqual([v[15],v[27],v[64]],[9,4,123])
}
ok.equal(interpolator.sample(now,1),now)
ok.deepEqual(now,launched)
before.set(now);now[0]++;now[19]=-1;now[7]=.48
before[19]=.992
const landed=now.slice()
for(const t of [0,.25,.5,.75,.99999]){
 const v=interpolator.sample(now,t)
 ok.ok(Math.abs(v[19]-(.992+.008*t))<1e-7)
 ok.equal(v[7],before[7])
 ok.equal(v[15],now[15])
}
ok.equal(interpolator.sample(now,1),now)
ok.deepEqual(now,landed)
console.log('Wrapped takeoff, retained preparation, unmodified launch and fractional landing passed')
