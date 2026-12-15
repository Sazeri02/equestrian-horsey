import {challenges} from '../content/challenge'
import {visit,stops} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'

import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {pursuit,chaseFrame} from '../web/pursuit'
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
// Reproject the four hoof anchors into the chasing view on the full
// Challenge route. The rider proxy is deliberately upright in flight.
for(const [i,c] of challenges.entries()){
 const course=visit(c,i,0,stops[i].sand)
 const test=new Run(mod,course,0,0)
 const zones=paceSections(c),camera=pursuit()
 let max=0,min=1,cut=0,maxPan=0,prevYaw=0,maxPull=0,prevBack=0,offAxis=0
 while(!test.finished&&test.s[0]<c.limit*132){
  const s=test.s,command=empty()
  command[6]=0
  if(s[0]<3)command[5]=1
  command[2]=Number(zones[test.j]===Pace.Extend)
  test.step(command)
  const f=camera(s,s[0]===1,false,16/9)
  const {back,height,drop,yaw}=chaseFrame(f,6.1,47,16/9)
  const pan=Math.atan2(f.look,back+2.5),tilt=Math.atan(drop*Math.cos(pan)/(back+2.5))
  const turn=angle(s[3]-yaw)
  function vertical(x:number,y:number,z:number){
   const d=back*Math.cos(pan)+x*Math.cos(turn-pan)-z*Math.sin(turn-pan)
   return .5+.5*Math.tan(Math.atan2(height-y,d)-tilt)/Math.tan(Math.PI*47/360)
  }
  const helmet=vertical(.12,s[17]+2.53,0)
  const feet=Math.max(...[48,52,56,60].map(j=>vertical(s[j],s[j+1],s[j+2])))
  if(s[0]>1){
   maxPan=Math.max(maxPan,Math.abs(angle(yaw+pan-prevYaw))*120*180/Math.PI)
   maxPull=Math.max(maxPull,Math.abs(back-prevBack)*120)
  }
  prevBack=back;prevYaw=yaw+pan
  min=Math.min(min,helmet);max=Math.max(max,feet)
  offAxis=Math.max(offAxis,Math.abs(turn)*180/Math.PI)
  if(feet>.97||helmet<.03)cut++
 }
 console.log(i,test.s[0],...[min,max,cut,maxPan,maxPull,offAxis].map(x=>+x.toFixed(4)))
 assert.equal(test.s[29],1)
 assert.equal(cut,0)
 assert.ok(min>.07&&max<.95)
 assert.ok(maxPull<.72&&maxPan<43&&offAxis<22)
 assert.equal(test.score,0)
}

for(const [d,fov,aspect] of [[4.8,47,16/9],[6.1,39,16/9],[6.1,47,.5]]){
 const s={yaw:1.3,look:1.15,inset:.27,h:.01}
 const a=chaseFrame(s,d,fov,aspect)
 assert.equal(a.yaw,s.yaw)
 assert.equal(a.back,d-.27)
 assert.equal(a.height,3.32+s.h)
}
const steady=chaseFrame({yaw:.4,look:0,inset:0,h:.18},6.1,47,16/9)
assert.deepEqual(steady,{back:6.1,height:3.5,drop:2.4,yaw:.4})
