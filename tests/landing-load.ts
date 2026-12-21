import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Matrix4} from 'three'
import {arrivalSpeed,landmarks,receivingAngle,yieldPastern} from '../web/limb'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {terrain,xc} from '../content/courses'
import {visit,coursesAt} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const level=arrivalSpeed(.91,7,0)
for(const grade of [-.3,-.1,0,.23]){
 const speed=arrivalSpeed(.91,7,.01,x=>7.2+grade*x)
 assert.ok(Math.abs(speed-level/Math.hypot(1,grade))<1e-10)
}
assert.ok(arrivalSpeed(.91,7,0,x=>.003*x*x)>level)
assert.ok(arrivalSpeed(.91,7,0,x=>-.003*x*x)<level)
assert.equal(arrivalSpeed(.91,7,Infinity),0)
assert.ok(receivingAngle(.087,true,4.905*.96,6)>receivingAngle(.087,true,4.905*.79,6))
for(const field of [false,true]){
 const efforts=field?['xc','return']:Array.from({length:10},(_,i)=>String(i))
 let landings=0,fastest=0,at='',unloaded=0,shift=0,air=0
 const minimum=[Infinity,Infinity],maximum=[0,0]
 for(const id of efforts){
  const i=Number(id)||0,horse=i%3
  const course=field?xc:visit(coursesAt(i)[3],i,i%6,!!(i%2))
  const replay=field?JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8')):undefined
  const zones=field?[]:paceSections(course)
  const run=new Run(wasm,course,horse,0,0,0,replay?{...replay,c:course,version:20}:undefined)
  const s=run.s,pose=new Matrix4()
  let peak=[0,0],when=[0,0],previous=[0,0]
  while(!run.finished&&s[0]<(replay?.ticks??120*course.limit)){
   const cmd=empty()
   cmd[6]=0
   cmd[2]=Number(zones[run.j]===Pace.Extend)
   if(s[0]<3)cmd[5]=1
   if(i%2&&s[0]===180)cmd[5]=16
   run.step(cmd)
   const t=s[19]>=0?(s[19]-1)*s[43]:run.landingAt(s)
   if(t<=-.1||t>.23)continue
   const a=Math.sin(s[3]),b=Math.cos(s[3])
   const ground=(x:number,z:number)=>terrain(s[1]+x*a+z*b,s[2]+x*b-z*a)
   const velocity=arrivalSpeed(s[43],s[42],t,field?ground:undefined)
   for(let j=0;j<2;j++){
    const limb=(s[8]>0)===(j===1)?3:1,l=48+4*limb
    const clearance=s[l+1]+(field?s[33]-ground(s[l],s[l+2]):0)
    const angle=receivingAngle(t,j===1,velocity,s[42])
    pose.identity()
    yieldPastern(pose,true,0,clearance,1,s[4],s[l+3],angle)
    const ankle=landmarks(limb)[3],pivot=ankle.clone().set(.669,.078,ankle.z)
    const drop=1000*(ankle.y-ankle.applyMatrix4(pose).y)
    shift=Math.max(shift,pivot.distanceTo(pivot.clone().applyMatrix4(pose)))
    if(clearance>.045){air++;unloaded=Math.max(unloaded,drop)}
    if(drop>peak[j]){peak[j]=drop;when[j]=t}
    const step=Math.abs(previous[j]-drop)
    if(step>fastest){fastest=step;at=[id,s[0],limb,t,j,s[42],drop].join('/')}
    previous[j]=drop
   }
   if(t>.22){
    landings++
    for(let j=0;j<2;j++){
     minimum[j]=Math.min(minimum[j],peak[j])
     maximum[j]=Math.max(maximum[j],peak[j])
    }
    assert.ok(when[0]<when[1])
    peak=[0,0];when=[0,0];previous=[0,0]
   }
  }
 }
 console.log({field,landings,minimum,maximum,shift,fastest,at,unloaded,air})
 assert.equal(landings,field?70:216)
 assert.ok(air>3000&&fastest<3)
 assert.ok(minimum[0]>9&&minimum[1]>maximum[0])
 assert.ok(minimum[1]>(field?15:19)&&maximum[1]<23)
 assert.ok(shift<1e-9&&unloaded===0)
}
