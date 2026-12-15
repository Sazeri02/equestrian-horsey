import * as T from 'three'
import {terrain} from '../content/courses'
import {canvasTexture,rand,V} from './mesh'
import type {Plant,Species} from './groves'

// The long axis follows the horizontal projection of the daylight key.
// Keep the trunk origin fixed when the crown reaches across a slope.
const direction=V(-19,0,16).normalize(),across=V(-direction.z,0,direction.x)
const reach=Math.hypot(19,16)/31
const roots={pine:20,olive:37,cypress:20,scrub:42}
export function footprint(p:Plant){
 const {x,z,w,h,kind}=p
 const height=kind==='pine'?.81:kind==='olive'?.68:kind==='scrub'?.48:.55
 const centre=height*h*reach
 const length=kind==='cypress'?h*reach+1.4*w:centre+1.24*w
 const margin=length*roots[kind]/(256-roots[kind])
 const width=kind==='cypress'?2.77*w:2.53*w
 const u=x+direction.x*(length-margin)/2,v=z+direction.z*(length-margin)/2
 const up=V(terrain(u-.5,-v)-terrain(u+.5,-v),1,terrain(u,-v+.5)-terrain(u,-v-.5)).normalize()
 const basis=new T.Matrix4().makeBasis(direction, V(0,1,0),across)
 const tilt=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),up))
 const frame=tilt.multiply(basis).scale(V(length+margin,1,width))
 // Rotate about the base of the trunk, not the middle of the patch.
 const offset=V(.5-roots[kind]/256,0,0).applyMatrix4(frame)
 return frame.setPosition(x+offset.x,p.y+.037+offset.y,z+offset.z)
}

// Paint overlapping clusters and gaps in the canopy once per species.
// Trunk and root contact have a much tighter penumbra than the crown.
export function shadowMask(kind:Species){
 const tall=kind==='cypress',pine=kind==='pine',olive=kind==='olive'
 const seed=tall?311:pine?391:olive?503:73
 const texture=canvasTexture(256,128,ctx=>{
  const r=rand(seed)
  const root=roots[kind]
  const x=tall?133:pine?132:olive?141:130
  function spot(a:number,b:number,w:number,h:number,opacity:number){
   ctx.save();ctx.translate(a,b);ctx.scale(w,h)
   const g=ctx.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'rgba(16,19,26,'+opacity+')')
   g.addColorStop(.54,'rgba(18,21,27,'+opacity*.78+')')
   g.addColorStop(1,'rgba(23,27,33,0)')
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
  }
  spot(x,64,109,62,.55)
  for(let j=0;j<13;j++){
   const a=j*2.399,d=.42+r()*.4
   const u=x+Math.cos(a)*93*d,v=64+Math.sin(a)*47*d*(tall?.68:1)
   spot(u,v,27+r()*11,17+r()*7,.42)
   for(let i=0;i<32;i++){
    const t=r()*Math.PI*2,f=r()**.5
    spot(u+Math.cos(t)*f*29,v+Math.sin(t)*f*16,5+r()*9,3+r()*5,.52)
   }
  }
  if(kind!=='scrub'){
   ctx.strokeStyle='rgba(16,19,26,.72)';ctx.lineWidth=tall?7:4.2
   ctx.lineCap='round';ctx.beginPath();ctx.moveTo(root,64)
   ctx.quadraticCurveTo(root+32,67,x,61);ctx.stroke()
   spot(root,64,root*.94,14,.93)
   spot(root,64,root*.54,8,.87)
  }else spot(root+30,64,68,44,.69)
 })
 texture.anisotropy=4
 return texture
}
