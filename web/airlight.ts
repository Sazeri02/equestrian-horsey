// Single scattering through the static daylight shadow field. Store
// illuminated density and total density separately so hardware filtering
// stays linear across the edge of a shaft and at the top of the volume.
import * as T from 'three'
import {bankAxis} from './floodlights'
import {emitters,lightLevel} from './palexpo'
import type {Plant} from './groves'
import {crownsAlong} from './park-light'
import {ramp} from './grip'

export const airSteps=24
const width=160,height=36,depth=192
export const airScale=new T.Vector3(1/width,1/height,1/depth)
export type Airlight={
 field:T.Data3DTexture
 direct:T.Vector3
 diffuse:T.Vector3
 extinction:number
}&({sun:T.Vector3,towers?:never}|{origin:T.Vector3,towers:T.Vector3})
type Cover=(x:number,y:number,z:number)=>number
type Sky={sun:T.Vector3,soft:boolean,late:boolean,key:number,sky:number}

export function airlight(light:Sky,cover:Cover,trees:Plant[]=[]):Airlight{
 const data=new Uint8Array(width*height*depth*2)
 const edgeX=Array.from({length:width},(_,i)=>1-ramp(Math.abs(i+.5-width*.5),width*.5-12,width*.5-.5))
 const falloff=Array.from({length:height},(_,i)=>
  (.28+.72*Math.exp(-(i+.5)/12))*(1-ramp(i+.5,21,height-.5)))
 let k=0
 for(let l=0;l<depth;l++){
  const z=l+.5-depth*.5,edge=1-ramp(Math.abs(z),depth*.5-12,depth*.5-.5)
  for(let j=0;j<height;j++){
   const y=j+.5,density=255*falloff[j]*edge
   for(let i=0;i<width;i++){
    const x=i+.5-width*.5,d=density*edgeX[i]
    // Four subcells on a rotated tetrahedron soften thin trusses.
    const shadow=.25*(cover(x-.25,y-.25,z-.25)+cover(x+.25,y-.25,z+.25)
      +cover(x+.25,y+.25,z-.25)+cover(x-.25,y+.25,z+.25))
    data[k++]=Math.round(d*(1-shadow))
    data[k++]=Math.round(d)
   }
  }
 }
 const sun=light.sun.clone().normalize()
 // Project each porous crown onto horizontal slices. A slice needs
 // only the cells inside the projected bounds. Integrate the part
 // of each ray in front of the sample, including points inside a tree.
 if(sun.y>0)for(const q of crownsAlong(trees,sun)){
  const u=sun.x/sun.y,v=sun.z/sun.y
  const rx=Math.hypot(q.w,u*q.height),rz=Math.hypot(q.w,v*q.height)
  const cx=q.x+width*.5-.5,cz=q.z+depth*.5-.5
  for(let j=0;j<height&&j+.5<q.y+q.height;j++){
   const y=j+.5-q.y
   const loX=Math.max(0,Math.ceil(cx+y*u-rx)),hiX=Math.min(width-1,Math.floor(cx+y*u+rx))
   const loZ=Math.max(0,Math.ceil(cz+y*v-rz)),hiZ=Math.min(depth-1,Math.floor(cz+y*v+rz))
   for(let l=loZ;l<=hiZ;l++)for(let i=loX;i<=hiX;i++){
    const id=2*((l*height+j)*width+i)
    if(!data[id])continue
    const x=i-cx,z=l-cz
    const b=(x*sun.x+z*sun.z)*q.r+y*sun.y*q.h
    const d=b*b-q.a*((x*x+z*z)*q.r+y*y*q.h-1)
    if(d<=0)continue
    const half=Math.sqrt(d),path=Math.max(0,half-Math.max(b,-half))/Math.sqrt(q.a)
    data[id]=Math.round(data[id]*Math.exp(-.96*path))
   }
  }
 }
 const field=new T.Data3DTexture(data,width,height,depth)
 field.name='Daylight in the arena'
 field.format=T.RGFormat
 field.minFilter=field.magFilter=T.LinearFilter
 field.needsUpdate=true
 const direct=new T.Vector3().setFromColor(new T.Color(light.key))
 const diffuse=new T.Vector3().setFromColor(new T.Color(light.sky))
 direct.multiplyScalar(light.soft?.24:light.late?.56:.44)
 diffuse.multiplyScalar(light.soft?.28:.21)
 return {field,sun,direct,diffuse,extinction:light.late?.00131:light.soft?.0012:.00087}
}
// One channel per outdoor bank. Preserve the direction and colour of
// each source even where all four overlap above the centre line.
export function floodAir(halfWidth:number,halfLength:number,mid:number):Airlight{
 const data=new Uint8Array(width*height*depth*4)
 const towers=new T.Vector3(halfWidth,21,halfLength)
 const origin=new T.Vector3(0,0,mid)
 let channel=0
 for(const side of [-1,1])for(const end of [-1,1]){
  const axis=bankAxis(side,end).normalize()
  const sx=side*towers.x,sz=mid+end*towers.z
  // A dish throws a broad beam into its quarter. The top visor
  // cuts off light above the horizontal. Limit the near-field gain
  // over the area of the whole 5.8 m wide bank.
  for(let l=0;l<depth;l++){
   const z=sz-(l+.5-depth*.5)
   for(let j=0;j<towers.y;j++){
    const y=towers.y-j-.5
    let k=channel+4*width*(j+height*l)
    for(let i=0;i<width;i++,k+=4){
     const x=sx-(i+.5-width*.5)
     const r2=x*x+y*y+z*z
     const length=Math.sqrt(r2),cosine=(x*axis.x+y*axis.y+z*axis.z)/length
     if(cosine<=.76)continue
     const beam=ramp(cosine,.76,.964)*ramp(y/length,0,.13)
     // Store sqrt(irradiance) to resolve the faint tails of
     // the beams, with inverse-square falloff softened over 12 m.
     data[k]=Math.round(255*Math.sqrt(beam*144/(r2+144)))
    }
   }
  }
  channel++
 }
 const field=new T.Data3DTexture(data,width,height,depth)
 field.name='Arena floodlight beams'
 field.minFilter=field.magFilter=T.LinearFilter
 field.needsUpdate=true
 return {field,towers,origin,direct:new T.Vector3(.93,.97,1),
  diffuse:new T.Vector3(.029,.034,.049),extinction:.00073}
}

