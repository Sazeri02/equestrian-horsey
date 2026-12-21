import {beamPitch,lightLevel,lampAt} from './palexpo'
import * as T from 'three'

// Static incident light from the middle of the competition floor. The
// sampler intersects the same ceiling profiles and lamp grid as the hall.
// It is a lighting input only. The player sees the actual trusses and suites.
export function hallRadiance(glass:boolean,width=512){
 const height=width/2,pixels=new Uint16Array(width*height*4)
 const half=T.DataUtils.toHalfFloat
 const repeat=(p:number,period:number)=>Math.abs(p-period*Math.round(p/period))
 for(let j=0;j<height;j++){
  const angle=Math.PI*((j+.5)/height-.5)
  const y=Math.sin(angle),radius=Math.cos(angle)
  for(let i=0;i<width;i++){
   const a=2*Math.PI*((i+.5)/width-.5)
   const x=radius*Math.cos(a),z=radius*Math.sin(a)
   const wall=Math.min(66/Math.abs(x),81/Math.abs(z))
   const h=1.8+y*wall
   let red=.17,green=.125,blue=.091
   if(h>=0){
    const row=repeat(h-13.7,3.7)
    const u=Math.abs(x)*81>66*Math.abs(z)?wall*z:wall*x
    const pane=h>9&&h<19&&row<1.19&&repeat(u,5.96)<1.91
    const glow=.5+.5*Math.sin(11.2*Math.round(u/5.96)+Math.round(h/3.7))
    const v=pane?.19+.84*glow:glass?.3:.084
    red=v*(pane?1.24:.94);green=v;blue=v*(pane?.81:1.25)
    if(!glass&&h>lightLevel-2){
     // Integrate the projected area of the visible modules over the
     // pixel footprint. Near the horizon a single texel can cross a
     // whole bank. The same test also resolves the dark gaps.
     const throwY=lightLevel-1.8,s=throwY/y
     const dx=repeat(s*x,24),dz=repeat(s*z,beamPitch)
     const f=.089+Math.exp(-.054*dx*dx-.36*dz*dz)*.46
     red=f*.928;green=f;blue=f*1.09
     const step=Math.PI*2/(4*width)
     for(let k=0;k<4;k++){
      const distance=throwY/Math.tan(angle+(k-1.5)*step)
      for(let q=0;q<4;q++){
       const dir=a+(q-1.5)*step
       const p=lampAt(distance*Math.cos(dir),distance*Math.sin(dir))
       if(!p)continue
       red+=.899*p.r;green+=.899*p.g;blue+=.899*p.b
      }
     }
    }else if(glass&&h>18){
     // Intersect the half ellipse (x/68)^2 + ((height-18)/18)^2 = 1.
     const A=(x/68)**2+(y/18)**2,B=.9*y/18
     const s=(B+Math.sqrt(B*B+.19*A))/A
     const u=s*x/68
     const iron=repeat(Math.acos(Math.min(1,Math.max(-1,u))),Math.PI/24)<.009||repeat(s*z,8.2)<.26
     const sun=Math.max(0,(12*x+32*y-14*z)/Math.sqrt(1364))
     const f=iron?.19:1.07+.93*y+6.5*sun**26
     red=f*.916;green=f;blue=f*1.113
    }
   }
   const k=(i+width*j)*4
   pixels[k]=half(red);pixels[k+1]=half(green);pixels[k+2]=half(blue);pixels[k+3]=half(1)
  }
 }
 return pixels
}
const probes=new Map<boolean,T.DataTexture>()
export function hallLight(glass:boolean){
 let tex=probes.get(glass)
 if(!tex){
  tex=new T.DataTexture(hallRadiance(glass),512,256,T.RGBAFormat,T.HalfFloatType)
  tex.mapping=T.EquirectangularReflectionMapping
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.colorSpace=T.LinearSRGBColorSpace
  tex.name=glass?'glass_vault':'light_bridges'
  tex.needsUpdate=true
  probes.set(glass,tex)
 }
 return tex
}
