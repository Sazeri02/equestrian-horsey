import assert from 'node:assert/strict'
import * as T from 'three'
import {V} from '../web/mesh'
import {riviera} from '../web/riviera'
import {garden} from '../web/park'
import {fleet} from '../web/fleet'

const trees=garden(6)
const ray=new T.Raycaster(),dir=V(0,0,-1)
const counts=new Map<string,number>()
let views=0,clearance=Infinity,windows=0
for(let side=0;side<4;side++){
 const w=side%2?60:45,d=105-w
 const street=new T.Group(),boats=new T.Group()
 riviera(street,w,side)
 fleet(boats,w,side)
 street.updateMatrixWorld(true);boats.updateMatrixWorld(true)
 const sea=new T.Box3().setFromObject(boats,true)
 let right=-w
 for(const house of street.children){
  const bounds=new T.Box3().setFromObject(house,true)
  assert(bounds.min.x>right&&bounds.max.x<w)
  assert(bounds.max.z<sea.min.z)
  assert(bounds.min.z> -62.1)
  right=bounds.max.x
  clearance=Math.min(clearance,sea.min.z-bounds.max.z)
  counts.set(house.name,1+(counts.get(house.name)??0))
  const villa=house.name==='Villa'
  house.traverse(o=>{if(o.userData.glazed)windows++})
  // Look between the posts on every storey. A shutter or an awning
  // across the centre of the opening would block this sightline.
  for(let i=0;i<house.userData.floors;i++){
   for(const x of villa?[-5.54,-2.77,0,2.77,5.54]:[-4.42,0,4.42]){
    const y=i*(villa?3.48:3.21)+1.846
    ray.set(house.localToWorld(V(x+.273,y,10)),dir)
    const hit=ray.intersectObject(house,true)[0]
    assert(hit?.object.userData.glazed,[side,house.name,i,x,hit?.object.position.toArray()].join(' '))
    views++
   }
  }
 }
 // Check the planted belt against the actual bounds of every building,
 // plus the entire strip between the quay and the hulls.
 const boxes=street.children.map(o=>new T.Box3().setFromObject(o,true))
 boxes.push(sea)
 const a=side*Math.PI/2
 for(const p of trees){
  const x=p.x*Math.cos(a)-p.z*Math.sin(a),z=p.z*Math.cos(a)+p.x*Math.sin(a)+d
  for(const box of boxes){
   const gap=box.distanceToPoint(V(x,1,z))
   assert(gap>1.24*p.w,[side,x,z,p.w,gap].join(' '))
  }
 }
}
assert.equal(counts.size,3)
assert.equal([...counts.values()].reduce((a,b)=>a+b),24)
assert.ok(clearance>1&&windows>900)
console.log({counts,clearance,windows,views,trees:trees.length})
