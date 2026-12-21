// Check the skinned positions, including binoculars, elevated hands and
// reading programmes, at the two turning limits and through a reverse seek.
import * as T from 'three'
import assert from 'node:assert/strict'
import {lodgeGuests} from '../web/lodge'
import {members} from '../web/kurhaus'
import {hosts} from '../web/loges'
import {deckParty} from '../web/deck-party'
import {withDetail} from '../web/mesh'

const palette=Array.from({length:3},()=>Array(8).fill(0x405071)),q=new T.Vector3()
for(const low of [false,true])withDetail(low,()=>{
 for(const visitors of [hosts,members,lodgeGuests]){
  const sc=new T.Scene(),arrivals=visitors()
  const pose=deckParty(sc,arrivals,low,palette,'lodge')
  const deck=sc.children[0] as T.SkinnedMesh
  const g=deck.geometry,runs=g.userData.motionRuns
  assert.equal(runs.length,arrivals.length)
  assert.equal(g.index!.count,runs.at(-1).end)
  let checks=0
  for(const [x,z,t] of [[0,-23,1],[-43,-60,14],[44,-58,2],[3,52,412],[-41,58,102],[41,58,18],[0,-23,1]]){
   pose(x,z,t)
   sc.updateMatrixWorld(true)
   deck.skeleton.update()
   let next=0
   const seen=new Uint8Array(g.attributes.position.count)
   for(const {start,end,box} of runs){
    assert.equal(start,next)
    next=end
    for(let i=start;i<end;i++){
     const k=g.index!.getX(i)
     if(seen[k])continue
     seen[k]=1
     deck.getVertexPosition(k,q)
     assert(box.containsPoint(q))
     checks++
    }
   }
  }
  console.log({site:visitors.name,low,people:arrivals.length,checks})
 }
})
