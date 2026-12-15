import {stops} from '../content/circuit'
import {clip} from './mesh'
import {spill} from './floodlights'

// Diffuse light on the riding surface. Use world x,z throughout, with the
// entrance at positive z. Sample once per floor vertex or grass seed. Sand
// relief interpolates these same samples along the underlying diagonals.
export function arenaLight(site:number,night:boolean){
 const scene=stops[site].scene
 const {abs,cos,sin}=Math
 const edge=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
 const band=(x:number)=>Math.pow(.5+.5*cos(x),6)
 if(scene==='hall')return (x:number,z:number)=>
  .82+.14*band(x*Math.PI/12)+.075*band(z*Math.PI/4.1)+.09*edge((60-abs(z))/14)
 if(scene==='glass')return (x:number,z:number)=>{
  // Soft outlines of the two truss chords projected across the floor.
  const bridge=(z-12-.07*x)*Math.PI/4.1
  const rib=1.73*x+.005*x*abs(x)
  return 1.035-.126*band(bridge)-.056*band(bridge-.83)-.067*band(rib)-.13*edge((abs(x)-32)/13)
 }
 if(night)return (x:number,z:number)=>spill(x,z)
 switch(scene){
  case 'athens':return (x:number,z:number)=>1-.51*edge((x+z*.115-32.4)*.96)*edge((50-abs(z))*.55)
  case 'cable':return (x:number,z:number)=>1-.31*edge((-x-40+.00059*z*z)*.67)*edge((59-abs(z))/4)
  case 'iron':return (x:number,z:number)=>1-.17*edge((-x-39.7)*.36)*edge((56-abs(z))/7)
  case 'villa':return (x:number,z:number)=>{
   const u=z+.33*(x+45)
   const arcade=edge((-x-23+2.7*cos(.838*u))*.66)
   const trees=edge((-x-7+4*sin(.53*u)+2*sin(1.37*u))*.31)
   return 1-(.32*arcade+.15*trees)*edge((60-abs(u))*.29)
  }
  case 'alpine':return (x:number,z:number)=>1-.38*edge((x-36+4*cos((z-.35*x)*Math.PI/8.5))*.49)
  case 'royal':return (x:number,z:number)=>1-.38*edge((-x-34+1.8*cos(.7*z))*.55)-.16*edge((z-54)/5)
  case 'harbour':return (x:number,z:number)=>1-.14*edge((x-39)/6)-.12*edge((z-53)/7)
  default:return ()=>1
 }
}
