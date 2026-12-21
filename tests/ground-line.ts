import assert from 'node:assert/strict'
import * as T from 'three'
import {visit,stops,coursesAt} from '../content/circuit'
import {groundLine} from '../web/ground-line'
import {wingStyle} from '../web/wings'
import {bake} from '../web/mesh'
import {fenceDepth,fenceFeet} from '../web/fence-depth'

const widths=new Set<number>()
let count=0,lowest=Infinity
for(let i=0;i<stops.length;i++)for(const track of coursesAt(i)){
 const c=visit(track,i,0,stops[i].sand)
 for(const g of c.g)if(g.k===1&&(g.style===3||g.style===4)&&!wingStyle(c,g)){
  count++
  widths.add(g.w)
  lowest=Math.min(lowest,g.h-(g.l?.11:0)-.61)
 }
}
assert(count>=300&&lowest<.21)
for(const width of widths)for(const low of [true,false]){
 const p=new T.Group()
 groundLine(p,width,0xae4528,low)
 const left=new T.Box3().setFromObject(p.children[0],true)
 const right=new T.Box3().setFromObject(p.children[1],true)
 assert(left.max.x<right.min.x&&left.min.x>-width/2&&right.max.x<width/2)
 assert(Math.abs(left.min.y)<1e-6&&Math.abs(right.min.y)<1e-6)
 const front=new T.Box3().setFromObject(p.children[2],true)
 assert(Math.abs(front.min.y-left.max.y)<1e-6)
 assert(front.max.y<.345&&front.max.y>.338)
 // Lowest pole at z=.09. Stand and pole hardware outside the opening.
 assert(Math.min(front.min.z,left.min.z)>.09+.051+.018)
 assert(front.min.x>=left.min.x-1e-6&&front.max.x<=right.max.x+1e-6)
 bake(p,true)
 assert.equal(p.children.length,1)
 const g=(p.children[0] as T.Mesh).geometry
 const {position,normal}=g.attributes
 const a=new T.Vector3(),b=a.clone(),d=a.clone(),n=a.clone(),v=a.clone()
 let size=Infinity,dot=Infinity
 for(let j=0;j<g.index!.count;j+=3){
  const idx=(k:number)=>g.index!.getX(j+k)
  a.fromBufferAttribute(position,idx(0))
  b.fromBufferAttribute(position,idx(1)).sub(a)
  d.fromBufferAttribute(position,idx(2)).sub(a)
  b.cross(d)
  size=Math.min(size,b.length())
  b.normalize()
  for(let k=0;k<3;k++)dot=Math.min(dot,b.dot(n.fromBufferAttribute(normal,idx(k))))
 }
 const ray=new T.Raycaster()
 for(let i=0;i<16;i++){
  const x=(i-7.5)*width/16
  for(const s of [-1,1]){
   ray.set(v.set(x,.24,.228+s),a.set(0,0,-s))
   assert(ray.intersectObject(p).length>=1)
  }
  // A visible, open seam between every two planks.
  if(i<15){
   ray.set(v.set(x+width/32,.24,1),a.set(0,0,-1))
   assert.equal(ray.intersectObject(p).length,0)
  }
 }
 fenceDepth(g)
 assert(fenceFeet.get(g)!.length>0)
 console.log({count,lowest,width,low,triangles:g.index!.count/3,size,dot})
 assert(g.index!.count/3<(low?2150:3750))
 assert(size>1e-6&&dot>.1)
}
