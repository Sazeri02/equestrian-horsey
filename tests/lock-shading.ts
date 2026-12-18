import assert from 'node:assert/strict'
import * as T from 'three'
import {plume} from '../web/tail'

// Compare the actual seam, guard hairs and tapered ends, including
// zero-area tip triangles. Revisit earlier poses in a different order.
for(const low of [true,false])for(const mount of [0,1,2,3,4,5]){
 const tail=plume(new T.Group(),low,mount),g=tail.mesh.geometry
 const shell=(tail.mesh.children[0] as T.Mesh).geometry
 const n=g.getAttribute('normal') as T.BufferAttribute
 assert.equal(shell.getAttribute('normal'),n)
 const reference=new T.BufferGeometry()
 reference.setAttribute('position',g.getAttribute('position'))
 reference.setIndex(g.index)
 for(const tick of [0,45,92,117,123,141,188,216,136,95,0]){
  const t=tick/120,a=t*.83
  const version=n.version
  tail.set(t,Math.min(8,t*16),11*t,Math.max(0,1-Math.abs(t-.55)*2.5),.73*Math.sin(a),0,0,t-1,1,.15*Math.cos(a),new T.Vector3(),.946)
  reference.computeVertexNormals()
  assert.equal(n.version,version+1)
  assert.deepEqual(n.array,reference.getAttribute('normal').array)
 }
 console.log({low,mount,vertices:n.count,poses:11})
}
