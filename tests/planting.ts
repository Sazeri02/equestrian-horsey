import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,visit,stops} from '../content/circuit'
import {borders} from '../web/borders'

// Keep each bed inside its reserved space. The low camera may remove
// tall leaves, but it must restore exactly the same head positions.
for(const low of [false,true]){
 let total=0,peak=0
 for(const [site,stop] of stops.entries()){
  const scene=new T.Scene()
  const change=borders(scene,visit(coursesAt(site)[3],site,0,stop.sand),low)
  const beds=scene.children as T.Mesh[]
  assert.ok(beds.length>0)
  total+=beds.length
  const shared=new Set(beds.map(o=>o.geometry))
  assert.ok(shared.size<=3)
  for(const g of shared){
   const p=g.attributes.position,idx=g.index!.array
   const triangles=idx.length/3
   peak=Math.max(peak,triangles)
   assert.ok(triangles<=(low?5000:10000))
   assert.ok(idx.every(i=>i<p.count))
   for(let i=0;i<p.count;i++){
    assert.ok(Math.hypot(p.getX(i),p.getZ(i))<=1.22)
    assert.ok(p.getY(i)>=-.02&&p.getY(i)<1.75)
   }
   for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
   const bloom=g.userData.flowerCount
   assert.ok(bloom>0&&bloom%3===0&&bloom<idx.length)
   let top=0
   for(let i=0;i<bloom;i++)top=Math.max(top,p.getY(idx[i]))
   assert.ok(top<.65)
  }
  for(const bed of beds)assert.ok(bed.scale.x<=1&&bed.scale.z<=1)
  change(true)
  for(const g of shared)assert.equal(g.drawRange.count,g.userData.flowerCount)
  change(false)
  for(const g of shared)assert.equal(g.drawRange.count,Infinity)
 }
 console.log(low?'Performance':'Full',total,'beds on ten Challenge tracks. Maximum triangles per bed',peak)
}
