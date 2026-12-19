import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {definition,guard} from '../web/guard'
import {mountBody} from '../web/conformation'
import {mounts} from '../content/circuit'
import {cinematicModel} from '../web/detail'
import {thighAdvance,hamstring} from '../web/hamstring'

const spine=new T.Matrix4(),femur=spine.clone()
for(const slope of [-.47,0,.38]){
 spine.makeRotationZ(slope).setPosition(1,.75,-1)
 let previous=-1
 for(let i=-50;i<=50;i++){
  femur.makeRotationZ(i*.02).premultiply(spine)
  const value=thighAdvance(spine,femur)
  assert.ok(value>=previous&&value<=1&&value>=0)
  if(i< -8)assert.equal(value,0)
  if(i>=30)assert.equal(value,1)
  previous=value
 }
}

const raw=readFileSync('public/thalia.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
const a=new T.Vector3(),b=a.clone(),c=a.clone(),d=a.clone(),n=a.clone(),dn=a.clone(),flat=a.clone()
for(const model of [scene,cinematicModel(scene)]){
 const horse=model.getObjectByName('Thalia') as T.SkinnedMesh
 const source=horse.geometry
 for(const [mount,[name]] of mounts.entries()){
  const g=horse.geometry=definition(mountBody(source,mount).clone())
  const hairs=horse.skeleton.bones.length===205?guard(horse,new T.Color(),a):null
  const skin=hamstring(horse),hair=hairs&&hamstring(hairs.hair)
  const {position:p,normal}=g.attributes
  const {position:move,normal:turn}=g.morphAttributes
  let min=1,max=0,roll=0
  const count=[0,0],peak=[0,0]
  const side=(i:number)=>Number(p.getZ(i)>0)
  for(let i=0;i<p.count;i++){
   const j=side(i),x=p.getX(i),y=p.getY(i),width=Math.abs(p.getZ(i))
   assert.equal(a.fromBufferAttribute(move[1-j],i).lengthSq(),0)
   assert.equal(a.fromBufferAttribute(turn[1-j],i).lengthSq(),0)
   d.fromBufferAttribute(move[j],i)
   dn.fromBufferAttribute(turn[j],i)
   if(x>=-.695||y<=.81||y>=1.29||width<=.043||width>=.34){
    assert.equal(d.lengthSq()+dn.lengthSq(),0)
    continue
   }
   if(d.x>.025)count[j]++
   assert.ok(d.x>=0&&d.y>=0&&d.z===0)
   peak[j]=Math.max(peak[j],d.x)
   max=Math.max(max,d.y)
   n.fromBufferAttribute(normal,i).normalize()
   assert.ok(Math.abs(n.add(dn).length()-1)<1e-5)
   roll=Math.max(roll,dn.length())
  }
  const idx=g.index!.array
  const at=(v:T.Vector3,i:number,gain:number)=>v.fromBufferAttribute(p,i).addScaledVector(d.fromBufferAttribute(move[side(i)],i),gain)
  for(let i=0;i<idx.length;i+=3){
   const j=idx[i],k=idx[i+1],l=idx[i+2]
   if(![j,k,l].some(i=>move[side(i)].getX(i)))continue
   const face=(t:number)=>at(b,k,t).sub(at(a,j,t)).cross(at(c,l,t).sub(a)).normalize()
   flat.copy(face(0))
   min=Math.min(min,flat.dot(face(.5)),flat.dot(face(1)))
  }
  for(const [left,right] of [[.64,0],[.14,1],[0,0],[1,.54],[.64,0]]){
   for(const apply of [skin,hair])if(apply){apply(-1,left);apply(1,right)}
   assert.deepEqual(horse.morphTargetInfluences,[left,right])
   if(hairs)assert.deepEqual(hairs.hair.morphTargetInfluences,[left,right])
  }
  if(hairs){
   for(const [k,i] of hairs.roots.entries()){
    const j=side(i)
    for(const key of ['position','normal'] as const){
     a.fromBufferAttribute(hairs.hair.geometry.morphAttributes[key][j],3*k)
     b.fromBufferAttribute(g.morphAttributes[key][j],i)
     assert.ok(a.distanceTo(b)<1e-6)
    }
   }
   hairs.hair.removeFromParent()
  }
  console.log(name,p.count,count,peak,max,min,roll)
  assert.ok(Math.min(...count)>218&&Math.min(...peak)>.046&&Math.max(...peak)<.0521)
  assert.ok(max>.012&&max<=.0151&&min>.74&&roll<.7)
 }
}