// Geneva. Accumulate downward light over the footprint of each LED
// module. The cos^4 lobe models the reflector. Its smooth cutoff
// limits the projected radius to twice the mounting height. Near the
// optics, soften the inverse square using the plate's own dimensions.
export function bridgeAir():Airlight{
 const levels=Math.floor(lightLevel+.5)
 const energy=new Float32Array(width*levels*depth)
 for(const p of emitters){
  const watts=4*p.halfX*p.halfZ*(.2126*p.r+.7152*p.g+.0722*p.b)
  const xx=p.x+width*.5-.5,zz=p.z+depth*.5-.5
  const area=p.halfX*p.halfX+p.halfZ*p.halfZ
  for(let j=0;j<levels;j++){
   const h=lightLevel-j-.5,h2=h*h,r=2*h
   const loX=Math.max(0,Math.ceil(xx-r)),hiX=Math.min(width-1,Math.floor(xx+r))
   const loZ=Math.max(0,Math.ceil(zz-r)),hiZ=Math.min(depth-1,Math.floor(zz+r))
   for(let l=loZ;l<=hiZ;l++){
    const z=l-zz,row=(l*levels+j)*width
    for(let i=loX;i<=hiX;i++){
     const x=i-xx,d2=x*x+z*z+h2
     const cosine2=h2/d2
     if(cosine2>.2)energy[row+i]+=watts*cosine2*cosine2*ramp(cosine2,.2,.39)/(d2+area)
    }
   }
  }
 }
 const data=new Uint8Array(width*height*depth*2)
 for(let l=0;l<depth;l++)for(let j=0;j<levels;j++){
  // Fine suspended dust is denser at the level of the sand. Dark
  // gaps between the bridges still attenuate light from beyond.
  const density=255*(.69+.31*Math.exp(-(j+.5)/5))
  const row=(l*levels+j)*width
  let k=2*(l*height+j)*width
  for(let i=0;i<width;i++){
   data[k++]=Math.round(density*Math.min(1,energy[row+i]*1.6))
   data[k++]=Math.round(density)
  }
 }
 const field=new T.Data3DTexture(data,width,height,depth)
 field.name='Light beneath the Geneva bridges'
 field.format=T.RGFormat
 field.minFilter=field.magFilter=T.LinearFilter
 field.needsUpdate=true
 // The broad spread of the ceiling sources reduces the directional
 // component of scattering relative to a single overhead sun.
 return {field,sun:new T.Vector3(0,.9,0),direct:new T.Vector3(.51,.54,.58),
  diffuse:new T.Vector3(.062,.057,.054),extinction:.00105}
}
