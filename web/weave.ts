import * as T from 'three'
import {rand} from './mesh'

// Tangent-space relief in the same pattern coordinates as the cut
// panels. The crest of each topstitched seam stands above two compressed
// edges. A pressed crease has a longer, shallow slope on its loose side.
type Pattern='back'|'tails'|'sleeve'
type Relief={width:number,height:number,data:Uint8Array<ArrayBuffer>,shade:Uint8Array<ArrayBuffer>}
const patterns=new Map<Pattern,Relief>()
export function twill(part:Pattern){
 const ready=patterns.get(part)
 if(ready)return ready
 const sleeve=part==='sleeve',tails=part==='tails'
 const w=sleeve?128:tails?512:1024,h=sleeve?128:tails?256:576
 const height=new Float32Array(w*h),rnd=rand(1241+w)
 const data=new Uint8Array(w*h*4),shade=new Uint8Array(w*h)
 // Draw each cross section at its closest point along a short curve.
 // Sample heights on the cutting table, where positive Y points down.
 function crease(x:number,y:number,u:number,v:number,bow:number,width:number,rise:number,seam=false){
  const span=Math.hypot(u-x,v-y),dx=(u-x)/span,dy=(v-y)/span
  const margin=3*width+Math.abs(bow)+2
  const x0=Math.max(0,Math.floor(Math.min(x,u)-margin)),x1=Math.min(w,Math.ceil(Math.max(x,u)+margin))
  const y0=Math.max(0,Math.floor(Math.min(y,v)-margin)),y1=Math.min(h,Math.ceil(Math.max(y,v)+margin))
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
   const a=(i-x)*dx+(j-y)*dy
   if(a<0||a>span)continue
   const t=a/span,d=(j-y)*dx-(i-x)*dy-4*bow*t*(1-t)
   const r=d/width
   if(Math.abs(r)>3.8)continue
   const fade=Math.min(1,a/width,(span-a)/width)
   const profile=seam?(.94*Math.exp(-r*r)-.62*Math.exp(-((Math.abs(r)-1.24)**2)*3)
    +.24*Math.sin(a*1.257)*Math.exp(-((r-1.6)**2)*7)):
    Math.exp(-r*r)-.77*Math.exp(-((r-1.21)**2)*.64)
   const taper=fade*(seam?1:Math.sin(t*Math.PI)**.74)
   height[j*w+i]+=rise*taper*profile*(seam?1:1.57)
   // A valley between folded pieces receives less skylight. Keep
   // that broad attenuation when the fine normal detail mips away.
   const trough=seam?Math.abs(r)-1.42:r-1.39
   shade[j*w+i]=Math.min(64,shade[j*w+i]+Math.abs(rise)*taper*(seam?46:38)*Math.exp(-trough*trough*.57))
  }
 }
 if(part==='back'){
  crease(276,275,748,277,16,6,.87)
  crease(512,0,512,345,0,2.2,.51,true)
  crease(314,48,710,48,23.5,3.2,.88,true)
  for(const side of [-1,1]){
   const x=(a:number)=>512+side*a
   // Bias from the shoulder into the curved seam and across the waist.
   crease(x(16),93,x(169),55,side*3.7,10,.71*side)
   crease(x(52),176,x(183),93,side*8,12,1.32*side)
   crease(x(51),225,x(176),141,side*5,6,.92*side)
   crease(x(88),247,x(184),196,-side*8,6.6,.87*side)
   crease(x(23),248,x(137),213,-side*2,14,1.15*side)
   crease(x(4),309,x(117),265,side*3.1,7,1.38*side)
   crease(x(64),293,x(153),272,-side*3,5,.62*side)
   crease(x(12),156,x(146),102,side*6,6,1.27*side)
   crease(x(9),193,x(132),145,side*5.5,7,1.04*side)
   crease(x(116),172,x(218),94,side*5,5,1.26*side)
   crease(x(97),260,x(207),163,side*12,12,.96*side)
   // The armhole wraps into the shade beneath the sleeve.
   crease(x(198),-5,x(205),217,side*25,14,-.86*side)
   crease(x(164),20,x(206),153,side*1,7,-.65*side)
   crease(x(37),232,x(171),167,-side*4.8,3.8,.56*side)
   crease(x(54),171,x(120),137,side*4.2,4,.69*side)
   crease(x(87),301,x(105),198,side*3,3.7,.48*side)
   const front=side>0?0:w-1
   for(let j=0;j<4;j++){
    const y=215+56*j
    crease(front,y,front+side*(99+12*j),y-36+14*j,side*(4-3*j),9,.61*side)
    crease(front,y+5,front+side*66,y-12,-side*4,5,.37*side)
   }
  }
 }else if(tails){
  crease(8,0,8,249,-1,2.6,.61,true)
  crease(19,248,511,248,-.4,2,.59,true)
  crease(108,0,168,253,-5,2,.41,true)
  crease(21,105,153,26,-7,10,1.24)
  crease(39,127,162,85,6,8,.87)
  crease(152,122,295,62,9,11,1.37)
  crease(175,150,242,21,9,11,1)
  crease(128,203,289,118,13,12,1.34)
  crease(9,189,81,12,7,6,.92)
  crease(31,236,63,16,-8,11,.83)
  crease(89,249,122,65,-9,8,1.23)
  crease(242,225,297,16,9,6,1.21)
  crease(265,187,359,44,7,9,.97)
  crease(317,181,439,63,11,7,1.42)
  crease(145,31,303,17,13,5,1.04)
  crease(3,159,83,65,-6,4,.61)
  crease(30,42,114,73,2.1,3.7,.54)
  crease(110,7,117,178,11,5,.81)
  crease(173,231,234,79,-8.4,6,.91)
  crease(272,201,408,58,-9,5,.73)
  crease(172,251,208,92,-12,11,1.6)
  crease(229,189,394,137,-8,10,1.08)
 }
 // A diagonal rib passes over two warp ends at a time. Introduce
 // small variations in ply without leaving a seam at the sleeve join.
 const tau=2*Math.PI
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x
  const thread=Math.sin(tau*(x+y)/4+.33*Math.sin(tau*y/16))
  height[i]+=.052*thread+.094*(rnd()-.5)
 }
 // Texture row zero is V=0 while the pattern above starts at the collar.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,j=4*((h-1-y)*w+x)
  const u=.5*(height[x?i-1:i+w-1]-height[x===w-1?i-w+1:i+1])
  const v=.5*(height[y===h-1?x:i+w]-height[y?i-w:i+w*(h-1)])
  const scale=127.5/Math.sqrt(1+u*u+v*v)
  data[j]=Math.round(127.5+u*scale)
  data[j+1]=Math.round(127.5+v*scale)
  data[j+2]=Math.round(127.5+scale)
  data[j+3]=255
 }
 const result={width:w,height:h,data,shade}
 patterns.set(part,result)
 return result
}
export function broadcloth(part:Pattern,base:T.Color,map:T.Texture){
 const {width,height,data,shade}=twill(part)
 if(part!=='sleeve'&&map instanceof T.CanvasTexture){
  const ctx=(map.image as HTMLCanvasElement).getContext('2d')!
  const image=ctx.getImageData(0,0,width,height)
  for(let i=0;i<shade.length;i++)if(shade[i]){
   const gain=1-shade[i]/255
   for(let k=0;k<3;k++)image.data[4*i+k]*=gain
  }
  ctx.putImageData(image,0,0)
  map.needsUpdate=true
 }
 const relief=new T.DataTexture(data,width,height)
 relief.name='Twill '+part
 relief.wrapS=relief.wrapT=T.RepeatWrapping
 relief.generateMipmaps=true
 relief.minFilter=T.LinearMipmapLinearFilter
 relief.magFilter=T.LinearFilter
 relief.anisotropy=4
 relief.needsUpdate=true
 const tint=base.clone().multiplyScalar(1.22).addScalar(.17)
 const m=new T.MeshPhysicalMaterial({map,normalMap:relief,roughness:.793,ior:1.39,
  sheen:.61,sheenColor:tint,sheenRoughness:.72,vertexColors:part!=='back'})
 m.addEventListener('dispose',()=>relief.dispose())
 return m
}
