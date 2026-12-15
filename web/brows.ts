import * as T from 'three'
import {clip,rand} from './mesh'
import {ramp} from './grip'

// Millimetres in the front elevation. Lay short hairs across a soft
// follicle bed. The pigment moves with the face's expression targets.
export function browMap(g:T.BufferGeometry,which:number,hair:number,low:boolean){
 const w=low?512:1024,h=w/8,scale=w/144
 const ink=new Float32Array(w*h),strand=rand(214+which)
 const bell=(v:number)=>Math.exp(-v*v)
 const height=(u:number,side:number)=>12.76+.36*side+(3.82+.42*which)*Math.sin(u*2.84)-4.51*u**3
 const spread=(u:number)=>.64+(.93+.13*which)*(2.31-.89*u)*ramp(u,-.12,.09)*(1-ramp(u,.54,1.05))
 for(const side of [-1,1]){
  for(let i=0;i<w/2;i++){
   const u=((i+.5)/scale-12)/47
   if(u<-.1||u>1.1)continue
   const x=side>0?w/2+i:w/2-i-1
   for(let j=0;j<h;j++){
    const v=((j+.5)/scale+4-height(u,side))/spread(u)
    ink[x+w*j]=.61*bell(v)*ramp(u,-.05,.13)*(1-ramp(u,.61,1.04))
   }
  }
  for(let i=0;i<310;i++){
   const u=strand()*.94,root=(strand()+strand()-1)*1.55
   const length=1+u*4.6+strand()*3.3,arch=(1.21-.7*u)*(.51+strand())
   const bend=(1-ramp(u,.08,.49))*(.57+strand()*.61)
   const pigment=.22+.64*strand(),width=.083+.078*strand()
   const from=height(u,side)+spread(u)*(root-bend*.72)
   const tip=u+length/47
   const to=height(tip,side)+spread(tip)*(.74*root+.5*bend-.32*u)
   const steps=Math.ceil(scale*Math.hypot(length,to-from)*1.5)
   for(let j=0;j<=steps;j++){
    const t=j/steps
    const x=w/2+side*(12+47*u+t*length)*scale-.5
    const y=(from+(to-from)*t+4*t*(1-t)*arch-4)*scale-.5
    const r=Math.max(.58,width*scale*(1-.7*t*t))
    for(let a=Math.floor(x-1);a<=x+2;a++)for(let b=Math.floor(y-1);b<=y+2;b++){
     if(a<0||a>=w||b<0||b>=h)continue
     ink[a+w*b]+=pigment*(1-t*t)*Math.exp(-((a-x)**2+(b-y)**2)/(r*r))
    }
   }
  }
 }
 const data=new Uint8Array(w*h*4),tone=new T.Color(hair)
 for(let i=0;i<ink.length;i++){
  const opacity=(1-Math.exp(-ink[i]*.86))*ramp(Math.min(i/w|0,h-1-(i/w|0)),1,4)
  data[4*i]=255*(1-opacity*(.963-tone.r))
  data[4*i+1]=255*(1-opacity*(.97-tone.g))
  data[4*i+2]=255*(1-opacity*(.963-tone.b))
  data[4*i+3]=255
 }
 const p=g.attributes.position,uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
 for(let i=0;i<p.count;i++){
  const f=ramp(p.getX(i),.006,.037)
  uv.setXY(i,.5+clip(p.getZ(i)/.144,-.49,.49),clip((p.getY(i)-.004)/.018,.01,.99)*f)
 }
 g.setAttribute('uv',uv)
 const map=new T.DataTexture(data,w,h)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=low?1:4
 map.needsUpdate=true
 return map
}
