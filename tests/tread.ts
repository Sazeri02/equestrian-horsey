import assert from 'node:assert/strict'
import {footwear,clothing} from '../web/apparel'
import {V,withDetail} from '../web/mesh'
import * as T from 'three'
for(const low of [false,true])for(const side of [-1,1]){
 const {shoe}=withDetail(low,()=>footwear(new T.Group(),side,low))
 shoe.updateMatrixWorld(true)
 const [sole,tread]=shoe.children
 const shaft=clothing(new T.Group(),side,low,'boot',new T.Color(0x191619))
 const p=shaft.cloth.geometry.attributes.position
 const hip=V(-.24,.72,0),heel=V(),axis=V(0,0,1)
 for(const pitch of [-.2,0,.24,.5]){
  shoe.rotation.z=pitch
  shoe.updateMatrixWorld(true)
  shaft.pose(hip,V(.18,.4,0),heel,axis,shoe)
  const hidden=[]
  for(let j=p.count-shaft.n;j<p.count;j++){
   const at=V().fromBufferAttribute(p,j),dir=V(0,-1,0).applyQuaternion(shoe.quaternion)
   const hit=new T.Raycaster(at.clone().addScaledVector(dir,-.14),dir).intersectObject(sole,true)[0]
   hidden.push(hit?1000*(.14-hit.distance):-100)
  }
  assert.ok(hidden.every(d=>d>30&&d<100))
 }
 shoe.rotation.z=0
 shoe.updateMatrixWorld(true)
 const values=[]
 for(const x of [.08,.086,.099,.112,.12,.13,.132])for(const z of [-.028,0,.028]){
  const lower=new T.Raycaster(V(x,-.2,z),V(0,1,0)).intersectObject(sole,true)[0]
  const upper=new T.Raycaster(V(x,-.036,z),V(0,-1,0)).intersectObject(tread,true)[0]
  values.push(1000*(lower.point.y-upper.point.y))
 }
 assert.ok(values.every(mm=>Math.abs(mm)<.01))
 console.log(low,side,Math.min(...values),Math.max(...values))
}
