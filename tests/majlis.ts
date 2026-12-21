import assert from 'node:assert/strict'
import * as T from 'three'
import {majlis,screens} from '../web/majlis'
import {garden} from '../web/park'
import {V,group} from '../web/mesh'
import './rig-canvas'

// Look through each opening at the level of the transom, and check
// that the top of each arch is closed against the sill above.
const scene=new T.Scene(),scr=screens(),ray=new T.Raycaster()
let count=0,checks=0
for(let side=0;side<4;side++){
 const a=side*Math.PI/2,w=side%2?60:45,d=105-w
 const root=group(scene,-d*Math.sin(a),0,-d*Math.cos(a))
 root.rotation.y=a
 majlis(root,new T.Group(),w,scr)
 root.updateMatrixWorld(true)
 for(const g of root.children){
  const arch=g.getObjectByName('Pointed reveal')!
  const dir=V(0,0,-1).transformDirection(arch.matrixWorld)
  for(let i=-7;i<=7;i++)for(const y of [11.21,14.03]){
   ray.set(g.localToWorld(V(.23*i,y,4)),dir)
   const hits=ray.intersectObject(arch,false)
   assert.equal(hits.length>0,y===14.03)
   checks++
  }
  count++
 }
}
scr.finish(scene)
const bronze=scene.getObjectByName('Doha bronze screens') as T.Mesh
const {position:p,uv}=bronze.geometry.attributes
assert.equal(count,94)
assert.equal(p.count,14*count)
for(let k=0;k<p.count;k+=2){
 const h=p.getY(k+1)-p.getY(k)
 assert.ok(h>.28&&h<5.6)
 assert.ok(Math.abs(h-2.72*uv.getY(k+1))<1e-5)
 assert.ok(p.getX(k)===p.getX(k+1)&&p.getZ(k)===p.getZ(k+1))
}
const trees=garden(7)
for(const {x,z,w} of trees){
 const reach=Math.hypot(Math.max(0,Math.abs(x)-45),Math.max(0,Math.abs(z)-60))
 assert.ok(reach-1.24*w>=30.99)
}
console.log({count,checks,trees:trees.length})
