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
 const {firstHair,soleStart}=wall.userData
 const detail=low?36:96
 const v=new T.Vector3(),u=v.clone(),d=v.clone()
 const {fasteners,shellVertices}=wall.userData
 const uv=wall.geometry.attributes.uv
 const finish=wall.material as T.MeshStandardMaterial
 assert.ok(finish.map&&finish.map.generateMipmaps)
 assert.equal(finish.map,finish.bumpMap)
 assert.equal(finish.map,finish.roughnessMap)
 for(let i=0;i<q.count;i++){
  if(i>=shellVertices+detail){
   assert.equal(uv.getX(i),0)
   assert.equal(uv.getY(i),0)
   continue
  }
  const j=i%detail
  const next=j===detail-1?i-j:i+1
  assert.ok(Math.abs(uv.getX(next)-uv.getX(i))<2.01/detail)
  if(i>=detail)assert.ok(uv.getY(i)>=uv.getY(i-detail))
 }
 const stride=low?48:72
 assert.equal(firstHair-fasteners,6*stride)
 for(let k=fasteners;k<firstHair;k+=stride){
  const centre=new T.Vector3()
  for(let j=k;j<k+24;j++)centre.add(v.fromBufferAttribute(q,j))
  centre.multiplyScalar(1/24)
  let gap=Infinity
  for(let j=0;j<shellVertices-detail;j++){
   v.fromBufferAttribute(q,j);u.fromBufferAttribute(q,j+detail)
   if(v.y<=centre.y&&centre.y<=u.y)
    gap=Math.min(gap,v.lerp(u,(centre.y-v.y)/(u.y-v.y)).distanceTo(centre))
  }
  assert.ok(gap<1e-6)
  d.fromBufferAttribute(normal,k)
  assert.ok(d.dot(centre)>.045)
  const depth=Array.from({length:stride},(_,j)=>v.fromBufferAttribute(q,k+j).sub(centre).dot(d))
  assert.ok(Math.min(...depth)<-.0006&&Math.abs(Math.max(...depth)-(low?.00152:.0018))<.00001)
 }
 for(let j=0;j<detail;j++){
  const lip=soleStart+5*detail+j
  assert.ok(v.fromBufferAttribute(q,lip).equals(u.fromBufferAttribute(q,j)))
  assert.ok(normal.getY(lip)<-.92&&q.getY(lip)>.008)
  assert.ok(q.getY(soleStart+j)>q.getY(lip)+.008)
 }
 assert.equal(q.count-firstHair,5*(low?84:266))
 for(let i=firstHair;i<q.count;i+=5){
  v.fromBufferAttribute(q,i).lerp(u.fromBufferAttribute(q,i+1),.5)
  assert.ok(v.y>.078&&v.y<.114)
  const mid=u.fromBufferAttribute(q,i+2).lerp(d.fromBufferAttribute(q,i+3),.5)
  const tip=d.fromBufferAttribute(q,i+4)
  assert.ok(v.y>mid.y&&mid.y>tip.y)
  const reach=tip.distanceTo(v)
  assert.ok(reach>.011&&reach<.034)
  v.set(v.x+.028,0,v.z).normalize()
  for(let k=i;k<i+5;k++)assert.ok(d.fromBufferAttribute(normal,k).dot(v)>.1)
 }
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
