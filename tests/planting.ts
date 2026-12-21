import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,visit,stops} from '../content/circuit'
import {borders} from '../web/borders'
import {geranium} from '../web/geranium'
import {pot} from "../web/pelargonium"
import {bake,box} from "../web/mesh"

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
  const timber=[...shared].filter(g=>g.userData.timber)
  assert.equal(timber.length,stop.scene==='athens'?1:0)
  assert.ok(shared.size-timber.length<=3)
  for(const g of timber){
   const {normal,position:p}=g.attributes
   let boards=0
   for(let i=0;i<p.count;i++){
    const radius=Math.hypot(p.getX(i),p.getZ(i))
    if(radius>.75&&radius<.76&&p.getY(i)>.24&&p.getY(i)<.26&&g.attributes.color.getX(i)>.7)boards++
    assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5)
    if(p.getY(i)<.44)assert.equal(g.morphAttributes.position[0].getX(i),0)
   }
   assert.equal(boards,80)
  }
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
   // Tile 14 marks the three-blade sprays. The two root vertices
   // must be held by the stem, even in the timber planters.
   const uv=g.attributes.uv
   let sprays=0
   for(let j=0;j<p.count;j++){
    const tile=4*Math.floor(uv.getY(j)*4)+Math.floor(uv.getX(j)*4)
    if(tile!==14)continue
    assert.ok(uv.getY(j)<.76&&uv.getY(j+7)>.99)
    for(const edge of [j,j+1]){
     let distance=Infinity
     for(let k=j-1;k>=0&&k>j-160;k--){
      if(uv.getX(k)!==.875||uv.getY(k)!==.875)continue
      const d=Math.hypot(p.getX(edge)-p.getX(k),p.getY(edge)-p.getY(k),p.getZ(edge)-p.getZ(k))
      distance=Math.min(distance,d)
     }
     assert.ok(distance<.016)
    }
    j+=7;sprays++
   }
   assert.equal(sprays,low?120:272)
  }
  const open=stop.scene!=='glass'&&stop.scene!=='hall'
  for(const bed of beds){
   assert.ok(bed.scale.x<=1&&bed.scale.z<=1)
   assert.equal(!!bed.morphTargetInfluences,open)
  }
  if(open){
   for(const g of shared){
    const [across,along,lift]=g.morphAttributes.position
    const p=g.attributes.position,ids=g.index!.array
    assert(g.morphTargetsRelative)
    let peak=0
    for(let i=0;i<p.count;i++){
     assert.equal(across.getX(i),along.getZ(i))
     assert(Math.abs(lift.getY(i))<.024)
     assert(Math.hypot(p.getX(i),p.getZ(i))+across.getX(i)<1.22)
     peak=Math.max(peak,across.getX(i))
    }
    assert(peak>.04&&peak<.055)
    for(let j=0;j<g.userData.flowerCount;j++){
     assert.equal(across.getX(ids[j]),0)
     assert.equal(lift.getY(ids[j]),0)
    }
   }
   const pose=(tick:number)=>{
    change(false,tick)
    return beds.flatMap(b=>b.morphTargetInfluences!)
   }
   const initial=pose(31)
   for(let tick=32;tick<=512;tick+=4){
    change(false,tick)
    for(const bed of beds){
     const [x,z,lift]=bed.morphTargetInfluences!
     assert(Math.hypot(x,z)<=1.021&&Math.abs(lift)<1)
     const yaw=1.01+bed.rotation.y
     // The poles lie on both sides of the fence. Compare wind direction
     // in world space, including the weaker part of each gust.
     assert(x*Math.cos(yaw)+z*Math.sin(yaw)>0)
    }
   }
   assert.notDeepEqual(pose(274),initial)
   assert.deepEqual(pose(31),initial)
  }
  change(true)
  for(const g of shared)assert.equal(g.drawRange.count,g.userData.flowerCount)
  change(false)
  for(const g of shared)assert.equal(g.drawRange.count,Infinity)
 }
 console.log(low?'Performance':'Full',total,'beds on ten Challenge tracks. Maximum triangles per bed',peak)
}

