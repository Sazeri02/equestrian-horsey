import type {Course} from '../content/courses'
import {clip,rand} from './mesh'

// Work in metres in the x,z floor plane. The front of the fence is
// at zero and its far rail is at g.l. Each visitor has its own line,
// lead and stride, shared by the takeoff and landing.
type Print=(x:number,z:number,fx:number,fz:number,landing:boolean,depth:number,drag:number)=>void
export function priorStrides(course:Course,seed:number,print:Print){
 const r=rand(seed^97457)
 for(const g of course.g){
  if(!g.k)continue
  const [a,b]=g.d
  for(let j=0;j<17;j++){
   const line=(r()+r()+r()-1.5)*Math.min(.96,g.w*.33)
   const turn=(r()-.5)*.19,lead=r()<.5?-1:1
   const strength=.34+.65*r()
   for(const landing of [false,true]){
    const dist=(landing?1.85:1.59)+.89*(r()+r()-1)+.18*r()
    // Hind pair digging in before takeoff. Front pair braking after
    // touchdown. Lighter prints from the other pair fan out further.
    for(let i=0;i<4;i++){
     const side=(i%2?1:-1)*lead
     const step=dist+(i>1?1.46:0)+(i%2?1:-1)*(.16+.23*r())+.25*r()
     const s=landing?g.l+step:-step
     const u=line+turn*s+side*(.132+.056*r())+.15*(r()-.5)
     const x=g.p[0]+a*s+b*u,z=-g.p[1]-b*s+a*u
     const yaw=turn+.38*(r()-.5),c=Math.cos(yaw),d=Math.sin(yaw)
     const depth=strength*(i>1?.53:1)*(.6+.4*r())
     print(x,z,a*c+b*d,a*d-b*c,landing,depth,.03+.19*r()*strength)
    }
   }
  }
 }
}

// Stamp a crushed sole, two quarters and a lip of displaced material.
// The cut edge faces opposite ways under braking and propulsion.
// Filter in the existing field map so the marks recede with its mips.
export function divots(data:Uint8ClampedArray,w:number,h:number,course:Course,seed:number,sand:boolean,sun:{x:number,y:number,z:number}){
 const density=w/90,scale=1/density
 const gain=(course.night?.26:1)/Math.hypot(sun.x,sun.y,sun.z)
 // The damp layer under disturbed sand can only be uncovered once.
 // Remember the undisturbed brightness just under the marks. Repeated
 // stamps use up the remaining contrast instead of multiplying to black.
 const bed=sand?new Uint8Array(w*h):undefined
 priorStrides(course,seed,(x,z,fx,fz,landing,depth,drag)=>{
  const cx=(x+45)*density,cz=(z+60)*density
  const sign=landing?1:-1
  const reach=(.134+drag)*density
  const sunX=(fx*sun.x+fz*sun.z)*gain,sunZ=(fx*sun.z-fz*sun.x)*gain
  const width=landing?.074:.068
  const start=Math.max(0,Math.ceil(cx-reach-.5)),end=Math.min(w-1,cx+reach-.5)
  for(let j=Math.max(0,Math.ceil(cz-reach-.5));j<h&&j<=cz+reach-.5;j++){
   const v=(j+.5-cz)*scale
   for(let i=start;i<=end;i++){
    const u=(i+.5-cx)*scale
    const along=fx*u+fz*v,across=fx*v-fz*u
    const y=across/width
    if(Math.abs(y)>1.72)continue
    const slide=clip(sign*along,0,drag)
    const t=(along-sign*slide)/.083
    const radius=Math.sqrt(t*t+y*y)
    if(radius>1.72)continue
    const toe=clip(.98+1.6*t),cut=clip(1.56-Math.abs(radius-.83)*3.9)
    const light=(sunX*t+sunZ*y)/Math.max(radius,.1)
    const press=depth*(.53+.47*slide/drag)
    const core=clip((1.05-radius)*2.9)
    const lip=clip(1.12-Math.abs(radius-1.25)*3.3)
    const edge=.52+.48*clip(sign*t)
    const shade=.87*press*(core*.23+cut*toe*(.52-.41*light)-lip*edge*(.19+.74*light))
    const k=4*(j*w+i)
    if(bed){shadeSand(data,bed,k,shade);continue}
    // Expose soil progressively. Bound the tint by the remaining
    // green so that overlapping passes cannot drive it to black.
    const soil=press*core*clip((data[k+1]-28)/72)
    data[k]=data[k]*(1-shade)+soil*14
    data[k+1]=data[k+1]*(1-shade)-soil*13
    data[k+2]=data[k+2]*(1-shade)-soil*4
   }
  }
 })
}

function shadeSand(data:Uint8ClampedArray,bed:Uint8Array,k:number,shade:number){
 const index=k>>>2,current=data[k+1]
 if(!current)return
 if(!bed[index])bed[index]=current
 const base=bed[index]
 const remaining=shade>0?current-.56*base:1.34*base-current
 const factor=1-clip(shade*1.56,-1,1)*Math.max(0,remaining)/current
 data[k]*=factor;data[k+1]*=factor;data[k+2]*=factor
}
