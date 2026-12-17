import assert from 'node:assert/strict'
import {Group,Mesh,Vector3,TorusGeometry} from 'three'
import {headstall} from '../web/headstall'
for(const low of [true,false]){
 const root=new Group()
 headstall(root,low)
 for(const name of ['Noseband','Browband','Crown','Throatlash']){
  const parts=root.children.filter(c=>c.name===name)
  assert.equal(parts.length,1,name+' has a break at the centre')
  const g=(parts[0] as Mesh).geometry
  const a=g.getAttribute('position'),idx=g.index!
  const vertices=Array.from({length:a.count},(_,i)=>new Vector3().fromBufferAttribute(a,i))
  const edges=new Set<string>()
  const connect=(j:number,k:number)=>{
   const key=[j,k].join('/')
   assert.ok(!edges.has(key),'Inconsistent winding or duplicate edge on '+name+' '+key)
   edges.add(key)
  }
  let min=Infinity
  for(let i=0;i<idx.count;i+=3){
   const [a,b,c]=[0,1,2].map(j=>idx.getX(i+j))
   const area=vertices[b].clone().sub(vertices[a]).cross(vertices[c].clone().sub(vertices[a])).length()*.5
   min=Math.min(min,area)
   connect(a,b);connect(b,c);connect(c,a)
  }
  for(const k of edges)assert.ok(edges.has(k.split('/').reverse().join('/')),name+' open edge '+k)
  assert.ok(min>1e-10,name+' zero-area face')
  const section=(i:number)=>vertices.slice(i,i+8).reduce((v,p)=>v.add(p),new Vector3()).multiplyScalar(.125)
  let symmetry=0
  for(let i=0;i<a.count;i+=8){
   const left=section(i),right=section((a.count-(name==='Noseband'?0:8)-i)%a.count)
   symmetry=Math.max(symmetry,left.distanceTo(right.setZ(-right.z)))
  }
  assert.ok(symmetry<.00001,'Asymmetric strap '+name+' '+symmetry)
  const waist=section((low?18:40)*8)
  assert.ok(Math.abs(waist.z)<1e-5,name+' centre drift')
  console.log(name,low?'Compact':'Full',a.count,'vertices. Closed and symmetric, maximum centre error (m)',symmetry)
 }
}

import {snaffle} from '../web/snaffle'
import {withDetail,bake} from '../web/mesh'
for(const low of [true,false])for(const dress of [false,true])for(const side of [-1,1]){
 const root=new Group()
 withDetail(low,()=>{
  headstall(root,low)
  snaffle(root,side,low,dress)
 })
 const rings=root.children.filter(o=>o.name==='Bit ring') as Mesh<TorusGeometry>[]
 assert.equal(rings.length,dress?2:1)
 // Ring centreline must stay inside the fold on either rein.
 function radial(p:Vector3,ring:Mesh<TorusGeometry>){
  p=p.clone().sub(ring.position)
  return Math.hypot(Math.hypot(p.x,p.y)-ring.geometry.parameters.radius,p.z)
 }
 assert(radial(new Vector3(1.336,1.5,.109*side),rings[0])<.0006)
 if(dress)assert(radial(new Vector3(1.371,1.472,.111*side),rings[1])<.0007)
 const eye=root.getObjectByName('Mouthpiece eye') as Mesh
 assert(radial(eye.position,rings[0])<1e-9)
 root.updateMatrixWorld(true)
 for(const name of ['Mouthpiece eye','Folded cheek']){
  const part=root.getObjectByName(name) as Mesh
  const p=part.geometry.attributes.position
  let clearance=Infinity
  for(let i=0;i<p.count;i++){
   const q=new Vector3().fromBufferAttribute(p,i).applyMatrix4(part.matrixWorld)
   clearance=Math.min(clearance,radial(q,rings[0])-.00365)
  }
  assert(clearance>.00025,name+' contact '+clearance)
 }
 const crown=(root.getObjectByName('Crown') as Mesh).geometry.attributes.position
 for(let i=0;i<8;i++){
  const p=new Vector3().fromBufferAttribute(crown,side===1?crown.count-8+i:i)
  assert(radial(p,rings[0])>.00365)
 }
 const mats=new Set(root.children.map(o=>(o as Mesh).material))
 const triangles=root.children.reduce((n,o)=>n+(o as Mesh).geometry.index!.count/3,0)
 bake(root)
 assert.equal(root.children.length,mats.size)
 assert.equal(root.children.reduce((n,o)=>n+(o as Mesh).geometry.index!.count/3,0),triangles)
 console.log({low,dress,side,triangles,batches:mats.size})
}
