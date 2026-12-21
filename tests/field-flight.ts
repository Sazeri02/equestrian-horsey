// Use an independent double precision ballistic solution in the course's
// world coordinates, including the drop to the receiving slope. State[17]
// is the flight reference, while state[16] also blends the takeoff pose.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {terrain,xc} from '../content/courses'
import {Sim,empty} from '../web/sim'
import {Run} from '../web/run'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const prior=new Sim(wasm,xc,0,0,0,19)
const current=new Sim(wasm,xc,0,0,0,20)
assert.equal(current.snapshot().length,prior.snapshot().length+8)
const invalid=current.snapshot()
new DataView(invalid.buffer).setFloat32(invalid.byteLength-4,NaN,true)
assert.throws(()=>current.restore(invalid),/Incompatible ride/)
for(const id of ['xc','return']){
 const saved=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 const runs=[19,20].map(version=>new Run(wasm,xc,0,saved.help,0,0,{...saved,c:xc,version}))
 const [past,run]=runs,s=run.s
 let origin=0,rise=0,velocity=0,launch=0,up=0,down=0,landings=0,samples=0
 let oldError=0,error=0,poseError=0,maxRise=0,minRise=0,apex=0,descent=0
 const probes:{tick:number,state:Float32Array}[]=[]
 while(!run.finished&&s[0]<saved.ticks){
  const x=s[1],v=s[2],ground=s[33],air=s[19]
  run.step(empty());past.step(empty())
  assert.equal(s[0],past.s[0])
  assert.equal(s[19],past.s[19])
  assert.equal(s[27],past.s[27])
  if(air<0&&s[19]>=0){
   origin=ground
   const range=s[42]*s[43]
   rise=terrain(x+range*Math.sin(s[3]),v+range*Math.cos(s[3]))-ground
   velocity=rise/s[43]+9.81*s[43]/2
   launch=s[0]-1
   if(rise>0)up++
   else down++
   minRise=Math.min(minRise,rise);maxRise=Math.max(maxRise,rise)
  }
  if(s[19]>=0){
   const t=(s[0]-launch)/120
   const predicted=origin+velocity*t-4.905*t*t
   error=Math.max(error,Math.abs(s[33]+s[17]-predicted))
   if(t>.15)poseError=Math.max(poseError,Math.abs(s[33]+s[16]-predicted))
   oldError=Math.max(oldError,Math.abs(s[33]+past.s[17]-predicted))
   if(air<.5&&s[19]>=.5){apex++;probes.push({tick:s[0],state:s.slice()})}
   if(air<.81&&s[19]>=.81)descent++
   samples++
  }
  if(air>=0&&s[19]<0){
   assert.equal(s[17],0)
   assert.equal(s[16],0)
   landings++
  }
 }
 console.log({id,up,down,landings,samples,oldError,error,poseError,minRise,maxRise})
 assert.equal(landings,35)
 assert.equal(apex,landings);assert.equal(descent,landings)
 assert.ok(up>0&&down>0&&oldError>.006&&error<.0001&&poseError<.0001)
 for(const {tick,state} of probes.reverse()){
  run.seek(tick)
  assert.deepEqual(s,state)
  // A native checkpoint taken above the fence must retain both heights.
  const mid=run.sim.snapshot()
  run.step(empty())
  const next=run.s.slice()
  const copy=new Sim(wasm,xc,0,0,0,20)
  copy.restore(mid)
  const input=saved.steps.findLast((q:{tick:number})=>q.tick<=tick+1)?.input||empty()
  copy.step(input,()=>{})
  assert.deepEqual(copy.state,next)
 }
}
