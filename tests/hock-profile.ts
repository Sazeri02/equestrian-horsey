import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Triangle,Vector3} from 'three'
import {visit,coursesAt} from '../content/circuit'
import {paceSections,Pace} from '../content/pace'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {landmarks} from '../web/limb'
import {cinematicModel} from '../web/detail'

// Run the same poses as the rear inspection lens in flying-change.mjs.
// Skip only the painting calls. Skinning and tail motion use the game rig.
const noop=()=>{}
const gradient=()=>({addColorStop:noop})
const paint=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(ctx,k)=>Reflect.get(ctx,k)??noop})
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>paint})},Path2D:class{}})
const {pair}=await import('../web/pair')
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const level of ['compact','regular','cinematic']){
 const low=level==='compact'
 const bytes=readFileSync(low?'public/thalia-lite.glb':'public/thalia.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 const c=visit(coursesAt(0)[3],0,0,false)
 const run=new Run(wasm,c,0,0),zones=paceSections(c)
 const actor=pair(level==='cinematic'?cinematicModel(scene):scene,0,c.mode,low,c)
 const {horse,bones,tail}=actor
 const p=horse.geometry.attributes.position,g=tail.mesh.geometry,hair=g.attributes.position,faces=g.index!.array
 const tri=new Triangle(),point=new Vector3()
 const legs=[0,2].map(leg=>{
  const shaft:number[]=[],joint:number[]=[]
  for(let i=0;i<p.count;i++){
   if(p.getX(i)>-.3||Math.sign(p.getZ(i))!==leg-1)continue
   if(Math.abs(p.getY(i)-.484)<.013)shaft.push(i)
   if(Math.abs(p.getY(i)-.562)<.013)joint.push(i)
  }
  return {leg,shaft,joint}
 })
 let room=Infinity,min=Infinity,max=0,frames=0
 for(let tick=1;tick<=690;tick++){
  const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
  if(tick<=3)cmd[5]=1
  if(tick===638)cmd[5]=16
  run.step(cmd)
  if(![604,614,624,630,638,646,654,665,666,670,690].includes(tick))continue
  const s=run.s
  if(tick===630)assert.equal(run.landingAt(),0)
  actor.pose(s,tick/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),run.lookAt(s),18,run.shoesAt(s))
  actor.root.updateMatrixWorld(true)
  const inverse=bones[0].matrix.clone().invert()
  for(const {leg,shaft,joint} of legs){
   const axis=bones[5+4*leg].matrix
   const hock=landmarks(leg)[2].applyMatrix4(axis).applyMatrix4(inverse)
   const lateral=new Vector3(0,0,1).transformDirection(axis)
   let radius=0
   const width=(row:number[])=>{
    let a=Infinity,b=-Infinity
    for(const i of row){
     const z=horse.getVertexPosition(i,point).dot(lateral)
     if(row===joint)radius=Math.max(radius,point.applyMatrix4(inverse).distanceTo(hock))
     a=Math.min(a,z);b=Math.max(b,z)
    }
    return b-a
   }
   const w=width(shaft),h=width(joint)
   min=Math.min(min,h/w);max=Math.max(max,h/w)
   assert(w>.065&&h<.115)
   const toe=point.setFromMatrixPosition(actor.feet[leg].matrix)
   assert(toe.distanceTo(new Vector3().fromArray(s,48+4*leg))<1e-6)
   // Clear a sphere enclosing this posed joint band. Only skip tail
   // triangles entirely behind the current closest approach.
   let nearest=Infinity
   for(let i=0;i<faces.length;i+=3){
    const a=faces[i],b=faces[i+1],c=faces[i+2]
    const rear=hock.x-Math.sqrt(nearest)
    if(hair.getX(a)<rear&&hair.getX(b)<rear&&hair.getX(c)<rear)continue
    tri.a.fromBufferAttribute(hair,a);tri.b.fromBufferAttribute(hair,b);tri.c.fromBufferAttribute(hair,c)
    nearest=Math.min(nearest,tri.closestPointToPoint(hock,point).distanceToSquared(hock))
   }
   room=Math.min(room,Math.sqrt(nearest)-radius)
   frames++
  }
 }
 console.log({level,frames,min,max,clearance:room})
 assert(frames===22&&min>1.25&&max<1.56&&room>0)
}
