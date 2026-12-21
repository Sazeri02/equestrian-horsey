import type {Color} from 'three'
import {clip} from './mesh'

// Sculpt both ears into the complexion buffers. A radial chart runs
// from the concha over the helix to a shared ring on the back. Units
// inside the chart are millimetres, with +x towards the nose.
export function auricles(pos:number[],co:number[],idx:number[],skin:Color,which:number,low:boolean){
 const rings=low?16:32,n=low?36:64
 const width=[1.01,1.086,.94][which],turn=[.171,.13,.231][which]
 const lobule=[1.12,.87,1.35][which],rootShift=[0,.75,-1.47][which]
 const bell=(x:number,w:number)=>Math.exp(-x*x/(w*w))
 for(const side of [-1,1]){
  const first=pos.length/3
  const face=(a:number,b:number,c:number)=>side>0?idx.push(a,b,c):idx.push(a,c,b)
  const point=(r:number,t:number,rear=false)=>{
   const u=r*Math.cos(t),v=r*Math.sin(t)
   const top=clip((v+.94)/.69)
   const x=u*(12.7+2.85*top-1.46*bell(v+.63,.24))
   const y=v*26
   const lobe=bell(y+20,7.6)*bell(x-1,10)
   const front=clip((x-1)/8)
   const rollOff=1-.92*front*clip((9-y)/7)
   const lip=bell(r-.854+.026*v,.098+.012*v)*(.22+.78*top)*rollOff
   const channel=bell(r-.671+.037*v,.087)*(.08+.92*top)*rollOff
   // Two crura of the antihelix, with the triangular fossa between
   // them. Begin the ridge by curling around the bottom of the bowl.
   const fold=bell(x+6.1-.074*(y+1)**2,2.32)*bell(y+.9,10.7)
   const upper=bell(x+5.2-(.16+.17*rootShift)*(y-6),2.2)*bell(y-10,7.32)
   const lower=bell(y-8.9-.28*x-rootShift,1.97)*bell(x+.84,6.4)
   const hollow=bell(x-.51,4.42)*bell(y-13.7-.12*x,2.76)
   // The root of the helix turns into the centre just above the
   // auditory canal, dividing the concha into two depressions.
   const rootRidge=bell(y-2.8-.057*(x-4)**2,1.78)*bell(x-6,6.1)
   const bowl=bell(x-1,6.7)*bell(y+3.6,6.7)
   const cymba=bell(x-3,3.5)*bell(y-6.46,2.73)
   const tragus=bell(x-8.97,2.4)*bell(y+4.01,4.6)
   const notch=bell(x-5.41,2.55)*bell(y+4.5,3.39)
   const shelf=bell(x-1.3,3.14)*bell(y+10.28+.31*x,2.14)
   const gap=bell(x-6,2.13)*bell(y+10,3.9)
   const crest=fold+(.81+.166*rootShift)*upper+(.78-.068*rootShift)*lower
   const depth=2.51*lip-1.61*channel+2.18*crest-1.33*hollow+2.25*rootRidge
    +4.26*tragus+3.23*shelf-3.21*bowl-2.54*notch-1.91*gap-1.57*cymba
   const root=76.1-.178*x+.02*y
   const surface=8.2+2.16*lobe*lobule+depth-.81*front*bell(y+2,11)
   const roll=Math.max(0,(r-.84)/.16)
   const z=rear?root-(15.6-3.9*lip)*Math.sqrt(clip(1-r*r)):root+surface*Math.sqrt(clip(1-roll*roll))
   const narrow=clip(1-.53*notch-.36*bowl-.21*gap-.18*hollow-.22*cymba-.19*channel,.17,1)
   const shade=rear?.49+.2*r:(.74-.154*v)*(.92+.112*lip+.085*lobe+.066*crest)*narrow
   const hang=1+.027*which+.012*side
   // Flatten the attached lobe on Marcus and round the lower edge
   // on Marta. Retain the same saddle at the helmet webbing.
   const X=x*width+.21-turn*y+.39*which+.77*lobe-1.11*gap
    +(lobule-1)*lobe*(x-3)+.58*bell(y-17,6)
   pos.push(X*.001,(-13.6+y*hang)*.001,z*side*.001)
   co.push(skin.r*shade*(1.094+.053*lip),skin.g*shade*(.835-.098*lip),skin.b*shade*(.832-.045*lip))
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
  // Round the back into the hairline without a planar fan. Reverse
  // the winding as the surface returns to the side of the skull.
  for(const radius of low?[.91,.52]:[.982,.925,.82,.67,.4]){
   const start=pos.length/3
   for(let j=0;j<n;j++){
    point(radius,j*2*Math.PI/n,true)
    const a=start+j,b=start+(j+1)%n
    face(a-n,a,b);face(a-n,b,b-n)
   }
  }
  const back=pos.length/3
  point(0,0,true)
  for(let j=0;j<n;j++)face(back,back-n+(j+1)%n,back-n+j)
 }
}
