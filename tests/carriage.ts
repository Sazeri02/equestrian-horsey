import assert from 'node:assert/strict'
import {mounts} from '../content/circuit'
import {carriageOffset,flightJaw,rebalance,turnLift} from '../web/carriage'

const tau=2*Math.PI,zero={nod:0,jaw:0,yaw:0}
const signatures=new Set<string>(),bends=new Set<number>()
for(const [mount] of mounts.entries()){
 const get=(phase:number,arc=-1,landing=Infinity,bend=.8)=>carriageOffset(mount,phase,1,0,1,bend,arc,landing)
 const stride=[]
 for(let i=0;i<120;i++){
  const phase=tau*i/120
  const a=get(phase),b=get(phase+tau)
  assert.ok(Math.abs(a.nod-b.nod)<1e-12)
  assert.ok(Math.abs(a.nod)<.12&&Math.abs(a.jaw)<.13&&Math.abs(a.yaw)<.04)
  assert.equal(a.yaw+get(phase,-1,Infinity,-.8).yaw,0)
  assert.deepEqual(a,get(phase,0))
  assert.deepEqual(a,get(phase,-1,.42))
  for(const arc of [.232,.46,.88,1])assert.deepEqual(get(phase,arc),zero)
  assert.deepEqual(get(phase,-1,0),zero)
  assert.deepEqual(carriageOffset(mount,phase,0,1,0,.7,-1,Infinity),zero)
  if(!mount)assert.deepEqual(a,zero)
  stride.push(.19*Math.cos(phase-1.15)+a.nod)
 }
 bends.add(get(1).yaw)
 const range=Math.max(...stride)-Math.min(...stride)
 assert.ok(range>.29&&range<.49)
 signatures.add(range.toFixed(2))
}
assert.equal(signatures.size,mounts.length)
assert.equal(bends.size,mounts.length)
console.log('Distinct canter ranges and mirrored turns for',mounts.length,'mounts')

// Check that the first landing beat stays free and a short combination
// finishes resetting before a second takeoff at 0.60 s in Challenge.
const peaks=new Set<number>()
for(const [i] of mounts.entries())for(const related of [false,true]){
 const at=(t:number,speed=7,collect=0)=>rebalance(t,.92,6,speed,collect,related,i)
 const samples=Array.from({length:145},(_,j)=>at(j/120))
 assert.equal(at(Infinity),0)
 assert.equal(at(0),0)
 assert.equal(at(.11),0)
 assert.equal(at(related?.575:.95),0)
 const peak=Math.max(...samples)
 const tick=samples.indexOf(peak)
 assert(peak>.65&&peak<=1.06)
 assert(tick>=(related?40:70)&&tick<=(related?45:75))
 if(!related)peaks.add(peak)
 assert(at(tick/120,6)<peak&&at(tick/120,7,1)<peak)
 for(let j=1;j<samples.length;j++)assert(Math.abs(samples[j]-samples[j-1])<.071)
}
assert.equal(peaks.size,mounts.length)

// The pole may change width and the mount can change between rounds.
// Test each combination at twice the simulation frequency.
const folds=new Set<number>()
for(const [i] of mounts.entries()){
 const narrow=flightJaw(.47,i,0)
 folds.add(narrow)
 assert(flightJaw(.47,i,1.65)>narrow)
 for(const spread of [0,.45,1.1,1.75,3.25]){
  const peak=flightJaw(.47,i,spread)
  const at=(k:number)=>flightJaw(k/240,i,spread)
  let step=0
  for(let k=-1;k<=242;k++){
   const delta=at(k)-at(k-1)
   if(k/240<=.145||k/240>=.845)assert.equal(at(k),0)
   assert(at(k)>=0&&at(k)<=peak&&peak<.34)
   assert(k<=114?delta>=0:delta<=0)
   assert(Math.abs(delta)<.0074&&Math.abs(delta-step)<.0005)
   step=delta
  }
 }
}
assert.equal(folds.size,mounts.length)
console.log('Smooth poll rotation on both sides of the crest across',folds.size,'mounts')

// Both reins should see the same lift on mirrored bends. The trough of
// the stride rises more than the crest. Leave straight reaches alone.
for(let i=0;i<=120;i++){
 const beat=Math.cos(i*tau/120)
 const lift=(bend:number,speed=0,collect=0,cycle=1)=>turnLift(bend,beat,speed,collect,cycle,0)
 assert.equal(lift(0),0)
 assert.equal(lift(.22),0)
 assert.equal(lift(.8,0,0,0),0)
 assert.ok(lift(.8,1)<lift(.8)&&lift(.8,0,1)<lift(.8))
 for(let j=1;j<=100;j++){
  const a=lift(j/100),b=lift((j-1)/100)
  assert.equal(a,lift(-j/100))
  assert.ok(a>=b&&a-b<.003&&a<=.10701)
 }
}
assert.ok(turnLift(.78,-1,0,0,1,0)>2*turnLift(.78,1,0,0,1,0))

// Preserve the mean lift on Selene, with a smaller correction to her nod.
const turn=(mount:number,beat:number)=>turnLift(.8,beat,0,0,1,mount)
assert.ok(turn(3,-1)-turn(3,1)<.02)
for(const [i] of mounts.entries()){
 assert.ok(turn(i,-1)>turn(i,1))
 assert.ok(Math.abs(turn(i,-1)+turn(i,1)-.148)<1e-12)
}
