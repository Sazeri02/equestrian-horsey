import * as T from 'three'
import assert from 'node:assert/strict'
import {xc,suggested,terrain} from '../content/courses'
import {singles,linked} from '../content/field'
import {margin,verge,tussock} from '../web/verge'

let paths=0
for(const c of [xc,...singles,...linked]){
 const room=margin(c)
 for(const [x,v] of [...c.route,...suggested(c,true)])assert.equal(room(x,v),0)
 for(const g of c.g){
  const water=g.num===11||g.num===26
  for(let j=-g.w/2;j<g.w/2;j+=.29)for(let k=0;k<(water?14:g.l+1);k+=.36){
   const [a,b]=g.d
   assert.equal(room(g.p[0]+j*b+k*a,g.p[1]-j*a+k*b),0)
  }
 }
 paths++
}
for(const low of [false,true]){
 const geo=tussock(low)
 assert.ok(geo.index!.array.every(i=>i<geo.attributes.position.count))
 assert.ok(geo.attributes.position.array.every(Number.isFinite))
 assert.ok(geo.attributes.normal.array.every(Number.isFinite))
 const scene=new T.Scene(),set=verge(scene,xc,low)
 const mesh=scene.children[0] as T.InstancedMesh
 const s=new Float32Array(128),matrix=new T.Matrix4()
 const room=margin(xc)
 let checked=0,peak=0
 for(let k=0;k<xc.route.length;k+=200){
  const [x,v]=xc.route[k]
  s[1]=x;s[2]=v;set(s)
  peak=Math.max(peak,mesh.count)
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix)
   const [u,y,z]=matrix.elements.slice(12,15)
   assert.ok(matrix.determinant()>0)
   assert.ok(Math.abs(u-x)<43&&Math.abs(z+v)<43)
   if(Math.abs(y-terrain(u,-z))>.01)continue
   assert.ok(room(u,-z)>0)
   checked++
  }
 }
 const state=mesh.instanceMatrix.array.slice(0,mesh.count*16),color=mesh.instanceColor!.array.slice(0,mesh.count*3)
 const old=s.slice()
 s[1]+=190;s[2]-=130;set(s);set(old)
 assert.deepEqual(mesh.instanceMatrix.array.slice(0,mesh.count*16),state)
 assert.deepEqual(mesh.instanceColor!.array.slice(0,mesh.count*3),color)
 assert.ok(checked>20000)
 console.log({low,checked,paths,peak,capacity:mesh.instanceMatrix.count,triangles:peak*geo.index!.count/3})
}
