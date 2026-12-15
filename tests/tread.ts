import assert from 'node:assert/strict'
import {footwear} from '../web/apparel'
import {V,withDetail} from '../web/mesh'
import * as T from 'three'
for(const low of [false,true])for(const side of [-1,1]){
 const {shoe}=withDetail(low,()=>footwear(new T.Group(),side,low))
 shoe.updateMatrixWorld(true)
 const [sole,tread]=shoe.children
 const values=[]
 for(const x of [.08,.086,.099,.112,.12,.13,.132])for(const z of [-.028,0,.028]){
  const lower=new T.Raycaster(V(x,-.2,z),V(0,1,0)).intersectObject(sole,true)[0]
  const upper=new T.Raycaster(V(x,-.036,z),V(0,-1,0)).intersectObject(tread,true)[0]
  values.push(1000*(lower.point.y-upper.point.y))
 }
 assert.ok(values.every(mm=>Math.abs(mm)<.01))
 console.log(low,side,Math.min(...values),Math.max(...values))
}
