import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Matrix4,PerspectiveCamera,SkinnedMesh,Triangle,Vector3} from 'three'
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

// Intersect the left outline with two scanlines 40 px apart in the
// 800 x 450 inspection lens. Sample the exposed leg as it extends,
// changes lead and folds back up under the thigh.
// Each entry gives the upper row and limits in pixels for the
// detailed and compact meshes, which have different relief.
const sections=new Map([[646,[198,16,18]],[665,[264,15,18]],[690,[286,25,28]]])
function taper(horse:SkinnedMesh,top:number){
 const camera=new PerspectiveCamera(25,800/450,.04,12)
 camera.position.set(-4.85,1.48,.68)
 camera.lookAt(-.86,1.22,0);camera.updateMatrixWorld()
 const p=horse.geometry.attributes.position,idx=horse.geometry.index!.array
 const screen:Vector3[]=[]
 for(let i=0;i<p.count;i++){
  if(p.getX(i)>-.4||p.getZ(i)>-.14||p.getY(i)<.63||p.getY(i)>1.32)continue
  const v=horse.getVertexPosition(i,new Vector3()).project(camera)
  screen[i]=v.set(400+400*v.x,225-225*v.y,0)
 }
 const left=(y:number)=>{
  let x=Infinity
  for(let i=0;i<idx.length;i++){
   const a=screen[idx[i]],b=screen[idx[i%3===2?i-2:i+1]]
   if(a&&b&&(a.y<y)!==(b.y<y))x=Math.min(x,a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))
  }
  return x
 }
 return left(top+40)-left(top)
}

// Follow the rear edge of the cannon, calcaneus and Achilles tendon.
// In the plane of flexion, the point should stand proud of the line
// from the cannon to the tendon even with the hock fully extended.
function hockPoint(horse:SkinnedMesh,side:number){
 const p=horse.geometry.attributes.position,idx=horse.geometry.index!.array
 const samples=[.53,.575,.615].map(y=>{
  let back=0,u=-1,v=-1,t=0
  for(let i=0;i<idx.length;i++){
   const j=idx[i],k=idx[i%3===2?i-2:i+1]
   if(j>=k||p.getZ(j)*side<=0||(p.getY(j)<y)===(p.getY(k)<y))continue
   const w=(y-p.getY(j))/(p.getY(k)-p.getY(j))
   const x=p.getX(j)+w*(p.getX(k)-p.getX(j))
   if(x<back){back=x;u=j;v=k;t=w}
  }
  assert(back<-.88)
  return ()=>horse.getVertexPosition(u,new Vector3()).lerp(horse.getVertexPosition(v,new Vector3()),t)
 })
 return (axis:Matrix4)=>{
  const inverse=axis.clone().invert()
  const [base,point,cord]=samples.map(sample=>sample().applyMatrix4(inverse).setZ(0))
  return cord.sub(base).normalize().cross(point.sub(base)).z
 }
}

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
  return {leg,shaft,joint,relief:hockPoint(horse,leg-1)}
 })
 let room=Infinity,min=Infinity,max=0,frames=0,shallow=Infinity,deep=0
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
  const section=sections.get(tick)
  if(section){
   const [top,detailed,compact]=section
   const inset=taper(horse,top)
   console.log(level,tick,'Thigh inset (px)',inset)
   assert(inset>8&&inset<(low?compact:detailed))
  }
  const inverse=bones[0].matrix.clone().invert()
  for(const {leg,shaft,joint,relief} of legs){
   const axis=bones[5+4*leg].matrix
   const depth=relief(axis)
   shallow=Math.min(shallow,depth);deep=Math.max(deep,depth)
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
 console.log({level,frames,min,max,clearance:room,shallow,deep})
 assert(shallow>.004&&deep<.028)
 assert(frames===22&&min>1.25&&max<1.56&&room>0)
}
