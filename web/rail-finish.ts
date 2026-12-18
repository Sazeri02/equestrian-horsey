import * as T from 'three'
import {clip,rand} from './mesh'

// In the pole's own frame, X follows the grain. Y wraps around its
// circumference. Fine lengthwise checks show through the enamel, with
// short oblique scuffs where the pole bears against the cups.
export function railFinish(low:boolean){
 const w=low?512:1024,h=low?48:96,r=rand(4859),tau=2*Math.PI
 const data=new Uint8Array(w*h*4)
 const grain=Array.from({length:67},()=>r()-.5)
 const marks=new Float32Array(w*h)
 for(let k=0;k<164;k++){
  const x=k<102?(k%2?.019:.981)+(r()-.5)*.036:r()
  const y=r(),rise=(r()-.5)*.076
  const length=(.002+.011*r())*w,weight=.07+.29*r()**2
  for(let i=Math.ceil(x*w-length);i<=x*w+length;i++){
   if(i<0||i>=w)continue
   const t=(i-x*w)/length
   const j=(y+rise*t)*h,a=Math.floor(j)
   for(let b=a-1;b<=a+2;b++){
    const depth=weight*(1-t*t)*clip(1-Math.abs(j-b)/(h*.008+.53))
    const index=((b+h)%h)*w+i
    marks[index]=Math.max(marks[index],depth)
   }
  }
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=(i+.5)/w,y=(j+.5)*tau/h
  const f=67*(y/tau+.003*Math.sin(33*x+3*y)+.004*Math.sin(17*x-5*y)+.002*Math.cos(87*x+4*y))
  const band=grain[(Math.floor(f)+67)%67]
  const rim=clip(1-Math.min(x,1-x)/.044)
  const value=.956+.061*band+.019*Math.sin(tau*f)+.065*(r()-.5)-.12*rim*rim
  const index=j*w+i,wear=marks[index]
  data[4*index]=Math.round(255*clip(value-.76*wear))
  data[4*index+1]=Math.round(255*clip(value-wear))
  data[4*index+2]=Math.round(255*clip(value-1.19*wear))
  data[4*index+3]=255
 }
 const map=new T.DataTexture(data,w,h)
 map.name='Rolled enamel and cup marks'
 map.wrapT=T.RepeatWrapping
 map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.anisotropy=low?1:4;map.needsUpdate=true
 return new T.MeshStandardMaterial({name:'Painted jumping pole',map,vertexColors:true,
  roughness:.51,bumpMap:low?null:map,bumpScale:.0017})
}
