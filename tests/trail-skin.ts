import assert from 'node:assert/strict'
import * as T from 'three'
import {V,rand} from '../web/mesh'
import {extensionSkin,trailSkin} from '../web/trail-skin'

// Check the cofactor normals against two finite differences along
// the surface. Include both the inner seam and the edge of the flank.
const rng=rand(19326),points:number[]=[],normals:number[]=[]
const eps=.00025
for(let i=0;i<900;i++){
 const base=V(-1.14+1.21*rng(),.764+.61*rng(),.31*rng()**2)
 const n=V(rng()-.5,rng()-.5,.4+rng()).normalize()
 const u=V().crossVectors(n,V(0,1)).normalize(),v=V().crossVectors(n,u)
 for(const side of [1,-1])for(const d of [V(),u,u.clone().negate(),v,v.clone().negate()]){
  const p=base.clone().addScaledVector(d,eps)
  points.push(p.x,p.y,side*p.z)
  normals.push(n.x,n.y,side*n.z)
 }
}
const geo=new T.BufferGeometry()
geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
geo.morphAttributes.position=[];geo.morphAttributes.normal=[];geo.morphTargetsRelative=true
const body=new T.SkinnedMesh(geo)
const set=trailSkin(body)
set(-1,.91);set(1,.43)
assert.deepEqual(body.morphTargetInfluences,[.91,.43])
const {position:p,normal:n}=geo.morphAttributes
const pos=(i:number)=>V().fromBufferAttribute(geo.attributes.position,i).add(V().fromBufferAttribute(p[1],i))
let shift=0,cos=1
for(let i=0;i<points.length/3;i+=10){
 const a=V().fromBufferAttribute(p[0],i+5),b=V().fromBufferAttribute(p[1],i)
 assert.ok(a.setZ(-a.z).distanceTo(b)<1e-6)
 const disp=V().fromBufferAttribute(p[0],i).add(b)
 if(points[i*3+1]<.779||points[i*3+1]>1.35)assert.equal(disp.length(),0)
 shift=Math.max(shift,disp.length())
 const normal=V().fromBufferAttribute(geo.attributes.normal,i).add(V().fromBufferAttribute(n[1],i))
 const target=pos(i+1).sub(pos(i+2)).cross(pos(i+3).sub(pos(i+4))).normalize()
 cos=Math.min(cos,target.dot(normal))
}
const spine=new T.Matrix4(),femur=new T.Matrix4().makeRotationZ(-.93)
assert.equal(extensionSkin(spine,femur,.5),1)
for(const t of [-1,0,.15,.98,1])assert.equal(extensionSkin(spine,femur,t),0)
console.log({shift,cos})
assert.ok(shift<.125&&shift>.04&&cos>.999)
