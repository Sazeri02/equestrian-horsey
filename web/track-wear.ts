import {rand,clip} from './mesh'
import type {Course} from '../content/courses'

// Rounded exercise track inside the rail. The straight and curved
// sections share a tangent. Angles are measured in the x,z floor plane.
export function railPath(t:number,inset:number){
 const radius=10-inset,arc=radius*Math.PI*.5
 const half=66+96+2*arc
 const sign=t%(2*half)>=half?-1:1
 let d=t%half
 if(d<66)return {x:sign*(d-33),z:-sign*(48+radius),angle:sign>0?0:Math.PI}
 d-=66
 if(d<arc){
  const a=d/radius
  return {x:sign*(33+radius*Math.sin(a)),z:-sign*(48+radius*Math.cos(a)),angle:sign>0?a:a+Math.PI}
 }
 d-=arc
 if(d<96)return {x:sign*(33+radius),z:sign*(d-48),angle:sign>0?Math.PI*.5:Math.PI*1.5}
 const a=(d-96)/radius
 return {x:sign*(33+radius*Math.cos(a)),z:sign*(48+radius*Math.sin(a)),angle:a+(sign>0?.5:1.5)*Math.PI}
}

// The perimeter is exercised in both directions. Paint paired tracks
// from earlier warm-ups into the base map, leaving live contact relief
// and its replay history independent of these shallow marks.
export function trackWear(ctx:CanvasRenderingContext2D,course:Course,seed:number,sand:boolean){
 const r=rand(seed^93217),tau=2*Math.PI
 function mark(x:number,z:number,a:number,load:number){
  ctx.save()
  ctx.translate(x,z);ctx.rotate(a)
  const w=.067+.018*r(),l=.076+.057*r()
  ctx.scale(l,w)
  ctx.globalAlpha=load
  ctx.fillStyle=sand?'#614224':'#3b3518'
  ctx.beginPath();ctx.ellipse(0,0,1.15,1,0,0,tau);ctx.fill()
  ctx.lineWidth=.55
  ctx.strokeStyle=sand?'#fff0cb':'#abb96d'
  ctx.beginPath();ctx.ellipse(.03,0,1.36,1.12,0,-1.36,.69);ctx.stroke()
  ctx.fillStyle=sand?'#97744c':'#79643b'
  for(let n=0;n<3;n++)ctx.fillRect(-1.4-r()*1.8,r()*2-1,.25+r()*.55,.26+r()*.49)
  ctx.restore()
 }
 const row=(x:number,z:number,a:number,power:number)=>{
  const u=Math.cos(a),v=Math.sin(a)
  for(let i=0;i<4;i++){
   const side=(i%2?1:-1)*(.13+r()*.072),step=[-.67,-.18,.01,.73][i]+.12*r()
   if(r()<.22)continue
   mark(x+u*step-side*v,z+v*step+side*u,a+.32*(r()-.5),power*(.56+.64*r()))
  }
 }
 for(let n=0;n<5;n++){
  const inset=.45+n*.61+.33*r(),lap=324+tau*(10-inset)
  for(let t=r()*3;t<lap;t+=2.75+r()*1.07){
   const {x,z,angle}=railPath(t,inset)
   const drift=.27*Math.sin(t*.31+n)+.34*(r()-.5)
   row(x-drift*Math.sin(angle),z+drift*Math.cos(angle),angle+(n%2?Math.PI:0),sand?.25:.16)
  }
 }
 for(const g of course.g){
  if(!g.k)continue
  const a=Math.atan2(-g.d[1],g.d[0])
  for(let n=0;n<6;n++){
   const side=(r()+r()-1)*1.35,bend=(r()-.5)*.026
   for(const dir of [-1,1]){
    for(let k=0;k<3;k++){
     const s=dir*(2.4+k*3.54+.9*(r()-.5))+(dir>0?g.l:0)
     const y=side+bend*s*s
     const x=g.p[0]+g.d[0]*s+g.d[1]*y,z=-g.p[1]-g.d[1]*s+g.d[0]*y
     row(x,z,a+2*bend*s,(sand?.32:.245)*clip(1-k*.35))
    }
   }
  }
 }
}
