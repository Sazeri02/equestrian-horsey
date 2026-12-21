import * as T from 'three'
import {clip,rand} from './mesh'

// A second, finer scale on the approach strip. Store the height
// derivatives and sky visibility separately so the fine grains fade
// into level dry dust when their projected size drops below a pixel.
const width=512,mask=width-1
const index=(x:number,y:number)=>(x&mask)+width*(y&mask)
let cache:ReturnType<typeof grit>|undefined
export function grit(){
 const r=rand(28171),area=width*width
 const high=new Float32Array(area)
 const grit=new Uint8Array(4*area),dust=new Uint8Array(area)
 const tau=2*Math.PI
 for(let i=0;i<area;i++)high[i]=(r()+r()-1)*.56
 // Small irregular aggregates and fine gravel have a pocket of
 // compressed soil around their base. Wrap every footprint over
 // the edge of the sheet before taking any finite differences.
 for(let j=0;j<5600;j++){
  const u=width*r(),v=width*r()
  const radius=.81+5.6*r()**3,tilt=r()*tau
  const extent=Math.ceil(radius*1.37)
  const c=Math.cos(tilt),s=Math.sin(tilt),aspect=.58+.42*r()
  const rise=(.31+.66*r())*Math.sqrt(radius)
  const skew=.42*(r()-.5)
  for(let y=Math.ceil(v)-extent;y<=Math.floor(v)+extent;y++)
  for(let x=Math.ceil(u)-extent;x<=Math.floor(u)+extent;x++){
   const a=((x-u)*c+(y-v)*s)/radius,b=((y-v)*c-(x-u)*s)/(radius*aspect)
   const d=a*a+b*b+.33*skew*a*b
   if(d>1.68)continue
   const i=index(x,y),h=high[i]
   if(d<1){
    const peak=rise*(.83+.17*(1-d)+skew*a)
    high[i]=h*(.22+.5*d)+peak*(1-d*d)
   }else high[i]-=.26*rise*(1.68-d)
  }
 }
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){
  const i=index(x,y),h=high[i]
  const a=high[index(x-1,y)],b=high[index(x+1,y)]
  const c=high[index(x,y-1)],d=high[index(x,y+1)]
  const dx=(a-b)*.5,dy=(c-d)*.5,l=127/Math.hypot(1,dx,dy)
  grit.set([128+dx*l,128+dy*l,128+l,255],i*4)
  // A buried grain sees less sky than the rim above it. Include a
  // wider horizon so chips cast shade on the soil at their feet.
  const occluded=(gx:number,gy:number,near:number)=>{
   const far=high[index(x+3*gx,y+3*gy)]
   return Math.max(0,near-h,(far-h)*.33)
  }
  const cover=occluded(-1,0,a)+occluded(1,0,b)+occluded(0,-1,c)+occluded(0,1,d)
  dust[i]=255*clip(1-.217*cover,.36,1)
 }
 return {grit,dust}
}
export function fineDust(material:T.MeshStandardMaterial){
 const bytes=cache??=grit()
 const normal=new T.DataTexture(bytes.grit,width,width)
 const sky=new T.DataTexture(bytes.dust,width,width,T.RedFormat)
 for(const map of [normal,sky]){
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4;map.generateMipmaps=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.repeat.set(11,9)
  map.needsUpdate=true
 }
 material.normalMap=normal;material.normalScale.setScalar(.89)
 material.aoMap=sky;material.aoMapIntensity=.74
 material.addEventListener('dispose',()=>{normal.dispose();sky.dispose()})
}