// Test coverage in all four quadrants. In particular, the material
// used on adjacent timber must never acquire translucent fringes.
const sheet=geranium()
assert.deepEqual(sheet,geranium())
for(let k=0;k<4;k++){
 let covered=0
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=4*(x+(k%2)*128+256*(y+(k>>1)*128))
  if(k===3){
   for(let j=0;j<4;j++)assert.equal(sheet[i+j],255)
  }else{
   if(!x||!y||x===127||y===127)assert.equal(sheet[i+3],0)
   if(sheet[i+3]>127)covered++
  }
 }
 if(k!==3)assert(covered>5500&&covered<11500)
}

// A plant has to retain its colour and normals in a batch with a post.
for(const low of [false,true]){
 let peak=0
 for(let k=0;k<8;k++){
  const p=new T.Group()
  pot(p,0,0,k,low)
  const g=(p.children[0] as T.Mesh<T.BufferGeometry>).geometry
  const {position:a,color,normal}=g.attributes
  const triangles=g.index!.count/3
  peak=Math.max(peak,triangles)
  assert.ok(triangles<=(low?730:3100))
  assert.ok(g.index!.array.every(i=>i<a.count))
  assert.ok(color.array.every(Number.isFinite))
  for(let i=0;i<a.count;i++){
   assert.ok(Math.hypot(a.getX(i),a.getZ(i))<.28)
   assert.ok(a.getY(i)>=0&&a.getY(i)<.655)
   assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5)
  }
  const duplicate=new T.Group()
  pot(duplicate,0,0,k,low)
  assert.deepEqual((duplicate.children[0] as T.Mesh).geometry.attributes.position.array,a.array)
  box(p,0xcccccc,1,1,0,.2,2,.2)
  bake(p,true)
  assert.equal(p.children.length,1)
  const combined=p.children[0] as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
  assert.ok(combined.material.vertexColors&&combined.material.alphaTest>0)
  assert.ok(combined.material.map?.isTexture)
  const before=g.attributes.uv,after=combined.geometry.attributes.uv
  assert.equal(before.count,a.count)
  assert.equal(after.count,combined.geometry.attributes.position.count)
  assert.deepEqual(after.array.slice(0,before.count*2),before.array)
  assert.ok(after.array.slice(before.count*2).every(x=>x===.75))
  assert.deepEqual(combined.geometry.attributes.color.array.slice(0,color.array.length),color.array)
 }
 console.log(low?'Performance':'Full','planter triangles',peak)
}

