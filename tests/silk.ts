import assert from 'node:assert/strict'
import * as T from 'three'
import {paleLocks} from '../web/gpu-coat'
import {MeshStandardNodeMaterial} from 'three/webgpu'
import {plume} from '../web/tail'
import {fibres,fringeTexture} from '../web/mane'
import {V} from '../web/mesh'

for(let mount=0;mount<6;mount++)for(const low of [false,true]){
 const hair=plume(new T.Group(),low,mount)
 const core=hair.mesh.geometry
 const shell=hair.mesh.getObjectByName('Tail guard hairs') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
 // The solid central shaft has a 13–23 mm radius at 25% length.
 // An opacity change must never fatten the central locks.
 hair.set(0,0,0,0,0,0,0)
 const p=core.attributes.position,step=3*(low?14:22)
 // Hair anchors must stay fixed relative to the moving rump when
 // the dock lifts. The 3 vertices of each cross-section can rotate.
 const anchors=()=>hair.ends.map((_,i)=>{
  const v=V()
  for(let j=0;j<3;j++)v.add(V().fromBufferAttribute(p,i*step+j))
  return v.divideScalar(3)
 })
 const rest=anchors()
 const lateral=rest.map(a=>a.z)
 const width=Math.max(...lateral)-Math.min(...lateral)
 assert.ok(width>.13&&width<.145)
 hair.set(3.2,8,1.4,.36,.08,0,0,.035,1,0,V(),.93)
 anchors().forEach((a,i)=>assert.ok(a.distanceTo(rest[i])<.000001))
 hair.set(0,0,0,0,0,0,0)
 for(let i=0;i<(low?32:81);i++){
  const point=(j:number)=>V().fromBufferAttribute(p,i*step+3*(low?3:5)+j)
  const radius=point(0).distanceTo(point(1))/Math.sqrt(3)
  assert.ok(radius>.011&&radius<(low?.068:.039),String(radius))
 }
 assert(shell&&!shell.castShadow&&!shell.material.depthWrite&&shell.material.transparent&&shell.material.forceSinglePass)
 assert.equal(shell.material.map,fibres)
 const outer=shell.geometry
 assert.equal(shell.material.alphaMap,fringeTexture)
 assert.equal(fringeTexture.channel,1)
 const strip=outer.attributes.uv1
 assert.equal(strip.count,p.count)
 for(let i=low?34:81;i<hair.ends.length;i++){
  for(let k=i*step;k<(i+1)*step;k+=3){
   const [a,b,c]=[0,1,2].map(j=>strip.getX(k+j)).sort((a,b)=>a-b)
   assert(a===0&&c===1&&b>.45&&b<.55)
   for(let j=k;j<k+3;j++)assert(Math.abs(strip.getY(j)-(k-i*step)/(step-3))<1e-6)
  }
 }
 const dense=low?34:81,join=low?10:16
 assert.equal(core.drawRange.count,dense*join*6*3)
 assert.equal(outer.index!.count,(hair.ends.length*(step/3-1)-dense*join)*6*3)
 // Every link in every lock occurs exactly once across both draws.
 const seen=new Set<number>()
 for(let j=0;j<core.index!.count;j+=18){
  const a=core.index!.getX(j),root=Math.floor(a/step),section=(a%step)/3
  assert.equal(j<core.drawRange.count,root<dense&&section<join)
  assert(!seen.has(a));seen.add(a)
 }
 const alpha=outer.attributes.color
 for(let i=0;i<dense;i++){
  let w=alpha.getW(i*step+3*join)
  assert(w>.95)
  for(let k=join+1;k<step/3;k++){
   const next=alpha.getW(i*step+3*k)
   assert(next<w)
   w=next
  }
  assert.equal(w,0)
 }
 assert.deepEqual(outer.index!.array,core.index!.array.slice(core.drawRange.count))
 for(const field of ['position','normal','uv'])assert.equal(outer.attributes[field],core.attributes[field])
 const {color,position,normal}=outer.attributes
 let min=1,max=0
 for(let i=dense*step;i<color.count;i++){
  min=Math.min(min,color.getW(i));max=Math.max(max,color.getW(i))
 }
 // Selene's fuller fringe has more coverage at both densities.
 if(mount===3){
  assert.ok(low?min>.4&&min<.44&&max>.6&&max<.65:min>.31&&min<.35&&max>.48&&max<.53)
 }else assert.ok(min>.12&&max<.6)
 const pose=(tick:number)=>hair.set(3+tick/120,7.6,2.3+.081*tick,.28,.13,0,0,tick/120,1,.11,V(),.938)
 // Measure the arc of the last third along each solid lock. A few
 // thin outliers cannot disguise a blunt edge on the opaque core.
 const n=step/3-1
 // On the grey, the outer locks catch more light past the dark dock.
 // Measure the widths halfway down, then check the taper to a point.
 if(mount===3){
  const start=low?34:81,count=hair.ends.length-start
  const section=(j:number)=>{
   let red=0,radius=0
   for(let i=start;i<hair.ends.length;i++){
    const at=i*step+j*3
    red+=color.getX(at)
    const a=V().fromBufferAttribute(p,at),b=V().fromBufferAttribute(p,at+1)
    radius+=a.distanceTo(b)/Math.sqrt(3)
   }
   return {red:red/count,radius:radius/count}
  }
  const root=section(0),middle=section(Math.round(n*.52)),tip=section(n)
  // The undercoat catches the light early, leaving a smaller
  // increase in brightness from the midpoint to the bleached tip.
  assert.ok(middle.red>2.3*root.red&&middle.red<2.7*root.red)
  assert.ok(tip.red>1.16*middle.red&&tip.red<1.25*middle.red)
  assert.ok(middle.radius>.0118&&middle.radius<.0126)
  assert.ok(root.radius<.007&&tip.radius===0)
 }
 const endLengths=()=>{
  const lengths=Array.from({length:low?34:81},(_,i)=>{
   let last=V(),length=0
   for(let j=Math.round(.64*n);j<=n;j++){
    const a=V()
    for(let k=0;k<3;k++)a.add(V().fromBufferAttribute(p,i*step+3*j+k))
    a.divideScalar(3)
    if(j>Math.round(.64*n))length+=a.distanceTo(last)
    last=a
   }
   return length
  })
  const guide=lengths[0]
  lengths.sort((a,b)=>a-b)
  return [guide,lengths[Math.floor(lengths.length*.25)]/guide,lengths[Math.floor(lengths.length*.75)]/guide]
 }
 const [guide,q1,q3]=endLengths()
 assert(guide>.50&&guide<.54)
 assert(q1>.62&&q1<.78&&q3>.81&&q3<.95)
 console.log({low,guide,q1,q3})
 const frames=new Map()
 for(let tick=-40;tick<=70;tick+=3){
  pose(tick)
  assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
  if(tick%4===0)frames.set(tick,[position.array.slice(),normal.array.slice()])
 }
 for(const [tick,[p,n]] of [...frames.entries()].reverse()){
  pose(tick)
  assert.deepEqual(p,position.array)
  assert.deepEqual(n,normal.array)
 }
 console.log('Tail',mount,core.drawRange.count/3,outer.index!.count/3,'triangles',frames.size,'reverse seeks')
}

