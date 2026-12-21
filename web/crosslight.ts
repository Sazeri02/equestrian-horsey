import {bridgeSamples} from './bridge-light'
import * as T from 'three'
import type {pair} from './pair'
import {landmarks} from './limb'
import {V,clip} from './mesh'

// The fourth bank (+X,-Z) already has the live directional shadow map.
// Project from each other bank to the arena floor, keeping shoes at y=0
// pinned to their contacts. X and Z are local to the centre of the pair.
export function projectBank(p:T.Vector3,light:T.Vector3,out:T.Vector2){
 const h=Math.max(0,p.y)
 const k=h/Math.max(1,light.y-h)
 return out.set(p.x+(p.x-light.x)*k,p.z+(p.z-light.z)*k)
}
// Project the cone tangent to a sphere onto the horizontal ground.
// Distances in metres. A low, distant bank stretches only the radial
// axis. This preserves the actual width across the ray.
export function bankEllipse(p:T.Vector3,light:T.Vector3,r:number,out:T.Vector2){
 const dx=p.x-light.x,dz=p.z-light.z,h=light.y-p.y
 const d2=dx*dx+dz*dz,k=h*h-r*r
 const centre=light.y*h/k
 out.set(light.x+dx*centre,light.z+dz*centre)
 const minor=light.y*r/Math.sqrt(k)
 return {major:minor*Math.sqrt(1+d2/k),minor,angle:Math.atan2(dz,dx)}
}
// Follow the centre of the untrimmed core lock after the collision pass.
// Its three edge vertices rotate around the shaft on a turn. Averaging
// them keeps the shadow from twisting with the triangular cross section.
export function tailTrace(tail:ReturnType<typeof pair>['tail']){
 const pos=tail.mesh.geometry.attributes.position
 const steps=pos.count/(3*tail.ends.length)-1
 const samples=Array.from({length:8},(_,i)=>({
  first:3*Math.round(steps*i/7),centre:V()
 }))
 const edge=V()
 return ()=>{
  for(const {first,centre} of samples){
   centre.fromBufferAttribute(pos,first)
    .add(edge.fromBufferAttribute(pos,first+1))
    .add(edge.fromBufferAttribute(pos,first+2)).multiplyScalar(1/3)
  }
  return samples
 }
}
export const secondaryBanks=[V(-50,21,57),V(-50,21,-57),V(50,21,57)]
const joints=Array.from({length:4},(_,i)=>landmarks(i))
export type BankBinder=(mat:T.Material,tex:T.CanvasTexture,centre:T.Vector2,span?:number)=>()=>void
const bindGL:BankBinder=(mat,tex,centre,span=40)=>{
 const old=mat.onBeforeCompile,key=mat.customProgramCacheKey,id=key.call(mat)
 mat.customProgramCacheKey=()=>id+'-bank-shadows-'+span
 mat.onBeforeCompile=(shader,renderer)=>{
  old.call(mat,shader,renderer)
  shader.uniforms.bankShade={value:tex}
  shader.uniforms.bankCentre={value:centre}
  shader.vertexShader='varying vec2 bankPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   bankPoint=(modelMatrix*vec4(transformed,1.)).xz;
  `)
  shader.fragmentShader='varying vec2 bankPoint; uniform vec2 bankCentre; uniform sampler2D bankShade;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 bankUV=(bankPoint-bankCentre)/${span}.;
   float outside=max(abs(bankUV.x),abs(bankUV.y));
   if(outside<.5){
    float loss=texture2D(bankShade,bankUV+.5).r*(1.-smoothstep(.41,.495,outside));
    outgoingLight*=1.-loss;
   }
   #include <opaque_fragment>
  `)
 }
 return ()=>{mat.onBeforeCompile=old;mat.customProgramCacheKey=key}
}
export function crosslight(scene:T.Scene,actor:ReturnType<typeof pair>,compact:boolean,bind:BankBinder=bindGL,hall=false){
 const floor=scene.getObjectByName('Competition surface') as T.Mesh<T.BufferGeometry,T.Material>
 const mat=floor.material
 const size=hall?(compact?144:256):compact?256:512,span=hall?16:40,scale=size/span
 const canvas=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c.getContext('2d')!}
 const mask=canvas(),sum=canvas()
 const tex=new T.CanvasTexture(sum.canvas)
 tex.name='Floodlight shadows';tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const centre=new T.Vector2()
 const unbind=bind(mat,tex,centre,span)
 const coverage=hall?canvas():undefined
 // Each bank receives a single coverage mask. Joints meeting or crossing
 // beneath the horse cannot darken one another inside the same silhouette.
 const src=V(),p=V(),q=new T.Vector2(),light=V()
 mask.fillStyle=mask.strokeStyle='white'
 mask.lineCap='round';mask.lineJoin='round'
 const {bones,root,face,torso}=actor
 const trace=tailTrace(actor.tail)
 function point(a:T.Vector3,m?:T.Matrix4){
  p.copy(a)
  if(m)p.applyMatrix4(m)
  p.applyQuaternion(root.quaternion)
  p.y+=root.position.y
  projectBank(p,light,q)
  q.multiplyScalar(scale).addScalar(size*.5)
 }
 function start(x:number,y:number,z:number,m?:T.Matrix4){
  point(src.set(x,y,z),m)
  mask.beginPath();mask.moveTo(q.x,q.y)
 }
 function to(x:number,y:number,z:number,m?:T.Matrix4){
  point(src.set(x,y,z),m)
  mask.lineTo(q.x,q.y)
 }
 function stroke(r:number){mask.lineWidth=2*r*scale;mask.stroke()}
 const tip=V()
 function volume(x:number,y:number,z:number,r:number,m?:T.Matrix4){
  p.set(x,y,z)
  if(m)p.applyMatrix4(m)
  p.applyQuaternion(root.quaternion)
  p.y+=root.position.y
  const {major,minor,angle}=bankEllipse(p,light,r,q)
  mask.beginPath()
  mask.ellipse(size*.5+scale*q.x,size*.5+scale*q.y,scale*major,scale*minor,angle,0,2*Math.PI)
  mask.fill()
 }
 function paint(hair:ReturnType<typeof trace>){
  const spine=bones[0].matrix,neck=bones[1].matrix,head=bones[2].matrix
  // The long axis follows the bank, independent of the heading of
  // the horse. Overlapping volumes form one silhouette per bank.
  volume(-.65,1.277,0,.351,spine)
  volume(-.34,1.232,0,.361,spine)
  volume(.035,1.21,0,.365,spine)
  volume(.396,1.248,0,.341,spine)
  volume(.59,1.31,0,.294,spine)
  volume(.676,1.493,0,.237,neck)
  volume(.816,1.674,0,.201,neck)
  volume(.966,1.835,0,.169,neck)
  volume(1.1,1.887,0,.154,head)
  volume(1.213,1.737,0,.124,head)
  volume(1.348,1.554,0,.104,head)
  start(1.217,1.737,0,head);to(1.406,1.49,0,head);stroke(.091)
  for(const ear of actor.ears){
   tip.set(0,.158,0).applyQuaternion(ear.quaternion).add(ear.position)
   start(ear.position.x,ear.position.y,ear.position.z,head)
   to(tip.x,tip.y,tip.z,head);stroke(.036)
  }
  const hip=torso.position,hat=face.position
  start(hip.x,hip.y,hip.z);to(hat.x,hat.y,hat.z);stroke(.103)
  volume(hip.x,hip.y,hip.z,.163)
  for(const u of [.33,.61]){
   tip.lerpVectors(hip,hat,u)
   volume(tip.x,tip.y,tip.z,.151)
  }
  tip.set(-.013,.061,0).applyQuaternion(face.quaternion).add(hat)
  volume(tip.x,tip.y,tip.z,.121)
  for(const {arm,sleeve,hand,thigh,shin,shoe} of actor.limbs){
   const a=arm.position,b=sleeve.position,c=hand.position
   start(a.x,a.y,a.z);to(b.x,b.y,b.z);to(c.x,c.y,c.z);stroke(.061)
   const d=thigh.position,e=shin.position,f=shoe.position
   start(d.x,d.y,d.z);to(e.x,e.y,e.z);to(f.x,f.y,f.z);stroke(.078)
  }
  mask.beginPath()
  for(let i=0;i<hair.length;i++){
   point(hair[i].centre,spine)
   if(i===0)mask.moveTo(q.x,q.y)
   else mask.lineTo(q.x,q.y)
  }
  stroke(.068)
  for(let i=0;i<4;i++){
   const j=joints[i],a=bones[3+i*4].matrix
   start(j[0].x,j[0].y,j[0].z,a);to(j[1].x,j[1].y,j[1].z,a);stroke(i%2?.111:.152)
   for(let k=1;k<=3;k++){
    const m=bones[3+i*4+k].matrix,b=j[k],c=j[k+1]
    start(b.x,b.y,b.z,m);to(c.x,c.y,c.z,m)
    stroke(k===1?.081:k===2?.052:.059)
   }
  }
 }
 return {update(){
  centre.set(root.position.x,root.position.z)
  sum.fillStyle='black';sum.fillRect(0,0,size,size)
  if(!root.visible){tex.needsUpdate=true;return}
  const hair=trace()
  sum.save()
  if(coverage){
   // Sum the blocked fraction of the ceiling in light space before
   // blurring once. Independent of the order of the emitting banks.
   coverage.clearRect(0,0,size,size)
   coverage.globalCompositeOperation='lighter'
   bridgeSamples(centre.x,centre.y,(x,y,z,w)=>{
    if(w<.002)return
    light.set(x,y,z)
    mask.clearRect(0,0,size,size)
    paint(hair)
    coverage.globalAlpha=w
    coverage.drawImage(mask.canvas,0,0)
   })
   sum.filter='blur('+(scale*.134)+'px)'
   sum.globalAlpha=.454
   sum.drawImage(coverage.canvas,0,0)
  }else{
   sum.filter='blur('+(size/390)+'px)'
   for(let i=0;i<secondaryBanks.length;i++){
    light.copy(secondaryBanks[i]);light.x-=centre.x;light.z-=centre.y
    mask.clearRect(0,0,size,size);paint(hair)
    const weight=clip(1.26-Math.hypot(light.x,light.z)/170,.44,1)
    sum.globalAlpha=(i===0?.274:.186)*weight
    sum.drawImage(mask.canvas,0,0)
   }
  }
  sum.restore();tex.needsUpdate=true
 },release(){unbind();tex.dispose()}}
}
