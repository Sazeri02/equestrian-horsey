import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import {hinge,quarters} from '../web/pelvis'
import {definition,guard} from '../web/guard'
import {cinematicModel} from '../web/detail'
import {Sim,empty,gait} from '../web/sim'
import {schooling,xc,dressage} from '../content/courses'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const raw=readFileSync('public/thalia.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
const horse=cinematicModel(scene).getObjectByName('Thalia') as T.SkinnedMesh
definition(horse.geometry)
const {hair,roots}=guard(horse,new T.Color(),new T.Vector3())
const body=hinge(horse),coat=hinge(hair)
const a=new T.Vector3(),b=a.clone(),pos=horse.geometry.attributes.position
const last=new T.Vector3()
const fixed:number[]=[],mobile:number[]=[]
for(let j=0;j<pos.count;j+=13){
 const x=pos.getX(j),y=pos.getY(j)
 if(x>=-.34||y<=.81)fixed.push(j)
 if(x<-.74&&y>1.44)mobile.push(j)
}
assert.ok(mobile.length>10&&fixed.length>3000)
const neutral=Array.from({length:pos.count},(_,j)=>horse.getVertexPosition(j,new T.Vector3()))
for(const [c,g] of [[schooling,1],[dressage('test','Test'),2],[schooling,3],[xc,4]] as const){
 const sim=new Sim(wasm,{...c,g:c.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]})),spawn:[0,-28],yaw:0}),s=sim.state
 let left=0,right=0,peak=0,step=0,error=0
 for(let i=0;i<860;i++){
  const cmd=empty()
  if(i<g)cmd[5]=1
  sim.step(cmd,()=>{})
  if(i<360)continue
  const {angles,dock,local}=quarters(s,Math.min(1,s[4]*.57),0,0,0)
  if(i>360)step=Math.max(step,last.distanceTo(dock))
  last.copy(dock)
  left=Math.min(left,dock.z);right=Math.max(right,dock.z)
  a.set(-.917,1.506,0);b.copy(a).applyMatrix4(local)
  error=Math.max(error,b.distanceTo(a.add(dock)))
  if(i%29)continue
  body(angles);coat(angles)
  for(const j of fixed)assert.ok(horse.getVertexPosition(j,a).equals(neutral[j]))
  for(const j of mobile)peak=Math.max(peak,horse.getVertexPosition(j,a).distanceTo(neutral[j]))
  for(let k=0;k<roots.length;k+=7)
   assert.ok(horse.getVertexPosition(roots[k],a).distanceTo(hair.getVertexPosition(k*3,b))<1e-6)
 }
 console.log(gait[g],{left,right,peak,step,error})
 assert.equal(s[6],g)
 assert.ok(right-left>.005&&right-left<.07)
 assert.ok(peak>.005&&peak<.05&&step<.01&&error<.002)
}
