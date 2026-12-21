import * as T from 'three'
import {clip,rand} from './mesh'

// One panel for the finger fourchettes, one for the broader back.
// Map the half-girth between sewn edges and distance along each digit
// in millimetres. Each crease stays attached when the glove opens.
const size=512
let cache:ReturnType<typeof hides>|undefined
export function hides(){
 const r=rand(484029)
 const leather=new Uint8Array(size*size*4)
 const bump=new Float32Array(size*size)
 const normal=new Uint8Array(size*size*4)
 const bell=(d:number)=>Math.exp(-d*d)
 const phase=(x:number,s:number)=>x-s*Math.round(x/s)
 // Elliptical pores separated by short crooked channels.
 // Build just the periodic fine grain once. The folds, stitches
 // and colour variation still span the entire glove.
 const cell=Float32Array.from({length:32*40*2},()=>.23+.54*r())
 const pores=new Float32Array(128*128)
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const u=i*.25+.44*Math.sin(j*Math.PI/32)
  const v=j*.3125+.31*Math.cos(i*Math.PI/32+j*Math.PI/64)
  let first=5,second=5
  for(let a=Math.floor(u)-1;a<=u+1;a++)for(let b=Math.floor(v)-1;b<=v+1;b++){
   const index=2*((a&31)+32*((b+40)%40))
   const d=(a+cell[index]-u)**2+(b+cell[index+1]-v)**2
   if(d<first){second=first;first=d}
   else if(d<second)second=d
  }
  pores[i+j*128]=1-bell(5.3*(Math.sqrt(second)-Math.sqrt(first)))
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=j*size+i,finger=i<160
  const x=(finger?i-80:i-336)*.226,y=(j-64)*.226
  const grain=pores[(i&127)+128*(j&127)]
  let height=.24*grain+.045*r(),shade=.93+.083*grain+.052*r()
  if(finger){
   // Twin raised welts, short stitches and the fine folds that gather
   // on either side of a bent knuckle.
   const edge=Math.abs(x)-14.1
   const cord=bell(edge/.44),thread=bell((edge+1.19)/.28)*bell(phase(y,2.43)/.93)
   height+=.44*cord+.28*thread-.25*bell((edge+.56)/.25)
   shade*=1+.28*cord+.57*thread-.43*bell((edge+.56)/.27)
   for(const joint of [32,55]){
    const t=y-joint+.019*x*x+.44*Math.sin(x*.57)
    const fold=bell((Math.abs(t)-4.3)/.52)+.71*bell((t+6.3)/.39)
    height-=fold*.28
    shade*=1-.186*fold
   }
  }else{
   const ripple=Math.sin(.68*x+y*.92)+.19*Math.sin(.9*x-3*y)
   const wrinkled=bell((y-16)/5)*ripple
   height+=.139*wrinkled
   shade*=1+.085*wrinkled
  }
  bump[k]=height
  const ch=Math.round(255*clip(shade*.74))
  leather[4*k]=leather[4*k+1]=leather[4*k+2]=ch;leather[4*k+3]=255
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=j*size+i
  const a=bump[k+(i?-1:0)]-bump[k+(i<size-1?1:0)]
  const b=bump[k+(j?-size:0)]-bump[k+(j<size-1?size:0)]
  const scale=127/Math.sqrt(1+a*a+b*b)
  normal[4*k]=128+a*scale;normal[4*k+1]=128+b*scale
  normal[4*k+2]=128+scale;normal[4*k+3]=255
 }
 return {leather,normal}
}
export function grain(material:T.MeshStandardMaterial){
 const bytes=cache??=hides()
 function sheet(data:Uint8Array){
  const map=new T.DataTexture(data,size,size)
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4;map.magFilter=T.LinearFilter;map.needsUpdate=true
  return map
 }
 material.map=sheet(bytes.leather)
 material.color.setScalar(1/.74)
 material.normalMap=sheet(bytes.normal)
 material.normalScale.setScalar(.77)
 material.addEventListener('dispose',()=>material.normalMap?.dispose())
}
