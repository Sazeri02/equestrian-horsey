import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {pursuit} from '../web/pursuit'
import {Run} from '../web/run'
import {angle,empty} from '../web/sim'
import {schooling} from '../content/courses'
const mod=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const rec=JSON.parse(readFileSync('tests/traces/school.json','utf-8'))
rec.c=schooling
const run=new Run(mod,schooling,0,0,0,0,rec)
const video=[pursuit(),pursuit(),pursuit()]
let delta=0,lift=0,look=0,turn=0,events=0
for(let t=0;t<=rec.ticks;t++){
 if(t)run.step(empty())
 const s=run.s
 const a=video[0](s,t===0,false,16/9)
 assert.ok([a.h,a.yaw,a.look,a.inset].every(Number.isFinite))
 if(t%2===0)video[1](s,t===0,false,16/9)
 if(t%4===0){
  const b=video[2](s,t===0,false,16/9)
  delta=Math.max(delta,Math.abs(angle(a.yaw-b.yaw)))
  assert.deepEqual(b,video[2](s,false,false,16/9))
 }
 if(t===1930)assert.ok(a.look>.5&&a.yaw<s[3])
 if(t===3840)assert.ok(a.look<-.5)
 lift=Math.max(lift,a.h)
 look=Math.max(look,Math.abs(a.look))
 turn=Math.max(turn,Math.abs(angle(a.yaw-s[3])))
 if(run.landingAt()===0)events++
}
assert.ok(delta<.01)
assert.ok(lift<.25)
assert.equal(events,8)
assert.equal(run.score,0)
assert.equal(run.s[29],1)
for(const tick of [723,1293,723,755,730]){
 run.seek(tick)
 assert.equal(run.landingAt(),tick===1293?0:(tick-723)/120)
}
console.log({events,maxYawDifference30vs120Deg:delta*180/Math.PI,peakHeightMetres:lift,peakLookMetres:look,peakTrailDeg:turn*180/Math.PI})
