import * as T from 'three'
import type {Impression} from './footing'
import {clip,rand} from './mesh'
import {harrow} from './harrow'

// Each hoof remembers a little material at the toe and quarters. Local
// speckles stay fixed to the horn as the hoof rolls over the shoe.
// The history comes from accepted dry contacts, including after seeking.
export function deposit(feet:T.Object3D[],sand:boolean,site:number){
 const {red,green,blue,damp}=harrow(site)
 const bed=sand?new T.Color().setRGB(red/255,green/255,blue/255,T.SRGBColorSpace).multiplyScalar(.69-.26*damp):new T.Color(0x694f32)
 const layers=feet.map((foot,limb)=>{
  const shell=foot.getObjectByName('Hoof wall') as T.Mesh
  const n:number=shell.userData.shellVertices
  const {color,position}=shell.geometry.attributes
  const source=color.array.slice(0,n*3),strength=new Float32Array(n)
  const rnd=rand(13759+limb*311)
  for(let j=0;j<n;j++){
   const h=position.getY(j),a=Math.atan2(position.getZ(j),position.getX(j)+.3*h)
   const angle=a+limb*1.48
   const edge=.032+.005*Math.cos(a)+.006*Math.sin(7*angle)+.003*Math.cos(13*angle)
   const cover=clip((edge-h)*56)
   strength[j]=(.07+.54*rnd()**2)*cover+(.15+.33*rnd())*clip((edge+.009-h)*34)*(rnd()<.21?1:0)
  }
  let last=0
  return (value:number)=>{
   const level=Math.round(value*64)/64
   if(last===level)return
   last=level
   for(let j=0;j<n;j++){
    const k=level*strength[j]
    if(!strength[j])continue
    color.setXYZ(j,source[3*j]*(1-k)+bed.r*k,source[3*j+1]*(1-k)+bed.g*k,source[3*j+2]*(1-k)+bed.b*k)
   }
   color.needsUpdate=true
  }
 })
 const load=new Float32Array(4)
 return (marks:Impression[],tick:number)=>{
  load.fill(0)
  for(let i=marks.length-1;i>=0;i--){
   const m=marks[i],age=tick-m.tick
   if(age<0)continue
   if(age>=420)break
   const pickup=(m.landing?.9:.22+.23*clip(m.speed/7))*clip(age/6)*Math.exp(-age/172)*clip((420-age)/80)
   load[m.limb]+=pickup*(1-load[m.limb])
  }
  for(let i=0;i<4;i++)layers[i](load[i])
 }
}
