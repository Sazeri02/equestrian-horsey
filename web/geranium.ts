import * as T from 'three'
import {rand,clip} from './mesh'

// One quarter each for a five-petal floret, two geranium leaves and
// untextured timber. Build once and keep it small enough to mip with
// the ordinary fence materials, including on the compact renderer.
export function geranium(){
 const size=256,tile=size/2
 const rgba=new Uint8Array(size*size*4).fill(255)
 const {cos,sin,hypot,exp,atan2,PI}=Math
 const r=rand(8043)
 for(let k=0;k<3;k++)for(let j=0;j<tile;j++)for(let i=0;i<tile;i++){
  const x=(2*i+1)/tile-1,y=(2*j+1)/tile-1
  const p=4*(i+(k%2)*tile+size*(j+(k>>1)*tile))
  function ink(red:number,green:number,blue:number,a:number){
   rgba[p]=Math.round(clip(red,0,255))
   rgba[p+1]=Math.round(clip(green,0,255))
   rgba[p+2]=Math.round(clip(blue,0,255))
   rgba[p+3]=Math.round(255*clip(a))
  }
  if(k===0){
   const d=hypot(x,y)
   let edge=-1,value=0
   for(let b=0;b<5;b++){
    const a=2*PI*b/5+.05*sin(3*b)
    const u=x*cos(a)+y*sin(a),v=y*cos(a)-x*sin(a)
    const w=.358+.067*u+.022*sin(4*b)
    const h=hypot((u-.49)/.446,v/w)
    const e=1-h-.13*exp(-175*v*v)*Math.max(0,u)
    if(edge>=e)continue
    const fold=cos(10*atan2(v,u+.06)+.4*b)
    const line=exp(-470*(Math.abs(v)-.27*u)**2)
    value=.74+.19*u+.084*h+.053*fold-.26*line*clip(1.6-2*u)+.035*r()
    edge=e
   }
   if(d<.126){
    const s=.68+.25*r()+.13*cos(9*atan2(y,x))
    ink(255*s,251*s,151*s,1)
   }else ink(255*value,250*value,245*(value+.053*y),edge*18)
  }else{
   const a=atan2(x,y),d=hypot(x,y)
   const blade=.867+.065*cos(7*a+k*.32)+.023*cos(35*a+.45*k)+.012*sin(59*a)
   const split=.48*exp(-11*(Math.abs(a)-PI)**2)
   const v=d/Math.max(.18,blade-split)
   const rib=exp(-19*sin(3.5*a+.16*k)**2*d)
   const veins=cos(84*d+2.1*cos(7*a))*rib
   const band=exp(-93*(v-.61-.048*cos(7*a))**2)
   const hue=.79+.17*rib-.19*band+.12*v+.041*veins+.021*cos(7*a)+.062*r()
   ink((k===1?101:74)*hue,139*hue,64*hue,32*(1-v))
  }
 }
 return rgba
}

let sheet:T.MeshStandardMaterial|undefined
export function geraniumPaint(){
 if(sheet)return sheet
 const map=new T.DataTexture(geranium(),256,256)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=2;map.needsUpdate=true
 return sheet=new T.MeshStandardMaterial({vertexColors:true,map,alphaTest:.26,roughness:.76})
}
