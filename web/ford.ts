import * as T from 'three'
import {terrain,type Gate} from '../content/courses'
import type {Plant} from './groves'

// Bake the nearby treeline into a copy of the daylight reflection at
// water level. Keep the original horizon on every other material.
export function fordLight(source:T.DataTexture,g:Gate,trees:readonly Plant[]){
 const x=g.p[0]+7*g.d[0],z=-g.p[1]-7*g.d[1],y=terrain(x,-z)+.068
 const sky=source.image as unknown as {width:number,height:number,data:Uint16Array}
 const {width,height}=sky,data=sky.data.slice()
 const half=T.DataUtils.toHalfFloat,linear=T.DataUtils.fromHalfFloat
 const near=trees.map(p=>({p,d:Math.hypot(p.x-x,p.z-z)}))
  .filter(({p,d})=>p.kind!=='scrub'&&d<108&&d>1).sort((a,b)=>b.d-a.d)
 for(const {p,d} of near){
  const column=(.5+Math.atan2(p.z-z,p.x-x)/(2*Math.PI))*width
  const radius=width*Math.atan2(p.w,d)/(2*Math.PI)
  const tall=p.kind==='cypress',high=p.kind==='pine'
  const colour=new T.Color(tall?0x2f4126:high?0x47562e:0x64704a)
  const start=Math.max(0,Math.floor(height*(.5+Math.atan2(p.y-y,d)/Math.PI)))
  const end=Math.min(height,Math.ceil(height*(.5+Math.atan2(p.y+p.h*1.08-y,d)/Math.PI)))
  for(let j=start;j<end;j++){
   const h=(y+d*Math.tan(((j+.5)/height-.5)*Math.PI)-p.y)/p.h
   const f=tall?(h-.49)/.54:high?(h-.82)/.245:(h-.65)/.41
   const crown=Math.sqrt(Math.max(0,1-f*f))
   const spread=radius*(h<1.04?Math.max(.056,crown*(tall?.78:1)):0)
   const shade=p.tint*(.59+.38*h+.12*Math.sin(3*j+p.yaw))
   for(let i=Math.floor(column-spread);i<Math.ceil(column+spread);i++){
    // Integrate the narrow trunks and crown edges over a texel. Wrap
    // the longitude explicitly for trees crossing the western seam.
    const weight=(Math.min(i+1,column+spread)-Math.max(i,column-spread))*(1-.004*d)
    const k=4*(j*width+(i+width)%width)
    let channel=0
    for(const v of colour){
     data[k+channel]=half((1-weight)*linear(data[k+channel])+weight*shade*v)
     channel++
    }
   }
  }
 }
 const map=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType)
 map.mapping=T.EquirectangularReflectionMapping
 map.colorSpace=T.LinearSRGBColorSpace
 map.minFilter=map.magFilter=T.LinearFilter
 map.name='Ford '+g.num
 map.needsUpdate=true
 return map
}

// Capillary waves change the reflection direction without lifting
// the waterline off the ground. Keep terrain slope in the mean normal.
export function shimmer(geometry:T.BufferGeometry){
 const n=geometry.getAttribute('normal') as T.BufferAttribute
 const p=geometry.getAttribute('position'),rest=n.array.slice()
 n.setUsage(T.DynamicDrawUsage)
 let prior=NaN
 return (tick:number)=>{
  if(tick===prior)return
  prior=tick
  const t=tick/120
  for(let i=0;i<n.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   const a=.024*Math.cos(2.9*x+5.1*z-3.9*t),b=.015*Math.sin(7.1*x-2.3*z+5.3*t)
   const u=rest[3*i]+.57*a+b,v=rest[3*i+1],w=rest[3*i+2]+a-.32*b
   const inv=1/Math.sqrt(u*u+v*v+w*w)
   n.setXYZ(i,u*inv,v*inv,w*inv)
  }
  n.needsUpdate=true
 }
}