import {banks} from '../web/oasis'
// Neither the lowest rock nor the tip of a palm may encroach on
// the measured width of the water. Check the low lens and reset.
for(const low of [true,false]){
 let runs=0,trees=0,peak=0,worst=Infinity,travel=0
 for(const [site,stop] of stops.entries())for(const base of coursesAt(site)){
  const c=visit(base,site,0,stop.sand)
  for(const g of c.g.filter(g=>g.k===2)){
   const parent=new T.Group()
   const update=banks(parent,c,g,low)
   const o=parent.children[0] as T.Mesh<T.BufferGeometry>
   const geo=o.geometry
   const {position:p,normal:n}=geo.attributes
   // Every fracture has a real projection, even for near-vertical
   // faces. Keep the foliage on a neutral texel in the same batch.
   const mat=o.material as T.MeshStandardMaterial
   const map=mat.map as T.DataTexture
   assert(map?.isDataTexture&&map.generateMipmaps)
   assert.equal(mat.bumpMap,low?null:map)
   const uv=geo.attributes.uv
   assert.equal(uv.count,p.count)
   const end=geo.userData.stoneVertices
   assert(end>0&&end%3===0&&end<p.count)
   for(let i=0;i<end;i+=3){
    const a=uv.getX(i+1)-uv.getX(i),b=uv.getY(i+1)-uv.getY(i)
    const c=uv.getX(i+2)-uv.getX(i),d=uv.getY(i+2)-uv.getY(i)
    assert(Math.abs(a*d-b*c)>1e-10)
   }
   const {trunks,bed}=geo.userData
   const [first,last]=bed
   assert(first>geo.userData.liningEnd&&last>first)
   assert.equal((last-first)%(low?50:85),0)
   let high=0
   for(let i=first;i<last;i++)high=Math.max(high,p.getY(i))
   assert(high>.32&&high<.48)
   const textured=new Set<number>()
   for(const [a,b] of trunks){
    assert(a>=last&&b<=p.count&&b>a)
    let min=Infinity,max=-Infinity
    for(let i=a;i<b;i++){
     textured.add(i)
     min=Math.min(min,uv.getY(i))
     max=Math.max(max,uv.getY(i))
     assert(Number.isFinite(uv.getX(i)))
    }
    assert(max-min>1.6)
   }
   for(let i=end;i<p.count;i++){
    if(textured.has(i))continue
    assert.equal(uv.getX(i),.5)
    assert.equal(uv.getY(i),.5)
   }
   const lining=geo.userData.liningEnd
   const strips=Math.ceil(g.l/.16)+1
   assert.equal(lining-end,8*strips)
   for(let i=end;i<lining;i+=4){
    const clearance=Math.abs(p.getX(i))-g.w/2
    assert(clearance>.00099&&clearance<.00101)
    assert(Math.abs(p.getY(i+1)-.064)<.00001)
    assert(Math.abs(p.getX(i+3))>g.w/2+.44)
    const t=((i-end)/4)%strips
    assert(Math.abs(p.getZ(i)+.012+(g.l-.024)*t/(strips-1))<1e-5)
    for(let j=i;j<i+4;j++)assert(p.getY(j)<.068)
   }
   const count=geo.index!.count
   assert.ok(geo.index!.array.every(i=>i<p.count))
   assert.ok(count/3<(low?8000:16000))
   peak=Math.max(peak,count/3)
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    assert.ok(Math.abs(x)>g.w/2)
    assert.ok(y>=-.012&&y<3.65)
    assert.ok(z<=.6&&z>=-g.l-.6)
    assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.999)
    if(i<end||i>=lining)worst=Math.min(worst,Math.abs(x)-g.w/2)
   }
   update(true)
   const fixed=geo.drawRange.count
   assert.equal(trunks.length>0,fixed<count)
   if(fixed<count){
    assert.equal(site,0);trees++
    const [across,along,wave,lag]=geo.morphAttributes.position
    assert(geo.morphTargetsRelative)
    for(let i=0;i<p.count;i++){
     const max=across.getX(i)*1.021
     const rise=Math.hypot(wave.getY(i),lag.getY(i))
     assert.equal(across.getX(i),along.getZ(i))
     assert(max>=0&&rise<.029)
     if(p.getY(i)<.7)assert.equal(max+rise,0)
     travel=Math.max(travel,max)
     const gap=Math.abs(p.getX(i))-max-g.w/2
     assert(gap>0)
     if(i<end||i>=lining)worst=Math.min(worst,gap)
     assert(p.getZ(i)+max<=.6&&p.getZ(i)-max>=-g.l-.6)
    }
    const pose=(tick:number)=>{
     update(false,tick)
     const [x,z,y,q]=o.morphTargetInfluences!
     const yaw=1.01-Math.atan2(...g.d)
     assert(Math.hypot(x,z)<=1.021&&Math.hypot(y,q)<=1)
     assert(x*Math.cos(yaw)+z*Math.sin(yaw)>0)
     return [x,z,y,q]
    }
    const start=pose(45)
    for(let tick=46;tick<1200;tick+=3)assert.notDeepEqual(pose(tick),start)
    update(true,1801)
    assert.equal(geo.drawRange.count,fixed)
    assert.deepEqual(pose(45),start)
   }else assert(!o.morphTargetInfluences)
   for(let j=0;j<fixed;j++)assert.ok(p.getY(geo.index!.getX(j))<.49)
   update(false);assert.equal(geo.drawRange.count,Infinity)
   runs++
  }
 }
 assert.ok(trees>0&&runs>=10)
 assert(travel>.04&&travel<.081)
 console.log({low,runs,trees,peak,worst,travel})
}
