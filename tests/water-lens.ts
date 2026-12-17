import assert from 'node:assert/strict'
import {Group,Vector3,Mesh,Raycaster} from 'three'
import {boom,lensHeight,waterLift} from '../web/portrait-lens'
import {banks} from '../web/oasis'
import {Run} from '../web/run'
import {empty,angle} from '../web/sim'
import {visit,coursesAt} from '../content/circuit'
import {challenge,paceSections,Pace} from '../content/pace'
import {readFileSync} from 'node:fs'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
// Compare sight lines to the four hooves, chest and head on every
// Athens course with an open pool, using actual wind-deformed faces.
let runs=0,obstructions=0,samples=0
for(const course of coursesAt(0).filter(c=>c.g.some(g=>g.k===2))){
 const c=visit(course,0,0,false)
 const g=c.g.find(g=>g.k===2)!
 const ray=new Raycaster()
 const yaw0=Math.atan2(...g.d)
 for(const low of [false,true]){
  const local=new Group()
  local.position.set(g.p[0],0,-g.p[1])
  local.rotation.y=-yaw0
  const update=banks(local,c,g,low)
  local.updateMatrixWorld()
  const mesh=local.children[0] as Mesh
  const ride=new Run(wasm,c,0,0),zones=paceSections(c),s=ride.s
  let yaw=s[3],count=0
  const blocked=[0,0]
  while(!ride.finished&&s[0]<c.limit*140){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(challenge(c)&&zones[ride.j]===Pace.Extend)
   if(s[0]<3)cmd[5]=1
   ride.step(cmd)
   if(s[0]%4)continue
   yaw+=angle(s[3]-yaw)*(1-Math.exp(-10/30))
   if(Math.hypot(s[1]-g.p[0],s[2]-g.p[1])>9)continue
   update(false,s[0])
   const x=s[1]+boom.ahead*Math.sin(yaw)+boom.side*Math.cos(yaw)
   const z=-s[2]-boom.ahead*Math.cos(yaw)+boom.side*Math.sin(yaw)
   const lift=waterLift(c,x,z)
   assert(lift>=0&&lift<=.88)
   const hoof=[48,52,56,60].map(k=>new Vector3().fromArray(s,k))
   for(const point of [...hoof,new Vector3(.48,1.1+s[17],0),new Vector3(1.17,1.87+s[17],0)]){
    point.applyAxisAngle(new Vector3(0,1,0),Math.PI/2-s[3]).add(new Vector3(s[1],s[33],-s[2]))
    for(let j=0;j<2;j++){
     const eye=new Vector3(x,lensHeight(x,z,s[17])+j*lift,z)
     ray.set(eye,point.clone().sub(eye).normalize())
     ray.far=eye.distanceTo(point)
     if(ray.intersectObject(mesh,false).length){
      blocked[j]++
     }
    }
    count++
   }
  }
  console.log(c.id,{low,count,blocked})
  assert(count>=420&&blocked[1]===0)
  samples+=count
  runs++
  obstructions+=blocked[0]
  assert.equal(waterLift(c,200,0),0)
  assert.equal(waterLift(visit(coursesAt(1)[3],1,1,false),g.p[0],-g.p[1]),0)
 }
}
assert(runs>=12&&obstructions>0)
console.log({runs,samples,obstructions})
