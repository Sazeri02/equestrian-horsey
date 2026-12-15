import * as T from 'three'
import {harrow} from './harrow'
import {clip} from './mesh'

// The stored RGBE plates are top-down. HDRLoader flips on upload.
// Keep the sky and stand lighting, including the rail at the horizon.
// Transfer ground brightness variations without retaining green chroma
// or a white pitch marking in the sand reflection.
export function sandPlate(source:T.DataTexture,late:boolean){
 const {width,height}=source.image
 const read=T.DataUtils.fromHalfFloat,write=T.DataUtils.toHalfFloat
 const data=(source.image.data as unknown as Uint16Array).slice()
 const red=late?1.38:.421,green=late?.86:.312,blue=late?.364:.179
 for(let j=height>>1;j<height;j++){
  const t=clip(((j+.5)/height-.503)*22)
  const fade=t*t*(3-2*t)
  for(let i=0;i<width;i++){
   const k=(j*width+i)*4
   const r=read(data[k]),g=read(data[k+1]),b=read(data[k+2])
   const y=.213*r+.715*g+.072*b
   const grain=1+.28*Math.tanh(3.7*(y/.137-1))
   data[k]=write(r+(red*grain-r)*fade)
   data[k+1]=write(g+(green*grain-g)*fade)
   data[k+2]=write(b+(blue*grain-b)*fade)
  }
 }
 const tex=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=source.mapping;tex.flipY=source.flipY;tex.colorSpace=source.colorSpace
 tex.minFilter=source.minFilter;tex.magFilter=source.magFilter
 tex.name=source.name
 tex.userData.footing='sand'
 tex.needsUpdate=true
 return tex
}

// Hemisphere fill also reaches diffuse materials without reflections.
// Preserve some neutral light returning from the white rail and seating.
export function floorFill(site:number,sand:boolean,late:boolean){
 const {red,green,blue,damp}=harrow(site)
 const soil=sand?new T.Color().setRGB(red/255,green/255,blue/255,T.SRGBColorSpace).multiplyScalar(1.18-.28*damp):
  new T.Color(0x7a9651)
 return soil.lerp(new T.Color(late?0xffe5ca:0xf6f4ed),sand?.31:.275)
}
