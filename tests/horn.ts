import assert from 'node:assert/strict'
import * as T from 'three'
import {hoof,outline,bearingToe} from '../web/hoof'
import {withDetail} from '../web/mesh'
for(const [parent,low] of [[true,true],[false,false],[true,false],[false,true]])for(const fore of [true,false])for(const sock of [true,false]){
 const foot=withDetail(parent,()=>hoof(new T.Group(),fore,sock,low))
 const shoe=foot.children[1] as T.Mesh
 const wall=foot.getObjectByName('Hoof wall') as T.Mesh
 assert.ok(shoe&&wall)
 const p=shoe.geometry.attributes.position
 const {length}=outline(fore)
 const n=low?18:40
 assert.equal(p.count,6*(n+1))
 const vertex=new T.Vector3()
 for(let i=0;i<=n;i++){
  const bearing=outline(fore).point(-2.61+5.22*i/n,.003,0)
  assert.ok(vertex.fromBufferAttribute(p,6*i+1).distanceTo(bearing)<1e-7)
 }
 if(fore)assert.ok(Math.abs(length-.003-bearingToe)<1e-9)
 const {position:q,normal,color}=wall.geometry.attributes
 assert.ok(q.array.every(Number.isFinite)&&normal.array.every(Number.isFinite)&&color.array.every(v=>Number.isFinite(v)&&v>=0))
 wall.geometry.computeBoundingBox()
 const box=wall.geometry.boundingBox!
 assert.ok(box.min.y>=.004&&box.max.y<.115)
 assert.ok(box.min.x>-.098&&box.max.x<length+.002)
 assert.ok(box.min.z>-.08&&box.max.z<.08)
 assert.ok(box.max.y>.101)
 console.log(parent,low,fore,sock,q.count,box.min.y,box.max.y)
}

import {deposit} from '../web/deposit'
for(const low of [false,true]){
 const feet=Array.from({length:4},(_,i)=>withDetail(low,()=>hoof(new T.Group(),!!(i%2),false,low)))
 const walls=feet.map(f=>f.getObjectByName('Hoof wall') as T.Mesh)
 const colours=()=>walls.map(w=>w.geometry.attributes.color.array.slice())
 const initial=colours(),m={limb:1,speed:6,x:0,v:0,tick:101,dir:0,landing:true}
 const exercise=(sand:boolean)=>{
  const apply=deposit(feet,sand,0)
  apply([m],98)
  assert.deepEqual(colours(),initial)
  apply([m],108)
  const loaded=colours()
  let count=0
  for(let i=0;i<4;i++)for(let j=0;j<initial[i].length;j+=3){
   if(initial[i][j]===loaded[i][j])continue
   assert.equal(i,1)
   assert.ok(walls[i].geometry.attributes.position.getY(j/3)<.06)
   assert.ok(j/3<walls[i].userData.shellVertices)
   count++
  }
  assert.ok(count>55)
  apply([m],350)
  assert.notDeepEqual(colours(),loaded)
  apply([m],108)
  assert.deepEqual(colours(),loaded)
  apply([m],530)
  assert.deepEqual(colours(),initial)
  apply([m],108);apply([],0)
  assert.deepEqual(colours(),initial)
  console.log({low,sand,count})
  return loaded
 }
 assert.notDeepEqual(exercise(false),exercise(true))
}
