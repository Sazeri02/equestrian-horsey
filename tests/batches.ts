import assert from 'node:assert/strict'
import * as T from 'three'
import {sections} from '../web/batches'
import {bake,box,oval} from '../web/mesh'
import {fieldPath} from '../web/dryfield'
import {xc} from '../content/courses'
const trail=fieldPath(xc)
const pieces=sections(trail,140)
assert.ok(pieces.length>20)
const limit=Math.min(trail.drawRange.count,trail.index!.count)
const count=new Map<string,number>()
const q=new T.Vector3()
for(let i=0;i<limit;i+=3){
 const key=trail.index!.array.slice(i,i+3).join(',')
 count.set(key,(count.get(key)||0)+1)
}
for(const piece of pieces){
 for(const key of Object.keys(trail.attributes))assert.equal(piece.attributes[key],trail.attributes[key])
 const order=piece.index!.array
 for(let i=0;i<order.length;i+=3){
  const key=order.slice(i,i+3).join(',')
  assert.ok(count.get(key),'Section introduced or duplicated a face')
  count.set(key,count.get(key)!-1)
  for(const j of [0,1,2]){
   q.fromBufferAttribute(piece.attributes.position,order[i+j])
   assert.ok(piece.boundingBox!.containsPoint(q))
   assert.ok(q.distanceTo(piece.boundingSphere!.center)<=piece.boundingSphere!.radius+1e-6)
  }
 }
}
assert.ok([...count.values()].every(n=>n===0),'An active triangle was lost')
const shape=new T.Group()
box(shape,0x111111,1,.12,-1,20,.1,1)
oval(shape,0x246eef,10,3,1,.1,.3,1)
const before=new T.Box3().setFromObject(shape,true)
bake(shape,true,4)
const after=new T.Box3().setFromObject(shape,true)
assert.ok(before.min.distanceTo(after.min)<.00001&&before.max.distanceTo(after.max)<.00001)
assert.equal(shape.children.length,3,'Long beam spans two cells and the oval occupies a third')
console.log('All',limit/3,'active path triangles in',pieces.length,'bounded sections. No new faces at ditches. Indexed merges preserve the extent of the source.')
