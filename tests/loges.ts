import assert from 'node:assert/strict'
import * as T from 'three'
import {V,withDetail,bake} from '../web/mesh'
import {loges,hosts,logeLights} from '../web/loges'

const roster=hosts()
assert.deepEqual(hosts(),roster)
const down=V(0,-1),up=V(0,1)
for(const low of [false,true])withDetail(low,()=>{
 const test=new T.Raycaster()
 let standing=0,minHeadroom=10,minGap=10,panes=0,lamps=0,faces=0
 for(let side=0;side<4;side++){
  const g=new T.Group(),a=side*Math.PI/2
  loges(g,side)
  g.traverse(o=>{if(o.userData.glazed)panes++})
  bake(g,true)
  g.updateMatrixWorld(true)
  const mesh=g.children[0] as T.Mesh
  faces+=mesh.geometry.index!.count/3
  const local=roster.map(p=>V(p.x,p.y,p.z).applyAxisAngle(up,-a).add(V(0,0,side%2?45:60))).filter(p=>p.z<-17&&p.z>-20&&Math.abs(p.x)<(side%2?77.84:62.84))
  for(const p of local){
   const start=p.clone().add(up)
   test.set(start,down)
   const deck=test.intersectObject(mesh,false)[0]
   assert(Math.abs(deck.point.y-p.y)<1e-5)
   test.set(start,up)
   minHeadroom=Math.min(minHeadroom,test.intersectObject(mesh,false)[0].point.y-p.y)
   for(const q of local)if(p!==q)minGap=Math.min(minGap,p.distanceTo(q))
   for(const d of [V(1),V(-1),V(0,0,1),V(0,0,-1)]){
    test.set(start,d)
    const obstacle=test.intersectObject(mesh,false)[0]
    assert(!obstacle||obstacle.distance>.315)
   }
   standing++
  }
  const sc=new T.Scene()
  logeLights(sc)
  sc.updateMatrixWorld(true)
  const fixture=sc.getObjectByName('Suite lighting') as T.Group
  const lights=fixture.children[0] as T.Mesh
  const n=side%2?17:14,half=side%2?77.84:62.84
  for(let j=0;j<n;j++)for(const [y,z] of [[11.55,-18.53],[15.53,-21.059],[19.44,-21.059]]){
   const p=V((j+.5)*2*half/n-half,y-.26,z)
   test.set(p,up)
   const ceiling=test.intersectObject(mesh,false)[0]
   test.set(p.clone().add(V(0,0,side%2?-45:-60)).applyAxisAngle(up,a),up)
   const strip=test.intersectObject(lights,false)[0]
   assert(strip&&ceiling&&strip.distance<ceiling.distance)
   assert(ceiling.distance-strip.distance<.1)
   lamps++
  }
 }
 console.log({low,standing,minHeadroom,minGap,panes,lamps,faces})
 assert(standing===roster.length&&standing>100&&minGap>.8&&minHeadroom>3)
 assert(panes===248&&lamps===186&&faces<65000)
})
