import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {visit,coursesAt} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {PoseBuffer,foreCarry} from '../web/pose'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
// Follow the forward bearing point through the first three rails, with
// changes on the approach and on the landing stride. Extend Orion.
for(const mount of [0,1,2]){
 const c=visit(coursesAt(0)[3],0,mount,false),run=new Run(wasm,c,mount,0)
 const s=run.s,zones=paceSections(c),motion=new PoseBuffer()
 const samples=new Map<number,number>(),last:Vector3[]=[],speed:Vector3[]=[]
 let age=100,changes=0,held=0,carried=0,raw=0,shown=0,peak=0,bow=0
 for(let tick=1;tick<=1160;tick++){
  const cmd=empty();cmd[6]=0
  if(tick<=3)cmd[5]=1
  if([181,601,781,1000].includes(tick))cmd[5]=16
  cmd[2]=Number(mount===1?tick>406:zones[run.j]===Pace.Extend)
  motion.previous.set(s)
  age++
  run.step(cmd,e=>{if(e.type===13){age=0;changes++}})
  const dx=foreCarry(s),prior=foreCarry(motion.previous)
  if(dx){
   assert(age<8&&s[19]<0&&!(s[15]&10)&&s[53]>.06&&s[61]>.06)
   peak=Math.max(peak,dx);carried++
   if(!age||age===4)samples.set(tick,dx)
  }
  if(s[15]&10){assert.equal(dx,0);held++}
  if(dx||prior){
   const before=s.slice()
   for(const a of [0,.25,.5,.75,1]){
    const d=motion.sample(s,a)
    for(const j of [52,60]){
     assert.equal(d[j],Math.fround(motion.previous[j]+a*(s[j]-motion.previous[j])))
     const from=motion.previous[j]+prior,to=s[j]+dx
     bow=Math.max(bow,Math.abs(d[j]+foreCarry(d)-(from+a*(to-from))))
    }
   }
   assert.deepEqual(s,before)
  }
  // Measure the second difference in world space. Sampling just the
  // launch frame can miss a snap displaced to a neighbouring frame.
  for(const i of [1,3])for(const display of [0,1]){
   const k=2*i+display,j=48+4*i,flex=s[j+3]
   const x=s[j]+dx*display+.078*Math.cos(flex),z=s[j+2]
   const co=Math.cos(s[3]),si=Math.sin(s[3])
   const toe=new Vector3(s[1]+si*x+co*z,s[33]+s[j+1]-.078*Math.sin(flex),s[2]+co*x-si*z)
   if(last[k]){
    const v=toe.clone().sub(last[k])
    if(age<=9){
     const change=v.distanceTo(speed[k])
     if(display)shown=Math.max(shown,change)
     else raw=Math.max(raw,change)
    }
    speed[k]=v
   }
   last[k]=toe
  }
 }
 const replay=new Run(wasm,c,mount,0,0,0,run.finish())
 for(const [tick,dx] of [...samples].reverse()){
  replay.seek(tick);assert.equal(foreCarry(replay.s),dx)
 }
 console.log({mount,changes,held,carried,peak,raw,shown,bow})
 assert(changes>=3&&held>200&&carried>12&&peak<.1)
 assert(shown<.035&&shown<raw*.4&&bow<1e-6)
}

// A later request puts Orion’s change only four ticks from launch.
// Leave both shoes on the authored takeoff path throughout the tuck.
const fast=new Run(wasm,visit(coursesAt(0)[3],0,1,false),1,0)
let change=0,takeoff=0
for(let t=1;t<=490;t++){
 const cmd=empty();cmd[6]=0;cmd[2]=Number(t>406)
 if(t<=3)cmd[5]=1
 if(t===460)cmd[5]=16
 fast.step(cmd,e=>{
  if(e.type===13)change=t
  if(e.type===3)takeoff=t
 })
 assert.equal(foreCarry(fast.s),0)
}
assert.equal(change,479);assert.equal(takeoff,483)
