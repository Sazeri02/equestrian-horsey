import assert from 'node:assert/strict'
import * as T from 'three'
import {billet,buckles} from '../web/billets'
import {girthMotion,girthPoint} from '../web/girth'

for(const low of [true,false]){
 // Closed front, back and punch walls. Each physical hole removes
 // two from the Euler characteristic of the finished strip.
 const g=billet(low),p=g.attributes.position,ix=g.index!.array
 const edges=new Set<number>()
 for(let k=0;k<ix.length;k+=3)for(let i=0;i<3;i++){
  const a=ix[k+i],b=ix[k+(i+1)%3]
  assert(a!==b&&!edges.has(a*p.count+b))
  edges.add(a*p.count+b)
 }
 for(const e of edges)assert(edges.has(e%p.count*p.count+Math.floor(e/p.count)))
 assert.equal(p.count-edges.size/2+ix.length/3,low?2:-8)
 const cut=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const ray=new T.Raycaster()
 const a=new T.Vector3(),v=new T.Vector3(0,0,-1)
 for(let i=0;i<5;i++)for(const offset of [-6.5,0,6.5]){
  ray.set(a.set(offset,-36+20*i,52),v)
  assert.equal(ray.intersectObject(cut).length>0,low||offset!==0)
 }

 const root=new T.Group(),draw=buckles(root,low)
 assert.equal(root.children.length,2)
 const leather=root.children[0] as T.Mesh,metal=root.children[1] as T.Mesh
 const b=new T.Vector3(),c=b.clone(),d=b.clone()
 let checks=0,triangles=0,min=Infinity
 for(const obj of [leather,metal]){
  const geo=obj.geometry,idx=geo.index!.array,n=geo.attributes.position.count
  triangles+=idx.length/3
  for(const motion of [-1,1,0,-1]){
   draw(motion)
   for(let i=0;i<n;i++){
    a.fromBufferAttribute(geo.attributes.position,i)
    b.fromArray(girthMotion(a.x,a.y,a.z))
    const q=obj.getVertexPosition(i,c)
    assert(q.distanceTo(a.addScaledVector(b,motion))<1e-7)
    assert(Math.abs(q.z)>.30&&Math.abs(q.z)<.42)
    checks++
   }
   for(let k=0;k<idx.length;k+=3){
    obj.getVertexPosition(idx[k],a)
    obj.getVertexPosition(idx[k+1],b)
    obj.getVertexPosition(idx[k+2],c)
    min=Math.min(min,b.sub(a).cross(c.sub(a)).length())
   }
  }
 }
 assert(min>1e-12)
 // On each side of the horse, probe both rollers and their leather backing.
 draw(0)
 for(const side of [1,-1])for(const centre of [-21,21]){
  const t=side*(10+48/57)
  const origin=girthPoint(t,centre/48,.09)
  d.subVectors(girthPoint(t,centre/48,0),origin).normalize()
  ray.set(origin,d)
  const bar=ray.intersectObject(metal)[0],pad=ray.intersectObject(leather)[0]
  assert(bar&&pad&&bar.distance<pad.distance)
 }
 console.log({low,checks,triangles,min})
 assert(triangles<(low?4000:12500))
}
