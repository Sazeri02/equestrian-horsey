import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {girth} from '../web/girth'
import {hinge} from '../web/pelvis'
import {respiration} from '../web/ribcage'

async function asset(name:string){
 const b=readFileSync('public/'+name+'.glb')
 return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene
}
const full=await asset('thalia')
for(const [mode,model] of [['Compact',await asset('thalia-lite')],['Regular',full],['Cinematic',cinematicModel(full)]] as const){
 const group=new T.Group(),strap=girth(group,mode==='Compact')
 const obj=group.children[0] as T.Mesh<T.BufferGeometry>
 const holder=model.getObjectByName('Thalia') as T.SkinnedMesh
 const body=new T.Mesh(holder.geometry.clone(),new T.MeshBasicMaterial({side:T.DoubleSide}))
 const g=body.geometry
 const count=g.attributes.position.count
 const source=g.attributes.position.clone()
 const temp=new T.SkinnedMesh(g)
 temp.bind(holder.skeleton,holder.bindMatrix.clone())
 hinge(temp)
 const breathe=respiration(temp)
 const v=new T.Vector3(),point=v.clone(),dir=v.clone(),origin=v.clone()
 let max=-Infinity,min=Infinity,hits=0
 for(const amplitude of [-1,1]){
  strap(amplitude);breathe(amplitude)
  for(let i=0;i<count;i++){
   v.fromBufferAttribute(source,i).addScaledVector(point.fromBufferAttribute(g.morphAttributes.position!.at(-1)!,i),amplitude)
   g.attributes.position.setXYZ(i,v.x,v.y,v.z)
  }
  g.computeBoundingSphere()
  const n=mode==='Compact'?7:18
  for(let j=0;j<obj.geometry.attributes.position.count;j++){
   if(j%n!==(n===7?2:7))continue
   obj.getVertexPosition(j,point)
   if(point.y>1.292||point.z<-.001)continue
   origin.set(point.x,1.215,0)
   const r=dir.subVectors(point,origin).length()
   assert.ok(v.fromBufferAttribute(obj.geometry.attributes.normal,j).dot(dir)>0)
   const hit=new T.Raycaster(origin,dir.normalize()).intersectObject(body,false)[0]
   assert.ok(hit)
   const gap=r-hit.distance
   min=Math.min(min,gap);max=Math.max(max,gap);hits++
  }
 }
 console.log({mode,hits,min,max})
 assert.ok(hits>=24&&min>.014&&max<.027)
}
