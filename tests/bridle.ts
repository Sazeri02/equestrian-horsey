import assert from 'node:assert/strict'
import {Group,Mesh,Vector3} from 'three'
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
