import * as T from 'three'
import assert from 'node:assert/strict'
import {coursesAt} from '../content/circuit'
import {enclosure} from '../web/perimeter'
import {roomPlan} from '../web/salon'
import {V,bake,withDetail} from '../web/mesh'
import type {Patron} from '../web/terrace'

const test=new T.Raycaster(),down=V(0,-1),up=V(0,1),front=V(0,0,-1)
for(const site of [5,8]){
 let rooms=0,sightlines=0,clearance=10,separation=10
 for(const c of coursesAt(site)){
  const entry=c.g[0].p[0],blocks=enclosure(2,entry)
  let roster:Patron[]|undefined
  for(const low of [false,true])withDetail(low,()=>{
   const people:Patron[]=[]
   const {shell,glow,windows}=roomPlan(blocks,site===5,low,people)
   if(roster)assert.deepEqual(roster,people)
   roster=people
   assert(people.length>=10)
   for(const g of [shell,glow,windows]){
    g.updateWorldMatrix(true,true)
    g.traverse(o=>{
     if(!(o instanceof T.Mesh))return
     const bounds=new T.Box3().setFromObject(o)
     const gap=Math.max(entry-bounds.max.x,bounds.min.x-entry)
     assert(gap>3.74)
     clearance=Math.min(clearance,gap)
    })
   }
   bake(shell,true);shell.updateMatrixWorld(true)
   for(const p of people){
    const foot=V(p.x,p.y,p.z),head=V(p.x,p.y+1.64*p.size,p.z)
    for(const q of people)if(q!==p)separation=Math.min(separation,foot.distanceTo(V(q.x,q.y,q.z)))
    test.set(head,down)
    assert(test.intersectObject(shell)[0].point.distanceTo(foot)<.001)
    test.set(head,up)
    assert(test.intersectObject(shell)[0].distance>.8)
    for(const offset of [-.12,0,.12]){
     test.set(head.clone().add(V(offset)),front)
     assert(!test.intersectObject(shell).length)
     assert(test.intersectObject(windows).length>0)
     sightlines++
    }
   }
   rooms++
  })
 }
 console.log({site,rooms,sightlines,clearance,separation})
 assert(separation>.69)
}
