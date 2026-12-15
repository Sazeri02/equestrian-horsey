import * as T from 'three'
import assert from 'node:assert/strict'
import {planting} from '../web/groves'
import {footprint} from '../web/tree-light'
import {terrain} from '../content/courses'

const plan=planting()
const dir=new T.Vector3(-19,0,16).normalize()
let drift=0,low=Infinity,high=-Infinity,missed=0,hits=0
for(const p of plan){
 const matrix=footprint(p)
 const base=new T.Vector3(({pine:20,olive:37,cypress:20,scrub:42}[p.kind]/256)-.5,0,0).applyMatrix4(matrix)
 drift=Math.max(drift,Math.hypot(base.x-p.x,base.z-p.z))
 const d=base.y-p.y
 low=Math.min(d,low);high=Math.max(d,high)
 assert.ok(matrix.determinant()>0)
 const axis=new T.Vector3(1,0,0).transformDirection(matrix)
 assert.ok(axis.dot(dir)>.99)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  if(i*i+j*j>16)continue
  const v=new T.Vector3(i*.114,0,j*.114).applyMatrix4(matrix)
  if(v.y<terrain(v.x,-v.z))missed++
  hits++
 }
}
console.log({plants:plan.length,drift,low,high,hits,missed})
assert.ok(drift<1e-9&&low>.0369&&high<.0371)
assert.ok(missed/hits<.001)

// Interpolate the two triangles in the same direction as PlaneGeometry.
// The far grid is 7 m, and the two near grids use 60 and 100 cells per tile.
for(const n of [20,60,100]){
 const step=140/n
 let clipped=0,min=Infinity
 for(const p of plan){
  const m=footprint(p)
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   if(i*i+j*j>16)continue
   const v=new T.Vector3(i*.114,0,j*.114).applyMatrix4(m)
   const x=Math.floor(v.x/step)*step,z=Math.floor(v.z/step)*step
   const a=(v.x-x)/step,b=(v.z-z)/step
   const h=(i:number,j:number)=>terrain(x+i*step,-z-j*step)
   const y=a+b<1?h(0,0)*(1-a-b)+h(1,0)*a+h(0,1)*b:h(1,1)*(a+b-1)+h(1,0)*(1-b)+h(0,1)*(1-a)
   if(v.y<y)clipped++
   min=Math.min(min,v.y-y)
  }
 }
 console.log({n,clipped,min})
 assert.ok(clipped/hits<.002)
}
