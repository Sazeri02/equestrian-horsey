import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {visit,coursesAt} from '../content/circuit'
import {empty} from '../web/sim'
import {Run} from '../web/run'
import {paceSections,Pace} from '../content/pace'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const c=visit(coursesAt(0)[3],0,0,false)
const live=new Run(wasm,c,0,0),zones=paceSections(c)
const route=[0]
let d=0
while(!live.finished&&live.s[0]<120*c.limit){
 const cmd=empty();cmd[6]=0
 if(live.s[0]<3)cmd[5]=1
 cmd[2]=Number(zones[live.j]===Pace.Extend)
 const [tick,x,v]=live.s
 live.step(cmd)
 const s=live.s
 if(tick<120){
  const sample=s.slice()
  sample[0]-=.25
  assert(Math.abs(live.travelAt(sample)-.75*live.travelAt()-.25*route[tick])<1e-9)
 }
 d+=Math.hypot(s[1]-x,s[2]-v)
 route.push(live.travelAt())
}
const rec=live.finish()
assert.equal(rec.result.status,1)
assert.equal(rec.result.score,0)
assert(Math.abs(live.travelAt()-d)<.01&&d>900)
const replay=new Run(wasm,c,0,0,0,0,rec)
const probes=[rec.ticks,241,0,240,239,678,818,2240,9350,240,1634,1677,240,rec.ticks]
for(const tick of probes){
 replay.seek(tick)
 assert.equal(replay.travelAt(),route[tick])
 if(tick>0){
  const pose=replay.s.slice()
  pose[0]-=.5
  assert(Math.abs(replay.travelAt(pose)-.5*(route[tick]+route[tick-1]))<1e-9)
 }
}
console.log('Tracking distance, replay ticks and checkpoints',d,rec.ticks,probes.length)
