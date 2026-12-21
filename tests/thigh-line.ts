import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Matrix4,SkinnedMesh} from 'three'
import {visit,coursesAt,mounts} from '../content/circuit'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {cinematicModel} from '../web/detail'
import {V,withDetail} from '../web/mesh'
import {openLeg} from '../web/thigh-line'
import './rig-canvas'

// Follow the posterior silhouette at 25 mm intervals. Intersect
// triangle edges instead of sampling just the nearest vertex.
function profile(h:SkinnedMesh,inverse:Matrix4,side:number){
 const g=h.geometry,p=g.attributes.position,ix=g.index!.array
 const points=Array.from({length:p.count},(_,i)=>{
  if(p.getZ(i)*side<.035||p.getX(i)>-.55||p.getY(i)<.58||p.getY(i)>1.25)return
  return h.getVertexPosition(i,V()).applyMatrix4(inverse)
 })
 const line=Array(13).fill(Infinity)
 for(let i=0;i<ix.length;i++){
  const j=ix[i],k=ix[i%3===2?i-2:i+1]
  if(j>=k)continue
  const a=points[j],b=points[k]
  if(!a||!b)continue
  for(let m=0;m<line.length;m++){
   const y=.79+.025*m
   if((a.y<y)===(b.y<y))continue
   line[m]=Math.min(line[m],a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))
  }
 }
 assert(line.every(Number.isFinite))
 return line.map(v=>Math.round(v*1000))
}
// A ramp or a landing pitch should not by itself change the contour.
for(const slope of [-.47,0,.38]){
 const spine=new Matrix4().makeRotationZ(slope)
 const leg=(v:number)=>new Matrix4().makeRotationZ(v).premultiply(spine)
 assert.equal(openLeg(spine,leg(-.10),leg(-.05)),1)
 assert.equal(openLeg(spine,leg(-.58),leg(-1.23)),0)
 for(let i=-75;i<=75;i++){
  const thigh=leg(.01*i)
  let last=0
  for(let j=-90;j<=77;j++){
   const u=openLeg(spine,thigh,leg(.01*j))
   assert(u>=0&&u<=1&&Math.abs(u-last)<.065)
   last=u
  }
 }
}
const {pair}=await import('../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const mode of ['Performance','Balanced','Cinematic']){
 const low=mode==='Performance',raw=readFileSync(low?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
 const model=mode==='Cinematic'?cinematicModel(scene):scene
 for(const [i,[name]] of mounts.entries()){
  const c=visit(coursesAt(0)[3],0,i,false)
  const run=new Run(wasm,c,0,0)
  const actor=withDetail(low,()=>pair(model,0,0,low,c))
  const h=actor.horse
  actor.pose(run.s,0,0,Infinity)
  actor.root.updateMatrixWorld(true)
  const inv=actor.bones[0].matrix.clone().invert()
  const index=h.geometry.morphAttributes.position!.findIndex(d=>d.name==='Left thigh contour')
  assert(index>=0)
  const p=h.geometry.attributes.position
  const n=h.geometry.attributes.normal,v=V(),a=V()
  for(const slot of [index,index+1]){
   const morph=h.geometry.morphAttributes.position![slot],turn=h.geometry.morphAttributes.normal![slot]
   for(let j=0;j<p.count;j++){
    const delta=v.fromBufferAttribute(morph,j).length()
    if(v.fromBufferAttribute(turn,j).lengthSq()){
     a.fromBufferAttribute(n,j).normalize()
     v.add(a)
     assert(Math.abs(v.length()-1)<.001&&v.dot(a)>.155)
    }
    if(p.getY(j)<.612||p.getY(j)>1.312||p.getX(j)>-.53)assert.equal(delta,0)
    assert(delta<.076)
   }
  }
  for(const sign of [1,-1]){
   const now=profile(h,inv,sign)
   const slot=index+Number(sign>0)
   const w=h.morphTargetInfluences![slot]
   h.morphTargetInfluences![slot]=0
   const before=profile(h,inv,sign)
   h.morphTargetInfluences![slot]=w
   const step=(a:number[])=>Math.max(...a.slice(1).map((x,j)=>Math.abs(x-a[j])))
   assert(w>.95&&w<=1)
   assert(step(before)>40)
   assert(step(now)<25)
   assert(now[6]-before[6]>=25)
   console.log(mode,name,sign,'largest change over 25 mm',step(before),step(now))
  }

  // The same weights drive every mesh. Check the 120 Hz handover
  // through a start, five efforts, landing and a camera seek.
  if(low&&i===0){
   const weights=()=>h.morphTargetInfluences!.slice(index,index+2)
   let last=weights(),peak=0,jumps=0,air=false
   const keys=new Map<number,number[]>()
   const draw=(ride=run)=>{
    const s=ride.s
    actor.pose(s,s[0]/120,0,ride.landingAt(s),false,ride.prepared,ride.leanAt(s),ride.lookAt(),ride.rec.version,ride.shoesAt(s))
    return weights()
   }
   const cmd=empty();cmd[6]=0
   for(let tick=1;tick<1796;tick++){
    cmd[5]=Number(tick<=3)
    run.step(cmd)
    const now=draw(),arc=run.s[19]
    if(arc>=0&&!air)jumps++
    air=arc>=0
    for(let j=0;j<2;j++){
     peak=Math.max(peak,Math.abs(now[j]-last[j]))
     if(arc>=.16&&arc<=.76)assert.equal(now[j],0)
    }
    if([142,730,1055].includes(tick))keys.set(tick,now)
    last=now
   }
   console.log({peak,jumps})
   assert.equal(jumps,5)
   assert(peak<.17)
   const replay=new Run(wasm,c,0,0,0,0,run.finish())
   for(const [tick,value] of keys){
    replay.seek(tick)
    assert.deepEqual(draw(replay),value)
   }
  }
 }
}
