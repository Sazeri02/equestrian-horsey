import assert from 'node:assert/strict'
import * as T from 'three'
import {bake,V,withDetail} from '../web/mesh'
import {quarry,travertine} from '../web/travertine'
import {pincio} from '../web/pincio'

// Check from below as well as through the arcade. Gaps between
// voussoirs are most visible when a light sky is seen at an angle.
const sample=travertine()
const normal=sample.normalMap.image.data!,colour=sample.map.image.data!
let relief=0
for(let j=0;j<normal.length;j+=4){
 const length=Math.hypot(normal[j]-127.5,normal[j+1]-127.5,normal[j+2]-127.5)/127.5
 assert(Math.abs(length-1)<.007)
 if(normal[j+2]<251&&colour[j]<225)relief++
}
assert(relief>3000)
const ray=new T.Raycaster(),down=V(0,-1,0),back=V(0,0,-1)
const p=V(),a=V(),b=V()
for(const low of [false,true])for(const w of [45,60])withDetail(low,()=>{
 const root=new T.Group(),piers:T.Mesh[]=[],vaults:T.Mesh[]=[]
 pincio(root,w,w===60,w===60?1:0)
 root.updateMatrixWorld(true)
 let windows=0
 root.traverse(o=>{
  if(o.name==='Travertine pier')piers.push(o as T.Mesh)
  if(o.name==='Vault')vaults.push(o as T.Mesh)
  if(o.userData.glazed)windows++
 })
 assert.equal(vaults.length,w/3.75)
 assert.equal(piers.length,vaults.length+1)
 assert.equal(windows,w===45?74:0)
 for(const vault of vaults){
  const v=vault.getWorldPosition(V())
  for(const side of [-1,1]){
   ray.set(p.set(v.x+side*3.75,11.08,v.z),down)
   assert.equal(ray.intersectObjects(piers,false).length>0,true)
  }
 }
 const m=vaults[0],g=m.geometry,pos=g.attributes.position
 let minimum=Infinity,closed=0,open=0
 for(let i=0;i<pos.count;i+=3){
  p.fromBufferAttribute(pos,i)
  const area=a.fromBufferAttribute(pos,i+1).sub(p).cross(b.fromBufferAttribute(pos,i+2).sub(p)).length()*.5
  minimum=Math.min(minimum,area)
 }
 assert(minimum>1e-8)
 const centre=m.getWorldPosition(V())
 const aim=(angle:number,r:number,dx:number)=>{
  const x=centre.x+r*Math.cos(angle),y=11.08+r*Math.sin(angle)
  ray.set(p.set(x-dx,y,-16),a.copy(back).setX(dx).normalize())
  return ray.intersectObject(m,false).length>0
 }
 for(let i=1;i<460;i++)for(const slope of [-.24,0,.24]){
  const angle=Math.PI*i/460
  for(const r of [3.326,3.534,3.705]){
   assert(aim(angle,r,slope),'Open arch joint at '+[i,r,slope]);closed++
  }
  assert(!aim(angle,2.51,slope));open++
 }
 const finish=quarry(root)
 bake(root,true,44);finish()
 const stone=root.children.filter(o=>o.userData.masonry) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]
 assert(stone.length>=2)
 let masked=0
 for(const o of stone){
  assert(o.material.normalMap&&o.material.map)
  const {position,normal,uv}=o.geometry.attributes
  assert(uv.count===position.count)
  for(let j=0;j<position.count;j++){
   if(Math.abs(normal.getY(j))>.75)continue
   assert(Math.abs(uv.getY(j)*3.2-position.getY(j))<2e-6)
   masked++
  }
 }
 assert(masked>8000)
 for(const o of root.children as T.Mesh[]){
  const {position,normal,color}=o.geometry.attributes
  assert(position.count===color.count&&position.count===normal.count)
  assert(color.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
 }
 console.log({low,w,minimum,piers:piers.length,closed,open,windows})
})
