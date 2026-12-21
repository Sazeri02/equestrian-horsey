import assert from 'node:assert/strict'
import * as T from 'three'
import {V,bake,withDetail} from '../web/mesh'
import {daylightAxis,mastShade} from '../web/mast'
import {coldDish,daylightBank} from '../web/reflector'

for(const low of [false,true])withDetail(low,()=>{
 const frame=new T.Group(),glass=new T.Group()
 const dish=coldDish(low),alloy=new T.MeshStandardMaterial({vertexColors:true})
 const {position,normal}=dish.attributes
 for(let i=0;i<position.count;i++){
  assert.ok(normal.getZ(i)>0)
  assert.ok(Math.abs(position.getX(i))<.395&&Math.abs(position.getY(i))<.33)
  assert.ok(position.getZ(i)-Math.abs(position.getX(i))*.064>.09)
 }
 for(const x of [-50,50])for(const z of [-57,57])daylightBank(frame,glass,dish,alloy,x,z,0,low)
 frame.updateMatrixWorld(true)
 glass.updateMatrixWorld(true)
 // Project the actual centre of each optic and the edge of the
 // service walkway. The latter lies clear of the tapered shaft.
 for(const site of [0,1,2,3,4,6,9]){
  const light=daylightAxis(site)
  const shade=mastShade(site,false)
  const i=(light.x>0?2:0)+(light.z>0?1:0)
  const project=(p:T.Vector3)=>shade(p.x-light.x*p.y/light.y,p.z-light.z*p.y/light.y)
  const post=frame.children[i]
  for(const side of [-1,1])assert.ok(project(post.localToWorld(V(2.34*side,19.21,-1.17)))>.39)
  const lamps=glass.children[i]
  assert.equal(lamps.children.length,18)
  for(const bulb of lamps.children)assert.ok(project(bulb.getWorldPosition(V()))>.39)
 }
 bake(frame,true);bake(glass)
 const cost=(r:T.Group)=>{
  assert.equal(r.children.length,1)
  return (r.children[0] as T.Mesh).geometry.index!.count/3
 }
 const triangles=cost(frame)+cost(glass)
 console.log({low,triangles,draws:2})
 assert.ok(triangles<(low?12000:21000))
})
