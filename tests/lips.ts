import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'
import {lipSurface,lips} from '../web/lips'
import {withDetail} from '../web/mesh'
async function load(path:string){
 const b=readFileSync('public/'+path+'.glb')
 return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene
}
const base=await load('thalia')
for(const [i,model] of [await load('thalia-lite'),base,cinematicModel(base)].entries()){
 const horse=model.getObjectByName('Thalia') as T.SkinnedMesh
 const g=i===2?horse.geometry:fitted(horse.geometry)
 const low=i===0,face=new T.Group()
 const seam=withDetail(low,()=>lips(face,g,low)).geometry as T.TubeGeometry
 const {position:p,skinWeight:w,skinIndex:id}=g.attributes
 const skin=lipSurface(g)
 let count=0,max=0,min=1,maxRoot=0,spots=0
 const distance=(v:T.Vector3)=>{
  const hit=skin(Math.sign(v.z)||1,Math.atan2(v.x-1.435,Math.abs(v.z)),v.y)
  return (Math.hypot(hit.x-1.435,hit.z)-Math.hypot(v.x-1.435,v.z))*1000
 }
 for(let j=0;j<p.count;j++){
  if(p.getX(j)<1.32||p.getY(j)>1.605)continue
  count++
  for(let k=j*4;k<j*4+4;k++)if(w.array[k]){
   const bone=horse.skeleton.bones[id.array[k]].name
   assert(/^(Poll|[LR](UpperLip|Nostril))$/.test(bone),bone)
  }
 }
 for(let j=0;j<=400;j++){
  const d=distance(seam.parameters.path.getPointAt(j/400))
  max=Math.max(max,d);min=Math.min(min,d)
 }
 for(const item of face.children as T.Mesh[]){
  if(item.geometry.type!=='SphereGeometry')continue
  maxRoot=Math.max(maxRoot,distance(item.position));spots++
 }
 console.log({i,count,min,max,spots,maxRoot})
 assert.equal(spots,low?0:42)
 assert(count>100&&min>0&&max<2.9&&maxRoot<.01)
}
