import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,visit,stops} from '../content/circuit'
import {borders} from '../web/borders'

const lens=new T.PerspectiveCamera(47,16/9,.04,1800)
for(const low of [true,false]){
 let full=0,remote=0,total=0
 for(const [site,stop] of stops.entries()){
  const c=visit(coursesAt(site)[3],site,0,stop.sand)
  const scene=new T.Scene(),pose=borders(scene,c,low)
  const plants=scene.children as T.Mesh[]
  const original=plants.map(o=>o.geometry)
  total+=plants.length
  pose(false,500)
  const wind=plants.map(o=>o.morphTargetInfluences?.slice())
  lens.position.set(0,4,300)
  pose.select(lens,480)
  const far=plants.map(o=>o.geometry)
  for(const [i,g] of far.entries()){
   assert.notEqual(g,original[i])
   assert.equal(g.attributes.position,original[i].attributes.position)
   assert.equal(g.morphAttributes,original[i].morphAttributes)
   assert.deepEqual(plants[i].morphTargetInfluences,wind[i])
   const big=original[i].index!.array,small=g.index!.array
   assert.deepEqual(big.slice(original[i].userData.flowerCount),small.slice(g.userData.flowerCount))
   assert.ok(small.every(k=>k<g.attributes.position.count))
   assert.equal(g.userData.timber,original[i].userData.timber)
   if(g.userData.timber){
    // At range keep the boards, bark and entire crown. Only the
    // sides of each board and some of the rosettes drop out.
    assert.ok(small.length<big.length)
    assert.ok(small.length/3<=(low?1700:3000))
    for(let j=0;j<g.userData.flowerCount;j++)assert.ok(g.attributes.position.getY(small[j])<.65)
   }else assert.ok(small.length<big.length*.53)
   full+=big.length/3;remote+=small.length/3
  }
  pose(true,503)
  for(const g of far)assert.equal(g.drawRange.count,g.userData.flowerCount)
  lens.position.copy(plants[0].position).add(new T.Vector3(0,1,3))
  pose.select(lens,480)
  assert.equal(plants[0].geometry,original[0])
  assert.equal(plants[0].geometry.drawRange.count,original[0].userData.flowerCount)
  pose(false,500)
  lens.position.set(0,4,300)
  pose.select(lens,480)
  for(const [i,g] of far.entries()){
   assert.equal(plants[i].geometry,g)
   assert.equal(g.drawRange.count,Infinity)
   assert.deepEqual(plants[i].morphTargetInfluences,wind[i])
  }
  lens.zoom=8;lens.updateProjectionMatrix()
  pose.select(lens,1080)
  for(const [i,g] of original.entries())assert.equal(plants[i].geometry,g)
  lens.zoom=1;lens.updateProjectionMatrix()
  pose.select(lens,480);pose.restore()
  const released=new Set()
  for(const g of new Set(far))g.addEventListener('dispose',()=>released.add(g))
  for(const g of new Set(plants.map(p=>p.geometry)))g.dispose()
  assert.equal(released.size,new Set(far).size)
 }
 console.log({low,total,full,remote})
}
