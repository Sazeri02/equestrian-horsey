import assert from 'node:assert/strict'
import * as T from 'three'
import {stops} from '../content/circuit'
import {V,withDetail,bake} from '../web/mesh'
import {kurhaus,members} from '../web/kurhaus'

const roster=members(),{trim,gold}=stops[1]
assert.deepEqual(members(),roster)
const down=V(0,-1),up=V(0,1)
for(const low of [false,true])withDetail(low,()=>{
 const test=new T.Raycaster()
 let standing=0,minHeadroom=10,minGap=10,panes=0,slate=0,faces=0
 for(let side=0;side<4;side++){
  const g=new T.Group(),a=side*Math.PI/2
  kurhaus(g,side,trim,gold)
  g.traverse(o=>{if(o.userData.glazed)panes++})
  bake(g,true)
  g.updateMatrixWorld(true)
  const mesh=g.children[0] as T.Mesh
  faces+=mesh.geometry.index!.count/3
  const local=roster.map(p=>V(p.x,p.y,p.z).applyAxisAngle(up,-a).add(V(0,0,side%2?45:60))).filter(p=>p.z<-17&&p.z>-20)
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
  if(side%2)continue
  // Both lower panes should be exposed all the way down to the
  // sill. A ridge extended across this opening used to hide it.
  for(const s of [-1,1])for(const offset of [-1.25,0,1.25]){
   test.set(V(s*4.826+offset,13.647,-15),V(0,0,-1))
   const window=test.intersectObject(mesh,false)[0]
   assert(window.point.z< -18.21&&window.point.z> -18.32)
  }
  // Include both pitches and the hip returns. Inspect the first
  // layer hit from above to catch inverted or missing slate.
  for(let j=0;j<85;j++)for(let k=0;k<5;k++){
   test.set(V(-42+j+.129,30,-19-2*k),down)
   const hit=test.intersectObject(mesh,false)[0]
   assert(hit.point.y>13.24&&hit.face!.normal.y>0)
   slate++
  }
 }
 console.log({low,standing,minHeadroom,minGap,panes,slate,faces})
 assert(standing===roster.length&&standing>70&&minGap>.78&&minHeadroom>3.15)
 assert(panes>200&&faces<165000)
})
