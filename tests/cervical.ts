import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {mounts} from '../content/circuit'
import {definition,guard} from '../web/guard'
import {mountBody} from '../web/conformation'
import {cervicalShape,extension} from '../web/cervical'

const m=new T.Matrix4(),inverse=m.clone(),neck=m.clone()
for(const slope of [-.18,0,.22]){
 m.makeRotationFromEuler(new T.Euler(.12,.53,slope)).setPosition(1,.32,.27)
 inverse.copy(m).invert()
 for(let i=-20;i<=20;i++){
  const pitch=i*.03
  neck.makeRotationZ(pitch).premultiply(m)
  assert.ok(Math.abs(extension(inverse,neck)+Math.tanh(2.65*Math.sin(pitch)))<1e-12)
 }
}
const raw=readFileSync('public/thalia.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
const horse=cinematicModel(scene).getObjectByName('Thalia') as T.SkinnedMesh
const source=horse.geometry,v=new T.Vector3(),d=v.clone(),a=v.clone(),b=v.clone(),c=v.clone(),flat=v.clone()
for(const [which,[name]] of mounts.entries()){
 const body=horse.geometry=definition(mountBody(source,which).clone())
 const {hair,roots}=guard(horse,new T.Color(),v)
 const move=cervicalShape(horse),hairs=cervicalShape(hair)
 const p=body.attributes.position,q=body.morphAttributes.position[0],dn=body.morphAttributes.normal[0]
 const strand=hair.geometry.morphAttributes.position[0]
 let peak=0,normal=0,active=0,low=1,delta=0
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const length=d.fromBufferAttribute(q,i).length()
  peak=Math.max(peak,length)
  if(x<=.51||x>=1.072||y<=1.394||y>=1.938||Math.abs(z)<=.044)assert.equal(length,0)
  if(length>.002)active++
  normal=Math.max(normal,v.fromBufferAttribute(dn,i).length())
 }
 const idx=body.index!.array
 const point=(out:T.Vector3,i:number,gain:number)=>out.fromBufferAttribute(p,i).addScaledVector(d.fromBufferAttribute(q,i),gain)
 for(let i=0;i<idx.length;i+=3){
  const j=idx[i],k=idx[i+1],l=idx[i+2]
  if(!q.getZ(j)&&!q.getZ(k)&&!q.getZ(l))continue
  const at=(gain:number)=>point(b,k,gain).sub(point(a,j,gain)).cross(point(c,l,gain).sub(a)).normalize()
  flat.copy(at(0))
  low=Math.min(low,flat.dot(at(1)),flat.dot(at(-1)))
 }
 for(const gain of [1,-1,.42,0]){
  move(gain);hairs(gain)
  assert.deepEqual(horse.morphTargetInfluences,[gain])
  assert.deepEqual(hair.morphTargetInfluences,[gain])
 }
 for(const [k,i] of roots.entries()){
  delta=Math.max(delta,v.fromBufferAttribute(strand,3*k).distanceTo(d.fromBufferAttribute(q,i)))
 }
 console.log(name,{peak,active,normal,low,delta})
 assert(peak>.007&&peak<.014&&active>500&&normal<.45&&low>.88&&delta<1e-7)
 hair.removeFromParent()
}
