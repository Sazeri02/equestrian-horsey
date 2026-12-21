import * as T from 'three'
import {box,clip} from './mesh'
import {imprint} from './fence-light'
import {daylightAxis} from './mast'

// Share the actual roof frame with the sand and the moving subjects.
// When baking the direct light, omit the luminous panes. Their diffuse
// contribution is already part of the hall environment.
export function barrelFrame(root:T.Group,panes?:T.Group){
 const rib=0x39615c,steps=24,pitch=166/40
 const span=(g:T.Group,col:number,x:number,y:number,u:number,v:number,z:number,t:number,d:number)=>{
  box(g,col,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.03,t,d).rotation.z=Math.atan2(v-y,u-x)
 }
 for(let i=0;i<steps;i++){
  const a=i*Math.PI/steps,b=(i+1)*Math.PI/steps
  const x=68*Math.cos(a),u=68*Math.cos(b),y=18+18*Math.sin(a),v=18+18*Math.sin(b)
  for(let j=0;j<40;j++){
   const z=(j-19.5)*pitch
   if(panes){
    const tone=[0xc7dedd,0xa1ced4,0xa5c4cd,0xbcd4cf,0xd6e7e6][(i*19+j*13+i*j*3)%5]
    span(panes,tone,x,y,u,v,z,.07,pitch-.035)
   }
   if(j)span(root,rib,x,y-.097,u,v-.097,z-pitch/2,.086,.092)
  }
  for(const f of [.33,.67])box(root,rib,x+(u-x)*f,y+(v-y)*f-.075,0,.083,.132,166)
  box(root,rib,x,y-.18,0,.24,.38,166)
  if(i===steps-1)box(root,rib,u,v-.18,0,.24,.38,166)
  for(let j=-10;j<=10;j++){
   const z=j*8.2
   span(root,rib,x,y-.41,u,v-.41,z,.39,.37)
   span(root,rib,x,y-2.08,u,v-2.08,z,.22,.25)
   span(root,rib,x,y-(i%2?.41:2.08),u,v-(i%2?2.08:.41),z,.14,.17)
  }
 }
}

const width=576,height=768,stride=4
let light:Float32Array|undefined

// At a throw of 35 metres, direct light through a hazy pane has a soft
// edge. Approximate the angular distribution with three box convolutions
// on each axis. Sub-pixel mullions survive the 4 by 4 coverage samples.
export function roofShadow(frame:T.Group,sun:T.Vector3){
 const full=width*stride
 const mask=new Uint8Array(full*height*stride)
 imprint(mask,full,sun,frame)
 const a=new Float32Array(width*height),b=new Float32Array(a.length)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  let covered=0
  for(let k=0;k<stride;k++){
   const n=(j*stride+k)*full+i*stride
   for(let m=0;m<stride;m++)covered+=mask[n+m]
  }
  a[j*width+i]=covered/(stride*stride*255)
 }
 for(let pass=0;pass<3;pass++){
  for(let i=0;i<a.length;i++){
   const x=i%width
   b[i]=(a[i-(x?1:0)]+a[i]+a[i+(x===width-1?0:1)])/3
  }
  for(let i=0;i<a.length;i++){
   a[i]=(b[i<width?i:i-width]+b[i]+b[i+width>=a.length?i:i+width])/3
  }
 }
 return a
}

export function palaceLight(){
 if(!light){
  const frame=new T.Group()
  barrelFrame(frame)
  light=roofShadow(frame,daylightAxis(5))
 }
 const grid=light
 return (x:number,z:number)=>{
  const u=clip((x+45)*width/90-.5,0,width-1),v=clip((z+60)*height/120-.5,0,height-1)
  const i=Math.min(width-2,Math.floor(u)),j=Math.min(height-2,Math.floor(v))
  const k=j*width+i,s=u-i,t=v-j
  const v0=grid[k]+s*(grid[k+1]-grid[k])
  const v1=grid[k+width]+s*(grid[k+width+1]-grid[k+width])
  // At the sides less of the diffuse sky is visible above the gallery.
  const falloff=clip((Math.abs(x)-32)/13)
  return 1-.314*(v0+t*(v1-v0))-.119*falloff*falloff*(3-2*falloff)
 }
}