// Follow the centre of the shaft and the middle 80 percent of locks
// in the local profile plane. A few long flyaways cannot pass this test.
for(const low of [false,true]){
 const t=plume(new T.Group(),low)
 const n=low?13:21,p=t.mesh.geometry.attributes.position
 const center=(i:number,j:number)=>{
  const a=3*(i*(n+1)+j),v=new T.Vector3()
  for(let k=0;k<3;k++)v.add(new T.Vector3().fromBufferAttribute(p,a+k))
  return v.multiplyScalar(1/3)
 }
 for(const speed of [0,3,8]){
  const widths=[],side=[]
  for(let frame=0;frame<36;frame++){
   t.set(1.4+frame/60,speed,2*Math.PI*frame/36,0,.17,0,0)
   const j=Math.round(n*.55),v=center(0,j+1).sub(center(0,j-1)).normalize()
   const line=new T.Vector3(-v.y,v.x,0).normalize()
   const a=t.ends.map((_,i)=>center(i,j).dot(line)).sort((x,y)=>x-y)
   widths.push(a[Math.floor(.90*a.length)]-a[Math.floor(.1*a.length)])
   side.push(center(0,j).z)
  }
  const min=Math.min(...widths),max=Math.max(...widths)
  const sweep=Math.max(...side)-Math.min(...side)
  if(speed===0)assert(min>.06&&max<.1)
  if(speed===3)assert(min>.09&&max<.14)
  if(speed===8){
   assert(min>.12&&max<.19,'Taper collapsed or spread too far')
   assert(sweep>.065&&sweep<.15,'Lateral sweep restricted between jumps')
  }
  console.log({low,speed,min,max,sweep})
 }
}

// Profile of the free ends in a raised tail. Measure the central
// eighty percent of strands, ignoring isolated tips and their radius.
for(const low of [false,true]){
 const tail=plume(new T.Group(),low)
 const p=tail.mesh.geometry.attributes.position,n=low?13:21
 const point=(i:number,j:number)=>{
  const pos=V()
  for(let k=0;k<3;k++)pos.add(V().fromBufferAttribute(p,(n+1)*i*3+3*j+k))
  return pos.divideScalar(3)
 }
 function spread(time:number){
  tail.set(3+time,8,2.3,.28,.13,0,0,time,1,.11,V(),.938)
  const j=Math.round(n*.86),dir=point(0,j+1).sub(point(0,j-1))
  const across=V(-dir.y,dir.x,0).normalize()
  const a=tail.ends.map((_,i)=>point(i,j).dot(across)).sort((x,y)=>x-y)
  return a[Math.floor(a.length*.9)]-a[Math.floor(a.length*.1)]
 }
 const before=spread(-.1),raised=spread(.15),after=spread(.5)
 assert(raised>.19&&raised<.24&&raised>before+.034&&raised>after+.034)
 assert.equal(spread(.15),raised)
 console.log('Tail fan at 86% length',{low,before,raised,after})
}

// Pale strands keep their fibre maps, coverage and sorting when the
// node renderer installs its additional diffuse response.
for(const mount of [0,1,2,3,4,5])for(const low of [false,true]){
 const tail=plume(new T.Group(),low,mount).mesh
 const parts=[tail,tail.children[0] as T.Mesh]
 const before=parts.map(o=>o.material as T.MeshStandardMaterial)
 for(const m of before)assert.equal(!!m.userData.paleLock,mount===3)
 paleLocks(tail)
 for(const [i,part] of parts.entries()){
  const a=before[i],b=part.material
  if(mount!==3){assert.equal(a,b);continue}
  assert(b instanceof MeshStandardNodeMaterial)
  for(const k of ['map','alphaMap','roughness','side','depthWrite','transparent','forceSinglePass','vertexColors'] as const)
   assert.equal(b[k],a[k])
  assert.equal(typeof b.setupLightingModel().direct,'function')
 }
}
