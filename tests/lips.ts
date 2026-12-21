import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cinematicModel} from '../web/detail'
import {fitted} from '../web/skin'
import {hinge} from '../web/pelvis'
import {lipSurface,lips,chin,mouthing} from '../web/lips'
import {snaffle} from '../web/snaffle'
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
 const distance=(v:T.Vector3,surface=skin)=>{
  const hit=surface(Math.sign(v.z)||1,Math.atan2(v.x-1.435,Math.abs(v.z)),v.y)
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
 // Measure the crease against the actual moving jaw and the mouthpiece.
 // Check between samples too, especially across the simplified cheeks.
 const bits=[-1,1].map(side=>{
  const bridle=new T.Group()
  snaffle(bridle,side,low,false)
  const stem=bridle.children.find(m=>m instanceof T.Mesh&&m.geometry instanceof T.CylinderGeometry)!
  return new T.Ray(stem.position,new T.Vector3(0,1,0).applyQuaternion(stem.quaternion))
 })
 const jaw=new T.BufferGeometry().setIndex(g.index).setAttribute('position',p.clone())
 const a=new T.Vector3(),b=a.clone(),point=a.clone()
 let clearance=Infinity,offset=0
 for(const amount of [0,.25,.5,.75,1]){
  for(let k=0;k<p.count;k++)if(p.getX(k)>=1.32&&p.getY(k)<=1.56){
   a.fromBufferAttribute(p,k).addScaledVector(b.fromBufferAttribute(disp,k),amount)
   jaw.attributes.position.setXYZ(k,a.x,a.y,a.z)
  }
  const surface=lipSurface(jaw),near=[Infinity,Infinity]
  lip.morphTargetInfluences![0]=amount
  for(let k=0;k<r.count;k+=13){
   for(const j of [0,12])assert(distance(lip.getVertexPosition(k+j,point),surface)>0)
   lip.getVertexPosition(k+7,b)
   if(k){
    const side=k<r.count/2?0:1
    near[side]=Math.min(near[side],bits[side].distanceSqToSegment(a,b))
    for(let m=0;m<=16;m++)clearance=Math.min(clearance,-distance(point.lerpVectors(a,b,m/16),surface))
   }
   a.copy(b)
  }
  offset=Math.max(offset,1000*Math.sqrt(Math.max(...near)))
 }
 assert(clearance>0,'Lip crease disappears into jaw at '+clearance+' mm')
 assert(offset<1,'Lip crease misses mouthpiece axis by '+offset+' mm')
 const n=(r.count/13-1)/2
 for(const side of [-1,1]){
  const k=Math.round(n*(1+side*.15))*13
  assert(u.getX(k+10)-r.getX(k+10)>.002&&u.getY(k+10)-r.getY(k+10)>.002)
  assert(u.getY(k+4)-r.getY(k+4)<-.008)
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
 // Check the actual bases and tips after fitting the curved shafts.
 // Follicles should rise very little. Thick spherical bumps read as beads.
 let hairs=0,shortest=Infinity,longest=0
 for(const item of face.children as T.Mesh[]){
  if(item.geometry.type==='SphereGeometry')assert(item.scale.z<.0005)
  if(item.name!=='Vibrissa')continue
  const g=item.geometry as T.TubeGeometry
  const p=g.attributes.position
  const ring=(i:number)=>{
   const v=new T.Vector3()
   for(let j=0;j<4;j++)v.add(new T.Vector3().fromBufferAttribute(p,i+j))
   v.multiplyScalar(.25)
   return {v,radius:v.distanceTo(new T.Vector3().fromBufferAttribute(p,i))}
  }
  const a=ring(0),b=ring(p.count-5)
  const length=a.v.distanceTo(b.v)
  shortest=Math.min(shortest,length);longest=Math.max(longest,length)
  assert(distance(a.v)>0&&distance(a.v)<.7)
  assert(b.radius<a.radius*.18&&b.radius>0&&b.v.y<a.v.y)
  assert(a.radius<.00034)
  hairs++
 }
 assert.equal(hairs,low?0:42)
 if(!low)assert(longest-shortest>.022&&shortest>.006&&longest<.069)
 console.log({i,count,min,max,spots,maxRoot,clearance,offset,hairs,shortest,longest})
 assert.equal(spots,low?0:42)
 assert(count>100&&min>0&&max<1.5&&maxRoot<.01)
}
