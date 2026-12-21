import {mouthWidth,lipRise} from './expression'
import * as T from 'three'
import {clip,rand} from './mesh'
import {ramp} from './grip'

// Millimetres in the front elevation. Lay short hairs across a soft
// follicle bed. The pigment moves with the face's expression targets.
export function browMap(g:T.BufferGeometry,which:number,hair:number,low:boolean){
 const w=low?512:1024,h=w/8,scale=w/144
 const ink=new Float32Array(w*h),strand=rand(214+which)
 const bell=(v:number)=>Math.exp(-v*v)
 const height=(u:number,side:number)=>[12.46,11.32,13.21][which]+[.53,-.39,.32][which]*side
  +[3.98,2.58,5.11][which]*Math.sin(u*[2.84,2.47,2.75][which])-[4.51,3.02,5.43][which]*u**3
 const spread=(u:number)=>.64+[.994,1.393,.857][which]*(2.31-.89*u)*ramp(u,-.12,.09)*(1-ramp(u,.54,1.05))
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
  for(let i=0;i<[323,472,291][which];i++){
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
 // Reserve the top eighth for the brows. The rest of the map uses the
 // same scale in both directions and is neutral along the skull boundary.
 const data=new Uint8Array(w*w*4).fill(255),tone=new T.Color(hair)
 const skin=rand(38923+which*431)
 // Place overlapping pigment patches in millimetres. Vary thickness,
 // orientation and tint independently on either side of the face.
 function stain(z:number,y:number,a:number,b:number,slope:number,r:number,g:number,blue:number){
  const u=w/2+z*scale-.5,v=(122+y)*scale-.5
  const sx=a*scale,sy=b*scale,depth=2*(sy+Math.abs(slope)*sx)
  const x0=Math.max(0,Math.ceil(u-2*sx)),x1=Math.min(w-1,Math.floor(u+2*sx))
  const y0=Math.max(0,Math.ceil(v-depth)),y1=Math.min(7*h-1,Math.floor(v+depth))
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const d=((i-u)/sx)**2+((j-v-slope*(i-u))/sy)**2
   if(d>=4)continue
   const f=(1-.25*d)**4,k=4*(i+j*w)
   data[k]=Math.round(data[k]*(1-r*f))
   data[k+1]=Math.round(data[k+1]*(1-g*f))
   data[k+2]=Math.round(data[k+2]*(1-blue*f))
  }
 }
 for(const side of [-1,1]){
  // Cooler socket, warmer cheek and wing of the nose.
  stain(30*side,-8.9,14,3.7,-.13*side,.139,.119,.064)
  stain((42+3*skin())*side,-22,15,10,.24*side,0,.101,.067)
  stain((12+[0,1.6,-.9][which])*side,-29,4,4,-.4*side,.024,.14,.084)
  for(let i=0;i<2080;i++){
   const z=(skin()*58+2)*side,y=skin()*-77
   const radius=.21+2.6*skin()**5
   const f=.016+skin()*.091
   const hue=skin()
   stain(z,y,radius,radius*(.39+.64*skin()),skin()-.5,f*(.28+.65*hue),f,f*(.68+.56*hue))
  }
  // Scattered sun exposure over the cheekbones and nose bridge.
  for(let i=0;i<[62,31,89][which];i++){
   const z=side*(i%5?16+42*skin():12*skin())
   const y=-19+(skin()+skin()+skin()-1.5)*12+.14*(Math.abs(z)-41)
   const a=.31+skin()**2*.95,depth=.11+skin()**2*.4
   stain(z,y,a,a*(.48+.57*skin()),skin()-.5,depth*.69,depth,depth*.96)
   stain(z+a*.38,y-a*.36,.58*a,.55*a,0,depth*.31,depth*.44,depth*.52)
  }
 }
 // Small sun spots have diffuse margins and follow the same UVs as
 // the larger ones. Use a separate sequence to preserve the lip contour.
 const speck=rand(68903+which*179)
 for(const side of [-1,1]){
  for(let i=0;i<[490,331,576][which];i++){
   const z=side*(i%6?14+45*speck():14*speck())
   const y=-22+.15*(Math.abs(z)-37)+(speck()+speck()+speck()-1.5)*22
   const a=.18+.58*speck()**1.7,depth=.06+.29*speck()**2
   const shear=speck()-.5,thickness=.48+.66*speck()
   stain(z,y,a,a*thickness,shear,.64*depth,.93*depth,depth)
   if(i%4===0)stain(z+a*.82,y+a*(shear+.28),.77*a,.5*a,-shear,.32*depth,.53*depth,.65*depth)
  }
 }
 // Marcus has a close shave. Follow the jaw back towards the ear,
 // breaking up the edge near the cheek and leaving the lips clear.
 // Work in the same millimetres as the eyebrows so a mip contains
 // the local coverage of the hair roots even in a moving profile.
 if(which===1){
  const shave=rand(71024)
  for(const side of [-1,1])for(let i=0;i<4300;i++){
   const a=shave()*63,y=-34-shave()*62
   const lip=1-ramp(Math.hypot(a/24,(y+53)/7.9),1,1.22)
   const jaw=ramp(-y,67-.45*a,76-.54*a)
   const cheek=ramp(a,23,40)*ramp(-y,64-.5*a,70-.48*a)
   const upper=ramp(-y,36,42)*(1-ramp(-y,46,52))*(1-ramp(a,14,27))
   const chin=bell(a/9)*bell((y+65)/6)
   const density=Math.max(jaw,cheek*.77,upper*.84,chin)*(1-lip)
   if(shave()>density)continue
   const z=side*a
   const slope=-side*(.43+shave()*.62)
   const tint=.13+.17*shave()
   stain(z,y,.32,.43,slope,tint,tint*.85,tint*.73)
   const core=.28+.48*shave()
   stain(z,y,.118,.18,slope,core,core*.96,core*.9)
  }
 }
 // The soft line between the lips follows their asymmetric rest contour.
 for(let i=-88;i<=88;i++){
  const z=i*.25,a=Math.abs(z)
  const y=-53-.76*bell((a-11)/6)+.29*bell((a-23)/5)-.34*Math.sin(z*.157)+.41*bell(a/3.7)
  const f=(1-ramp(a,18,22))*(.19+.11*skin())
  stain(z*mouthWidth[which],y+1000*lipRise(a/1000,which),.32,.49+.22*skin(),0,f,f*1.27,f*1.11)
 }
 // Keep the texture neutral at the edges, including the coarser mip levels.
 for(let j=h;j<7*h;j++){
  const fade=ramp(7*h-j,1,h/3)
  for(let i=0;i<w;i++){
   const k=4*(j*w+i),f=fade*ramp(Math.min(i,w-1-i),.06*w,.137*w)
   if(f<1)for(let c=k;c<k+3;c++)data[c]=255-Math.round(f*(255-data[c]))
  }
 }
 const brow=data.subarray(7*h*w*4)
 for(let i=0;i<ink.length;i++){
  const opacity=(1-Math.exp(-ink[i]*.86))*ramp(Math.min(i/w|0,h-1-(i/w|0)),1,4)
  brow[4*i]=255*(1-opacity*(.963-tone.r))
  brow[4*i+1]=255*(1-opacity*(.97-tone.g))
  brow[4*i+2]=255*(1-opacity*(.963-tone.b))
  brow[4*i+3]=255
 }
 const p=g.attributes.position,uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),side=ramp(x,.019,.046)
  const u=clip(z/.144,-.49,.49)*side+(z<0?-.49:.49)*(1-side)
  uv.setXY(i,.5+u,clip((p.getY(i)+.122)/.144,.01,.999)*ramp(x,.002,.018))
 }
 g.setAttribute('uv',uv)
 const map=new T.DataTexture(data,w,w)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=low?1:4
 map.needsUpdate=true
 return map
}
