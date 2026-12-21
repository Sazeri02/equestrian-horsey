import * as T from 'three'
import {box,clip} from './mesh'
import {roofShadow,sampleRoof} from './roof-shadow'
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

let light:Float32Array|undefined
export function palaceLight(){
 if(!light){
  const frame=new T.Group()
  barrelFrame(frame)
  light=roofShadow(frame,daylightAxis(5))
 }
 const grid=light
 return (x:number,z:number)=>{
  // At the sides less of the diffuse sky is visible above the gallery.
  const falloff=clip((Math.abs(x)-32)/13)
  return 1-.314*sampleRoof(grid,x,z)-.119*falloff*falloff*(3-2*falloff)
 }
}
