import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Triangle,Vector3} from 'three'
import {visit,coursesAt} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {landmarks} from '../web/limb'
import {PoseBuffer,foreCarry} from '../web/pose'

// Only texture painting needs a DOM. Run the unmodified rig, limb
// solver and both passes of the tail with their actual shared buffer.
const noop=()=>{}
const gradient=()=>({addColorStop:noop})
const paint=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(ctx,k)=>Reflect.get(ctx,k)??noop})
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>paint})},Path2D:class{}})
const {pair}=await import('../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const low of [true,false]){
 const mount=low?0:3
 const c=visit(coursesAt(0)[3],0,mount,false,!low)
 const run=new Run(wasm,c,0,0),zones=paceSections(c)
 const raw=readFileSync(low?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
 const actor=pair(scene,0,c.mode,low,c),{tail,bones}=actor
 const geometry=tail.mesh.geometry,p=geometry.attributes.position,faces=geometry.index!.array
 const v=new Vector3(),delta=v.clone(),prior=v.clone(),tri=new Triangle()
 const positions=new Float64Array(3*p.count),velocity=positions.slice()
 const samples=new Map<number,typeof p.array>(),motion=new PoseBuffer()
 let step=0,accel=0,room=Infinity,turn=0,change=0,poses=0,last=-10,streak=0,swap=0
 let onChange=0,origin=0,bow=0
 const n=p.count/(3*tail.ends.length)-1
 let shaft=0,core=0,flick=0,spread=0
 // Three vertices form each section. Compare their centre to the dock
 // in the travelling frame so the roll of the pelvis is accounted for.
 function height(f:number){
  const j=3*Math.round(n*f),centre=new Vector3()
  for(let k=0;k<3;k++)centre.add(v.fromBufferAttribute(p,j+k))
  return centre.divideScalar(3).applyMatrix4(bones[0].matrix).y
 }
 function pose(r:Run,s=r.s){
  actor.pose(s,s[0]/120,0,r.sinceTouchdown(s),false,r.prepared,r.leanAt(s),r.lookAt(s),18,r.shoesAt(s))
 }
 // Check fractional frames at the lead handover. Compare the actual
 // grips, knees, hocks, feet and hair tips with the two tick endpoints.
 function markers(s:Float32Array){
  pose(run,s)
  const points=actor.limbs.map(({hand},i)=>{
   assert(actor.reins[i][0].last.distanceTo(hand.position)<1e-6)
   return hand.position.clone()
  })
  actor.feet.forEach(({matrix},i)=>{
   const toe=new Vector3().setFromMatrixPosition(matrix)
   v.fromArray(s,48+4*i)
   if(i%2&&!(s[15]&(1<<i)))v.x+=foreCarry(s)
   assert(toe.distanceTo(v)<1e-6)
   points.push(toe,landmarks(i)[2].applyMatrix4(bones[5+4*i].matrix))
  })
  return points.concat(tail.ends.map(tip=>tip.clone().applyMatrix4(bones[0].matrix)))
 }
 // Ask for a change on landing, right to left on Thalia and left to
 // right on Selene. Also sample the next effort and the bend after water.
 for(let tick=1;tick<=2110;tick++){
  motion.previous.set(run.s)
  const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
  if(tick<=3)cmd[5]=1
  if((!low&&tick===181)||tick===638)cmd[5]=16
  run.step(cmd,e=>{if(e.type===13&&tick>630)change=tick})
  if(tick===630){
   assert.equal(run.landingAt(),0)
   assert.equal(run.s[8],low?1:-1)
  }
  if(tick===246||tick===change){
   const from=markers(motion.previous),to=markers(run.s)
   for(const a of [0,.25,.5,.75,1]){
    markers(motion.sample(run.s,a)).forEach((point,i)=>{
     const offset=point.distanceTo(v.lerpVectors(from[i],to[i],a))
     if(a===0)origin=Math.max(origin,offset)
     bow=Math.max(bow,offset)
    })
   }
  }
  if(!(tick>=630&&tick<=694||tick>=719&&tick<=724||tick>=865&&tick<=876||tick>=2101))continue
  poses++;pose(run)
  if(tick===638){
   shaft=height(.2)-height(0)
   core=height(1)-height(0)
  }
  if(tick===646||tick===665){
   const dock=height(0)
   const heights=tail.ends.map(tip=>v.copy(tip).applyMatrix4(bones[0].matrix).y-dock).sort((a,b)=>a-b)
   const top=heights[Math.floor(.9*heights.length)]
   if(tick===646)flick=top
   else spread=top-heights[Math.floor(.1*heights.length)]
  }
  if(tick>2000)turn=Math.max(turn,Math.abs(run.leanAt()))
  if(tick===638||tick===665||tick===change||tick===change+5||tick===2110)samples.set(tick,p.array.slice())
  // In the travelling horse frame, a snap shows up in the second
  // difference even if the tip was already moving fast.
  streak=tick===last+1?streak+1:0
  last=tick
  let move=0,changeOfStep=0
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(bones[0].matrix)
   delta.subVectors(v,prior.fromArray(positions,3*i))
   if(streak)move=Math.max(move,delta.lengthSq())
   if(streak>=2)changeOfStep=Math.max(changeOfStep,delta.distanceToSquared(prior.fromArray(velocity,3*i)))
   v.toArray(positions,3*i)
   delta.toArray(velocity,3*i)
  }
  step=Math.max(step,move);accel=Math.max(accel,changeOfStep)
  if(tick===change||tick===change+1)onChange=Math.max(onChange,changeOfStep)
  if(tick===change)swap=move
  // Test the 79 mm envelope at each moving hock against the actual
  // triangles, including guard hairs. Skip only triangles entirely
  // behind the nearest distance already measured.
  for(const leg of [0,2]){
   const hock=landmarks(leg)[2].applyMatrix4(bones[5+4*leg].matrix)
   const rear=hock.x-Math.sqrt(room)
   for(let i=0;i<faces.length;i+=3){
    const a=3*faces[i],b=3*faces[i+1],c=3*faces[i+2]
    if(positions[a]<rear&&positions[b]<rear&&positions[c]<rear)continue
    tri.a.fromArray(positions,a);tri.b.fromArray(positions,b);tri.c.fromArray(positions,c)
    tri.closestPointToPoint(hock,v)
    room=Math.min(room,v.distanceToSquared(hock))
   }
  }
 }
 const replay=new Run(wasm,c,0,0,0,0,run.finish())
 for(const [tick,positions] of [...samples].reverse()){
  replay.seek(tick);pose(replay)
  assert.deepEqual(p.array,positions)
 }
 console.log({low,shaft,core,flick,spread,poses,turn,change,origin,bow,step:Math.sqrt(step),swap:Math.sqrt(swap),accel:Math.sqrt(accel),onChange:Math.sqrt(onChange),room:Math.sqrt(room)-.079})
 assert.equal(change,666);assert.equal(samples.size,5)
 // The weight of the centre keeps the shaft down. Guard hairs flick up
 // a few frames later and drop at different times through hind support.
 assert(Math.abs(shaft)<.065&&core<.22,'The whole tail lifted as one at first support')
 assert(flick>.09&&flick>core+.07&&spread>.22,'The free ends lost their delayed flick')
 assert(turn>.6&&run.s[8]===(low?-1:1))
 assert(room>.08**2,'A strand crossed the hock envelope')
 assert(step<.1**2&&accel<.05**2&&onChange<.015**2,'Tail snapped between ticks')
 assert(origin<1e-6&&bow<.003,'Discontinuous pose on the lead change')
}
