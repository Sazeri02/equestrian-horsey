import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {visit,coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {landmarks} from '../web/limb'
import {PoseBuffer} from '../web/pose'

// Only texture painting needs a DOM. Run the unmodified rig, limb
// solver and both passes of the tail with their actual shared buffer.
const noop=()=>{}
const gradient=()=>({addColorStop:noop})
const paint=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(ctx,k)=>Reflect.get(ctx,k)??noop})
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>paint})},Path2D:class{}})
const {pair}=await import('../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const c=visit(coursesAt(0)[3],0,1,false)
const raw=readFileSync('public/thalia-lite.glb')
const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
const actor=pair(scene,1,c.mode,true,c),{tail,bones}=actor
function markers(run:Run,s=run.s,ready=run.prepared){
 actor.pose(s,s[0]/120,0,run.sinceTouchdown(s),false,ready,run.leanAt(s),run.lookAt(s),18,run.shoesAt(s))
 const points=[
  new Vector3(1.377,1.507,0).applyMatrix4(bones[2].matrix),
  actor.torso.position.clone(),actor.face.position.clone(),
  new Vector3(-.735,1.61,0).applyMatrix4(bones[0].matrix)
 ]
 for(const [i,{hand}] of actor.limbs.entries()){
  assert(actor.reins[i][0].last.distanceTo(hand.position)<1e-6)
  points.push(hand.position.clone())
 }
 actor.feet.forEach(({matrix},i)=>{
  const toe=new Vector3().setFromMatrixPosition(matrix)
  assert(toe.distanceTo(new Vector3().fromArray(s,48+4*i))<1e-6)
  points.push(toe,landmarks(i)[2].applyMatrix4(bones[5+4*i].matrix))
 })
 return points.concat(tail.ends.map(p=>p.clone().applyMatrix4(bones[0].matrix)))
}

// Ride Orion through the first three rails. Lengthening cuts the first
// interval between touchdown and launch from 77 ticks to only 44.
for(const extend of [false,true]){
 const run=new Run(wasm,c,1,0),motion=new PoseBuffer(),s=run.s
 const launches:number[]=[],lands:number[]=[],saved=new Map<number,Vector3[]>()
 let seam=0,bow=0,tipStep=0,bitStep=0,prev:Vector3[]=[]
 for(let tick=1;tick<=1100&&lands.length<3;tick++){
  const cmd=empty();cmd[6]=0;cmd[2]=Number(extend&&tick>406)
  if(tick<=3)cmd[5]=1
  motion.previous.set(s)
  const ready=run.prepared
  run.step(cmd,e=>{
   if(e.type===3)launches.push(tick)
   if(e.type===12)lands.push(tick)
  })
  // A fix at the join must not just move the snap a few ticks earlier.
  if(extend&&tick>=605&&tick<=640){
   const here=markers(run)
   if(prev.length){
    bitStep=Math.max(bitStep,prev[0].distanceTo(here[0]))
    for(let i=here.length-tail.ends.length;i<here.length;i++)
     tipStep=Math.max(tipStep,prev[i].distanceTo(here[i]))
   }
   if([622,634,635].includes(tick))saved.set(tick,here)
   prev=here
  }
  if(launches.at(-1)!==tick&&lands.at(-1)!==tick)continue
  const from=markers(run,motion.previous,ready),to=markers(run)
  for(const a of [0,.25,.5,.75]){
   const displayed=markers(run,motion.sample(s,a))
   displayed.forEach((point,i)=>{
    const error=point.distanceTo(new Vector3().lerpVectors(from[i],to[i],a))
    if(!a)seam=Math.max(seam,error)
    bow=Math.max(bow,error)
   })
  }
 }
 assert.equal(lands.length,3)
 assert.equal(launches[1]-lands[0],extend?44:77)
 console.log({extend,launches,lands,seam,bow,bitStep,tipStep})
 assert(seam<.0001&&bow<.004,'Interrupted motion at a combination boundary')
 if(extend){
  assert(bitStep<.05&&tipStep<.13)
  const replay=new Run(wasm,c,1,0,0,0,run.finish())
  for(const [tick,points] of [...saved].reverse()){
   replay.seek(tick)
   assert.deepEqual(markers(replay),points)
  }
 }
}
