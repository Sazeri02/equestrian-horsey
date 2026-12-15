import * as T from 'three'

// Incident radiance at horse height, with the four actual banks at
// (±50,21,±57) m. A wider penumbra preserves their energy in the PMREM
// low-pass filter. The directional lights supply the direct shadows.
export function athensRadiance(sand:boolean,width=512){
 const height=width/2,out=new Uint16Array(width*height*4)
 const half=T.DataUtils.toHalfFloat
 const d=Math.hypot(50,19.3,57)
 for(let j=0;j<height;j++){
  const elevation=Math.PI*((j+.5)/height-.5)
  const y=Math.sin(elevation),r=Math.cos(elevation)
  for(let i=0;i<width;i++){
   const azimuth=2*Math.PI*((i+.5)/width-.5)
   const x=r*Math.cos(azimuth),z=r*Math.sin(azimuth)
   const u=Math.abs(x),v=Math.abs(z)
   const bank=(50*u+19.3*y+57*v)/d
   const core=Math.max(0,bank)**2950,halo=Math.max(0,bank)**173
   const lamp=core*146+halo*3.6
   const distance=Math.min(54/u,68/v)
   const rise=1.7+distance*y
   const stand=u*68>v*54
   const wall=rise>0&&rise<(stand?12:7)
   const roof=wall&&rise>(stand?10:5)
   const reflection=(roof?.71:.24)*(.76+.24*Math.cos(azimuth*70))
   const horizon=.085*Math.exp(-18*Math.abs(y))
   const red=rise<0?(sand?.34:.09):wall?reflection:.009+horizon
   const green=rise<0?(sand?.245:.151):wall?reflection*1.04:.017+horizon
   const blue=rise<0?(sand?.155:.033):wall?reflection*1.16:.036+horizon
   const k=(j*width+i)*4
   out[k]=half(red+lamp*(x<0?1.14:.87))
   out[k+1]=half(green+lamp)
   out[k+2]=half(blue+lamp*(x<0?.79:1.19))
   out[k+3]=half(1)
  }
 }
 return out
}
const maps=new Map<boolean,T.DataTexture>()
export function athensLight(sand:boolean){
 let tex=maps.get(sand)
 if(!tex){
  tex=new T.DataTexture(athensRadiance(sand),512,256,T.RGBAFormat,T.HalfFloatType)
  tex.mapping=T.EquirectangularReflectionMapping
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.colorSpace=T.LinearSRGBColorSpace
  tex.name=sand?'attica_sand':'attica_grass'
  tex.needsUpdate=true
  maps.set(sand,tex)
 }
 return tex
}
