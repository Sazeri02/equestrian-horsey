import assert from 'node:assert/strict'
import * as T from 'three'
import {visit,coursesAt,stops} from '../content/circuit'
import {wingStyle} from '../web/wings'
import {huntGate} from '../web/hunt-gate'
import {bake} from '../web/mesh'
import {fenceDepth} from '../web/fence-depth'
import {tieHeights} from '../web/standard'

const sizes=new Set<string>()
let total=0
for(let i=0;i<stops.length;i++)for(const track of coursesAt(i)){
 const c=visit(track,i,0,stops[i].sand)
 for(const g of c.g)if(!wingStyle(c,g)&&g.k===1&&(g.style===3||g.style===5)){
  total++;sizes.add(g.w/2+' '+Math.max(1.55,g.h+.44))
 }
}
assert(total>250)
let closest=Infinity,min=Infinity,max=0,panels=0
for(const size of sizes)for(const side of [-1,1])for(const low of [true,false]){
 const [w,y]=size.split(' ').map(Number)
 const p=new T.Group()
 huntGate(p,side,w,y,0xae4528,low)
 p.updateMatrixWorld(true)
 const slats=p.children.slice(8,13).map(o=>new T.Box3().setFromObject(o,true)).sort((a,b)=>a.min.x-b.min.x)
 assert.equal(slats.length,5)
 for(const [j,s] of slats.entries()){
  assert(s.min.y>.14&&s.max.y>1.19&&s.max.y<y*.86)
  assert(Math.abs((side===1?s.min:s.max).x)>w+.211)
  assert(Math.abs((side===1?s.max:s.min).x)<w+.76)
  if(j)closest=Math.min(closest,s.min.x-slats[j-1].max.x)
 }
 for(const [i,t] of p.children.slice(4,8).entries()){
  const b=new T.Box3().setFromObject(t,true)
  assert(Math.abs((i<2?b.max.z+.08:b.min.z-.08))<1e-6)
  assert(Math.abs((b.min.y+b.max.y)/2-tieHeights[i%2])<1e-6)
 }
 bake(p,true)
 assert.equal(p.children.length,1)
 const g=(p.children[0] as T.Mesh).geometry
 const {position,normal}=g.attributes
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone()
 for(let i=0;i<g.index!.count;i+=3){
  const id=(j:number)=>g.index!.getX(i+j)
  a.fromBufferAttribute(position,id(0))
  b.fromBufferAttribute(position,id(1)).sub(a)
  c.fromBufferAttribute(position,id(2)).sub(a)
  b.cross(c)
  assert(b.length()>1e-6)
  b.normalize()
  for(let j=0;j<3;j++)min=Math.min(min,n.fromBufferAttribute(normal,id(j)).dot(b))
 }
 if(!panels||panels%20===1)fenceDepth(g)
 max=Math.max(max,g.index!.count/3)
 panels++
}
console.log({total,panels,min,closest,max})
assert(closest>.0109&&min>.08&&max<2250)
