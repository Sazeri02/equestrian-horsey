import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {PoseBuffer} from '../web/pose'
import {lightSeat} from '../web/back'
import {coursesAt,visit} from '../content/circuit'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const c=visit(coursesAt(0)[3],0,0,false)
// Isolate the second rail. A combination would automatically prepare
// the next element, masking a last-instant request from the player.
c.g=c.g.map((g,i)=>i===2?{...g,part:0}:g)
let peak=0,late=0
for(const ask of [4.5,3,2.84,2.8,2.7,2.64]){
 const r=new Run(wasm,c,0,0),motion=new PoseBuffer()
 let requested=false,launch=0
 for(let i=1;i<=840;i++){
  const cmd=empty()
  cmd[6]=i<600?0:2
  if(i<4)cmd[5]=1
  if(i>=600&&!requested&&r.s[20]>0&&r.s[21]<ask){cmd[5]|=8;requested=true}
  motion.previous.set(r.s)
  r.step(cmd,e=>{if(e.type===3&&i>=600)launch=i})
  if(launch!==i)continue
  const at=(s:Float32Array)=>lightSeat(r.sinceTouchdown(s),s[7]*Math.PI*2,1,0,s[13],r.prepared)
  const before=at(motion.previous)
  assert.equal(r.landingAt(),Infinity)
  if(!r.prepared){
   late++
   assert.ok(before-lightSeat(Infinity,motion.previous[7]*Math.PI*2,1,0,0,0)>.045)
  }
  for(let j=0;j<=16;j++){
   const pose=motion.sample(r.s,j/16)
   assert.equal(r.sinceTouchdown(pose),(pose[0]-630)/120)
   peak=Math.max(peak,Math.abs(at(pose)-before))
  }
 }
 assert.ok(launch>720&&launch<725)
 const replay=new Run(wasm,c,0,0,0,0,r.finish())
 for(const t of [launch+5,630,629,launch,launch-1]){
  replay.seek(t)
  assert.equal(replay.sinceTouchdown(),t<630?Infinity:(t-630)/120)
 }
}
assert.equal(late,2)
assert.ok(peak<.009)
assert.equal(lightSeat(Infinity,.43,0,0,0,0),0)
assert.ok(lightSeat(Infinity,.43,1,0,1,0)<.016)
assert.ok(lightSeat(Infinity,.43,1,1,0,0)<.025)
console.log({peak,late})
