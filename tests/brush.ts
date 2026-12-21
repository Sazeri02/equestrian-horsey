import assert from 'node:assert/strict'
import * as T from 'three'
import {xc} from '../content/courses'
import {cuttings,bundles} from '../web/brush'
import {fixedFence} from '../web/woodwork'

for(const low of [false,true]){
 let tips=0,triangles=0,smallest=Infinity,closest=0
 const heath=cuttings(),wood=new T.MeshBasicMaterial()
 for(const g of xc.g.filter(g=>g.k===5)){
  const scene=new T.Group()
  fixedFence(scene,g,low,wood,heath)
  const packed=scene.children[1] as T.Mesh
  assert.equal(packed.material,heath)
  assert.ok(packed.castShadow&&packed.receiveShadow)
  const geo=packed.geometry
  const {position:p,normal:n,uv}=geo.attributes
  assert.deepEqual(p.array,bundles(g,low).attributes.position.array)
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),z=p.getZ(i)
   const limit=g.h-.11*Math.max(0,Math.min(1,1+z/g.l))
   assert.ok(Math.abs(p.getX(i))<g.w/2+.01)
   assert.ok(z>=-g.l-.022&&z<=.022)
   assert.ok(y<=limit+1e-6&&y>=g.h-.421)
   assert.ok(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1)
   assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(n,i).length()-1)<1e-6)
   if(y>limit-.035)tips++
  }
  const tri=new T.Triangle(),a=new T.Vector3()
  for(let i=0;i<geo.index!.count;i+=3){
   const ids=[0,1,2].map(j=>geo.index!.getX(i+j))
   assert.equal(new Set(ids.map(j=>Math.floor(4*uv.getX(j)))).size,1)
   tri.setFromAttributeAndIndices(p,ids[0],ids[1],ids[2])
   smallest=Math.min(smallest,tri.getArea())
   triangles++
  }
  // Both raised and lower edges need leaf cover at riding distance.
  const ray=new T.Raycaster()
  let gap=0
  for(let j=0;j<7;j++)for(let i=0;i<61;i++){
   const x=(i-30)*.077,z=-g.l*(j+1)/8
   ray.set(a.set(x,2,z),new T.Vector3(0,-1,0))
   const y=ray.intersectObject(packed)[0]?.point.y??0
   gap=Math.max(gap,g.h-.11*(1+z/g.l)-y)
  }
  closest=Math.max(closest,gap)
 }
 console.log({low,triangles,tips,smallest,closest})
 assert.ok(smallest>1e-8&&tips>2000&&closest<.2)
}
