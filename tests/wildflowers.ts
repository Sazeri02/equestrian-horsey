import assert from 'node:assert/strict'
import * as T from 'three'
import {xc} from '../content/courses'
import {roadside} from '../web/wildflowers'
import {groundAt,markerRise} from '../web/woodwork'

for(const low of [false,true]){
 let edge=1,clear=1,bed=0,heads=0,triangles=0,smallest=1,range=0,highest=0,sunk=0,petal=1
 const surface=new T.MeshBasicMaterial()
 for(const g of xc.g.filter(g=>g.k>=3)){
  bed+=2
  const local=new T.Group(),move=roadside(local,g,low,surface)
  const flowers=local.children[0] as T.Mesh
  assert.ok(flowers.castShadow&&flowers.receiveShadow)
  move(715)
  const original=flowers.morphTargetInfluences!.slice()
  move(21)
  assert.notDeepEqual(flowers.morphTargetInfluences,original)
  move(715)
  assert.deepEqual(flowers.morphTargetInfluences,original)
  const geo=flowers.geometry
  const {position:p,uv}=geo.attributes
  const [b,c]=geo.morphAttributes.position
  const tri=new T.Triangle()
  for(let j=0;j<geo.index!.count;j+=3){
   const [a,b,c]=[0,1,2].map(k=>geo.index!.getX(j+k))
   tri.setFromAttributeAndIndices(p,a,b,c)
   smallest=Math.min(smallest,tri.getArea())
   const tile=(k:number)=>Math.floor(4*uv.getX(k))+4*Math.floor(4*uv.getY(k))
   assert.equal(tile(a),tile(b));assert.equal(tile(a),tile(c))
   if(tile(a)<12){
    heads++
    for(const i of [a,b,c])petal=Math.min(petal,p.getY(i)-groundAt(g,p.getX(i),p.getZ(i)))
   }
   triangles++
  }
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
   const dx=b.getX(i),dz=c.getZ(i)
   const h=y-groundAt(g,x,z)
   const width=Math.abs(x)-g.w*.5
   edge=Math.min(edge,width-1.13*dx)
   if(x>0)clear=Math.min(clear,.323+markerRise(g)-y)
   range=Math.max(range,dx,dz)
   highest=Math.max(highest,h)
   sunk=Math.min(sunk,h)
   assert.equal(dx,dz)
   if(h<-.02)assert.equal(dx,0)
  }
 }
 console.log({low,bed,heads,triangles,edge,clear,smallest,range,highest,sunk,petal})
 assert.ok(bed===76&&petal>.008&&edge>.012&&clear>.003&&heads>2000&&smallest>1e-9&&range>.008)
}
