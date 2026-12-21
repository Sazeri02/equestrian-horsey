import assert from 'node:assert/strict'
import * as T from 'three'
import {visit,coursesAt,stops} from '../content/circuit'
import {wingStyle} from '../web/wings'
import {laurel} from '../web/laurel'
import {bake} from '../web/mesh'
import {fenceDepth} from '../web/fence-depth'

const sizes=new Set<number>()
let jumps=0
for(let i=0;i<stops.length;i++)for(const track of coursesAt(i)){
 const c=visit(track,i,0,stops[i].sand)
 for(const g of c.g)if(g.k===1&&g.style===4&&!wingStyle(c,g)){
  jumps++
  sizes.add(Math.max(1.55,g.h+.44))
 }
}
assert(jumps>100)
let gap=1,min=1,dot=1,tris=0,leaves=0
for(const top of sizes)for(const low of [true,false])for(const side of [-1,1]){
 const root=new T.Group()
 laurel(root,side*.486,side,top,0x335634,low)
 const carved=root.children.at(-1) as T.Mesh
 const foliage=new T.Box3().setFromObject(carved,true)
 const head=new T.Box3().setFromObject(root.children[1],true)
 gap=Math.min(gap,head.min.y-foliage.max.y)
 for(const x of [foliage.min.x,foliage.max.x])assert(Math.abs(x)>.211&&Math.abs(x)<.76)
 const g=carved.geometry
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone()
 const {position,normal}=g.attributes
 const facing=[0,0]
 for(let i=0;i<g.index!.count;i+=3){
  const id=(k:number)=>g.index!.getX(i+k)
  a.fromBufferAttribute(position,id(0))
  b.fromBufferAttribute(position,id(1)).sub(a)
  c.fromBufferAttribute(position,id(2)).sub(a)
  b.cross(c)
  min=Math.min(min,b.length())
  b.normalize()
  if(Math.abs(b.z)>.68)facing[Number(b.z>0)]++
  for(let j=0;j<3;j++)dot=Math.min(dot,n.fromBufferAttribute(normal,id(j)).dot(b))
 }
 assert(facing[0]>150&&facing[1]===facing[0])
 leaves+=6
 bake(root,true)
 assert.equal(root.children.length,1)
 const batch=(root.children[0] as T.Mesh).geometry
 fenceDepth(batch)
 tris=Math.max(tris,batch.index!.count/3)
}
console.log({jumps,leaves,gap,min,dot,tris})
assert(gap>.009&&min>1e-7&&dot>.01&&tris<5000)
