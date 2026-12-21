import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Line3,Vector3} from 'three'
import {visit,coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {landmarks} from '../web/limb'

// Only texture painting needs a DOM. Run the unmodified rig, limb
// solver and both passes of the tail with their actual shared buffer.
import './rig-canvas'
const {pair}=await import('../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const low of [true,false]){
 const raw=readFileSync(low?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
 const c=visit(coursesAt(0)[3],0,0,false)
 const run=new Run(wasm,c,0,0)
 const actor=pair(scene,0,c.mode,low,c),{tail,bones}=actor
 const p=tail.mesh.geometry.attributes.position
 const n=p.count/(3*tail.ends.length)-1
 const prev=new Vector3(),vel=new Vector3(),v=new Vector3()
 let step=0,accel=0
 const centre=(j:number)=>{
  const sum=new Vector3()
  for(let k=0;k<3;k++)sum.add(v.fromBufferAttribute(p,j*3+k))
  return sum.divideScalar(3).applyMatrix4(bones[0].matrix)
 }
 // Alongside the trailing hocks, inspect the fold of the forelegs
 // over the same rail. The straps have six points per cross section.
 const span=new Line3(),near=new Vector3()
 let foreCount=0,rise=0,clearance=Infinity,tightest=180
 const frames=new Map<number,typeof p.array>()
 let overlap=0,total=0,clear=0,worst=1
 for(let i=1;i<=840;i++){
  const cmd=empty()
  cmd[6]=0
  if(i<=3)cmd[5]=1
  run.step(cmd)
  if(i<717)continue
  const s=run.s,arc=s[19]
  actor.pose(s,i/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
  const line=Array.from({length:n+1},(_,i)=>centre(i)),tip=line[n]
  const delta=tip.clone().sub(prev)
  if(i>717)step=Math.max(step,delta.length())
  if(i>718)accel=Math.max(accel,delta.distanceTo(vel))
  prev.copy(tip);vel.copy(delta)
  if(i%11===0)frames.set(i,p.array.slice())
  if(arc>.28&&arc<.56)for(const leg of [1,3]){
   const bind=landmarks(leg)
   const chain=bind.map((q,k)=>q.clone().applyMatrix4(bones[3+4*leg+Math.min(k,3)].matrix))
   const [blade,elbow,knee]=chain
   for(let j=0;j<4;j++)assert(Math.abs(chain[j+1].distanceTo(chain[j])-bind[j+1].distanceTo(bind[j]))<1e-6)
   const angle=blade.clone().sub(elbow).angleTo(knee.clone().sub(elbow))
   tightest=Math.min(tightest,angle*180/Math.PI)
   foreCount++
   rise+=Math.abs(knee.y-elbow.y)
   const pos=actor.reins[leg===1?0:1][0].leather.geometry.attributes.position
   for(let j=0;j<pos.count;j+=6){
    span.end.setScalar(0)
    for(let k=0;k<6;k++)span.end.add(v.fromBufferAttribute(pos,j+k))
    span.end.divideScalar(6)
    if(j>0)clearance=Math.min(clearance,span.closestPointToPoint(knee,true,near).distanceTo(knee))
    span.start.copy(span.end)
   }
  }
  if(arc<.36||arc>.78)continue
  // The projected clearance is a silhouette measurement. Approximate
  // the centre of the hoof from the shoe and fetlock, measuring to the
  // long central lock in the vertical plane along the line of travel.
  // Allow about 7 cm radius each for the hoof and the bundle.
  const rooms=[]
  for(const leg of [0,2]){
   const fetlock=landmarks(leg)[3].applyMatrix4(bones[5+leg*4].matrix)
   const shoe=landmarks(leg)[4].applyMatrix4(bones[6+leg*4].matrix)
   const hoof=fetlock.lerp(shoe,.72)
   let gap=Infinity
   for(let j=1;j<=n;j++){
    const a=line[j-1],b=line[j],dx=b.x-a.x,dy=b.y-a.y
    const t=Math.max(0,Math.min(1,((hoof.x-a.x)*dx+(hoof.y-a.y)*dy)/(dx*dx+dy*dy)))
    gap=Math.min(gap,Math.hypot(a.x+t*dx-hoof.x,a.y+t*dy-hoof.y))
   }
   if(gap<.144)overlap++
   clear+=gap;total++;worst=Math.min(worst,gap)
   rooms.push(gap)
  }
  if(i%6===0)console.log(i,...[arc,tip.y-line[0].y,...rooms].map(x=>Number(x.toFixed(3))))
 }
 console.log({low,step,accel,overlap,total,mean:clear/total,worst})
 console.log({low,foreCount,tightest,clearance,meanOffset:rise/foreCount})
 assert(foreCount>=60&&rise/foreCount<.033)
 assert(tightest>31&&clearance>.16)
 assert.equal(total,92)
 assert.equal(overlap,0)
 assert(worst>.2&&clear/total>.36)
 assert(step<.08&&accel<.035)
 assert.equal(frames.size,11)
 const replay=new Run(wasm,c,0,0,0,0,run.finish())
 for(const [tick,snapshot] of [...frames].reverse()){
  replay.seek(tick)
  const s=replay.s
  actor.pose(s,tick/120,0,replay.landingAt(s),false,replay.prepared,replay.leanAt(s),replay.lookAt())
  assert.deepEqual(p.array,snapshot)
 }
}
