import assert from 'node:assert/strict'
import * as T from 'three'
import {retention,loom} from '../web/harness'
import {splitter} from '../web/webbing'
import {auricles} from '../web/auricle'

const {normal,ink}=loom()
let max=0
for(let i=0;i<normal.length;i+=4){
 max=Math.max(max,Math.abs(Math.hypot(normal[i]-128,normal[i+1]-128,normal[i+2]-128)/127-1))
 assert.ok(normal[i+2]>127&&ink[i+3]===255)
}
assert.ok(max<.015)
for(let rider=0;rider<3;rider++){
 const root=new T.Group()
 retention(root,rider)
 assert.equal(root.children.length,2)
 const [webbing,hardware]=root.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]
 const {position:p,uv}=webbing.geometry.attributes,idx=webbing.geometry.index!
 let minimum=1,margin=1
 for(let i=0;i<idx.count;i+=3){
  const [a,b,c]=[0,1,2].map(k=>idx.getX(i+k))
  const det=(uv.getX(b)-uv.getX(a))*(uv.getY(c)-uv.getY(a))-(uv.getY(b)-uv.getY(a))*(uv.getX(c)-uv.getX(a))
  minimum=Math.min(minimum,Math.abs(det))
 }
 for(let i=0;i<p.count;i++)margin=Math.min(margin,uv.getX(i),1-uv.getX(i))
 assert.ok(minimum>1e-6&&margin>.03)
 const {x,y,z,radius}=splitter
 const pos=hardware.geometry.attributes.position
 const pts:number[]=[]
 auricles(pts,[],[],new T.Color(0xe0ad91),rider,false)
 let gap=1,reach=0
 for(let j=0;j<pts.length;j+=3)gap=Math.min(gap,Math.hypot(pts[j]-x,pts[j+1]-y)-radius)
 for(let i=0;i<pos.count;i++){
  const r=Math.hypot(pos.getX(i)-x,pos.getY(i)-y)
  assert.ok(r<radius+1e-7)
  reach=Math.max(reach,r)
  assert.ok(Math.abs(Math.abs(pos.getZ(i))-z)<.0041)
 }
 assert.ok(gap>.004&&reach>.0089)
 let free=0
 webbing.material.normalMap!.addEventListener('dispose',()=>free++)
 webbing.material.dispose()
 assert.equal(free,1)
 console.log({rider,gap,reach,minimum,margin,max})
}
