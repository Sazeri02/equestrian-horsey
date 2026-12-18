import * as T from 'three'
import {box,mesh} from './mesh'

export const ochre=0xe7861a
const sienna=0xa54a12,edge=0xffbc49

// A fan of carved leaves on each of the two planes of the oxer.
// The leaf sections are closed behind the carving. Both faces catch
// light as the camera passes between the two pairs of standards.
export function anthemion(p:T.Group,h:number,depth:number,side:number,low:boolean){
 const scale=h/1.55
 const pos:number[]=[],color:number[]=[],idx:number[]=[]
 const ink=new T.Color()
 const vertex=(x:number,y:number,z:number,c:number,gain:number)=>{
  pos.push(x,y*scale,z)
  ink.setHex(c).multiplyScalar(gain).toArray(color,color.length)
 }
 // Round the edges of a stepped central rib. Alternate the highlights
 // along the fan, keeping the recess at the base a deep burnt orange.
 const profile=low?[[1,0],[.79,.66],[0,1],[-.79,.66],[-1,0],[-.79,-.66],[0,-1],[.79,-.66]]:
  [[1,0],[.94,.53],[.71,.79],[.26,.72],[0,1],[-.26,.72],[-.71,.79],[-.94,.53],[-1,0],[-.94,-.53],[-.71,-.79],[-.26,-.72],[0,-1],[.26,-.72],[.71,-.79],[.94,-.53]]
 const n=profile.length
 function carve(z:number,path:(t:number)=>number[],steps:number,base:number){
  for(let j=0;j<=steps;j++){
   const t=j/steps,[x,y,w,d]=path(t)
   const [a,b]=path(Math.max(t-.001,0)),[u,v]=path(Math.min(t+.001,1))
   const r=w/Math.hypot(u-a,v-b),k=pos.length/3
   for(const [s,f] of profile){
    const tint=Math.abs(f)===1?edge:Math.abs(s)>.9?sienna:base
    vertex(x+s*(v-b)*r,y-s*(u-a)*r,z+f*d,tint,.52+.54*Math.sqrt(t))
   }
   for(let i=0;i<n;i++){
    const a=k+i,b=k+(i+1)%n
    if(j)idx.push(a-n,a,b,b,b-n,a-n)
    if(i&&i<n-1){
     if(!j)idx.push(k,a,b)
     if(j===steps)idx.push(k,b,a)
    }
   }
  }
 }
 for(const z of [0,-side*depth]){
  box(p,sienna,.558,.056,z,.854,.112,.277)
  box(p,ochre,.558,.131,z,.814,.064,.243)
  box(p,edge,.558,.165,z,.84,.023,.256)
  box(p,ochre,.277,.342*scale,z,.13,.48*scale,.135)
  for(let i=0;i<7;i++){
   const a=i/6,reach=.055+.57*Math.sin(a*1.48),rise=.953*Math.cos(a*1.486)
   carve(z,t=>{
    const flare=t*(.39+.61*t)
    const lobe=Math.sin(Math.PI*t**2)**.61
    return [.26+reach*flare,.504+rise*t+.071*a*t*(1-t),
     .027*(1-t)+.008+.079*lobe,.039+.055*lobe+.008*(i%2)]
   },low?7:14,i%2?0xf39925:ochre)
  }
  // The lower return curls inwards above the stepped foot.
  carve(z,t=>{
   const a=t*5.68,r=.295-.229*t
   return [.626-r*1.28*Math.cos(a),.342+r*.735*Math.sin(a),.066-.036*t,.111-.05*t]
  },low?13:24,ochre)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(idx);g.computeVertexNormals()
 g.userData.preserveTint=true
 mesh(p,g,0xffffff)
}
