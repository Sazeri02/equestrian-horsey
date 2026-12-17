import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'
import {hinge} from '../web/pelvis'
import {lipSurface,lips,chin,mouthing} from '../web/lips'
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
 const lip=withDetail(low,()=>lips(face,g,low))
 const seam=lip.geometry
 horse.geometry=g;hinge(horse)
 const move=chin(horse)
 const {position:p,skinWeight:w,skinIndex:id}=g.attributes
 const skin=lipSurface(g)
 let count=0,max=0,min=10,maxRoot=0,spots=0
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
 // Both vermilion margins sink below the hide. The occlusion line
 // in the middle must remain visible across the width of the muzzle.
 const r=seam.attributes.position,u=seam.morphAttributes.position![0]
 const disp=g.morphAttributes.position!.at(-1)!
 let peak=0
 for(let j=0;j<p.count;j++){
  const drop=-disp.getY(j)
  if(p.getX(j)<1.32||p.getY(j)>1.56)assert.equal(Math.abs(drop),0)
  peak=Math.max(peak,drop)
 }
 assert(peak>.013&&peak<.0151)
 for(let j=0;j<r.count;j++){
  const v=new T.Vector3().fromBufferAttribute(r,j)
  const d=-distance(v)
  const row=j%13
  if(row===0||row===12)assert(d<0)
  if(row===7){
   max=Math.max(max,d);min=Math.min(min,d)
  }
  if(row)assert(u.getY(j)>u.getY(j-1)&&r.getY(j)>r.getY(j-1))
  assert(Number.isFinite(u.getZ(j)))
 }
 move(.82)
 assert.equal(horse.morphTargetInfluences!.at(-1),.82)
 for(let m=0;m<6;m++){
  const a=mouthing(48.2,m,.9,.25)
  assert(a>.8&&a<=1)
  assert(mouthing(48.2,m,0,.25)<.26)
  assert.equal(a,mouthing(48.2,m,.9,.25))
 }
 for(const item of face.children as T.Mesh[]){
  if(item.geometry.type!=='SphereGeometry')continue
  maxRoot=Math.max(maxRoot,distance(item.position));spots++
 }
 console.log({i,count,min,max,spots,maxRoot})
 assert.equal(spots,low?0:42)
 assert(count>100&&min>0&&max<1.5&&maxRoot<.01)
}
