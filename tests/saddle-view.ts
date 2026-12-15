import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {saddleView} from '../web/saddle-view'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {coursesAt,visit,stops} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const p=new Vector3()
let max=0,step=0,frames=0,checks=0
for(const [site,stop] of stops.entries()){
 const c=visit(coursesAt(site)[3],site,0,stop.sand)
 const zones=paceSections(c),ride=new Run(wasm,c,0,0)
 const aim=(run:Run)=>saddleView(p,run.s[17],run.leanAt(),run.lookAt().head,false).look
 const targets=[aim(ride)]
 while(!ride.finished&&ride.s[0]<132*c.limit){
  const cmd=empty();cmd[6]=0
  if(ride.s[0]<3)cmd[5]=1
  cmd[2]=Number(zones[ride.j]===Pace.Extend)
  ride.step(cmd)
  const now=aim(ride)
  frames++
  step=Math.max(step,Math.abs(now-targets.at(-1)!))
  max=Math.max(max,Math.abs(now))
  targets.push(now)
 }
 const trace=ride.finish()
 assert.equal(trace.result.status,1)
 const replay=new Run(wasm,c,0,0,0,0,trace)
 replay.seek(trace.ticks)
 for(let t=trace.ticks;t>=0;t-=223){
  replay.seek(t);assert.equal(aim(replay),targets[t]);checks++
 }
}
for(let i=0;i<=100;i++){
 const h=.02*i
 p.set(.011*i,2.4+h+.24*Math.cos(i),Math.sin(i))
 const frame=saddleView(p,h,1,.4,false)
 assert(Math.abs(frame.forward-.26)<.107&&Math.abs(frame.side)<.112&&Math.abs(frame.up-2.29-.85*h)<.072)
 assert.deepEqual(saddleView(p,h,1,.4,true),{forward:.26,side:0,up:2.29+.85*h,look:0})
}
console.log({max,step,frames,checks})
assert(max>.55&&max<1.08&&step<.05)
