import type {Color} from 'three'
import {clip} from './mesh'

// Sculpt both ears into the complexion buffers. A radial chart runs
// from the concha over the helix to a shared ring on the back. Units
// inside the chart are millimetres, with +x towards the nose.
export function auricles(pos:number[],co:number[],idx:number[],skin:Color,which:number,low:boolean){
 const rings=low?12:24,n=low?36:64
 const bell=(x:number,w:number)=>Math.exp(-x*x/(w*w))
 for(const side of [-1,1]){
  const first=pos.length/3
  const face=(a:number,b:number,c:number)=>side>0?idx.push(a,b,c):idx.push(a,c,b)
  const point=(r:number,t:number)=>{
   const u=r*Math.cos(t),v=r*Math.sin(t)
   const top=clip((v+.87)/.67)
   const x=u*(12.1+3.1*top-.97*bell(v+.61,.24))
   const y=v*26
   const lobe=bell(y+20,7)
   const rim=bell(r-.857,.103)*(.52+.48*top)
   const bowl=bell(x-2,6.8)*bell(y+3,9)
   const fold=bell(x+5.1-.039*(y+3)**2,2.68)*bell(y+3,12.8)
   const fork=bell(x+5.6+.19*(y-7),2.27)*bell(y-7,6.6)
   const crest=bell(y-4.4-.27*x,2.1)*bell(x-6,6.6)
   const tragus=bell(x-9.9,3.24)*bell(y+3.4,5.1)
   const notch=bell(x-6.3,2.85)*bell(y+5,4.15)
   const depth=2.62*rim+2.46*fold+1.56*fork+1.74*crest+3.45*tragus-2.6*bowl-1.2*notch
   const root=76.7-.16*x+.032*y
   const surface=9.32+1.65*lobe+depth
   const z=root+surface*Math.sqrt(clip((1-r)*4.17))
   const shade=(.75-.13*v)*(.92+.104*rim-.31*bowl-.36*notch+.067*lobe+.055*fold)
   pos.push((x+1.1-.171*y+.72*which)*.001,(-13.6+y*(1+.029*which+.012*side))*.001,z*side*.001)
   co.push(skin.r*shade*1.072,skin.g*shade*.824,skin.b*shade*.823)
  }
  point(0,0)
  for(let i=1;i<=rings;i++){
   const start=pos.length/3
   for(let j=0;j<n;j++){
    point(i/rings,j*2*Math.PI/n)
    const a=start+j,b=start+(j+1)%n
    if(i===1)face(first,a,b)
    else{face(a-n,a,b);face(a-n,b,b-n)}
   }
  }
  const back=pos.length/3
  pos.push(.001,-.014,.058*side)
  co.push(skin.r*.49,skin.g*.39,skin.b*.39)
  for(let j=0;j<n;j++)face(back,back-n+(j+1)%n,back-n+j)
 }
}
