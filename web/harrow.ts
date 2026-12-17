import {groundTraffic} from './sward'
import type {Course} from '../content/courses'
import {clip} from './mesh'

// Keep the raked surface intact until tracks overlap. Quantise the
// history once so baking and shading read exactly the same pressure.
export function sandTraffic(c:Course){
 const {wear,traffic,w,h}=groundTraffic(c)
 const pixels=new Uint8Array(w*h)
 for(let i=0;i<traffic.length;i++){
  const t=clip((traffic[i]-.055)*1.24)
  pixels[i]=Math.round(255*t*(2-t))
  traffic[i]=pixels[i]/255
 }
 return {wear,pixels,w,h}
}

// Travel direction, working width (m), spacing between teeth (m),
// surface moisture and base colour of the sand and fibre mixture.
const rings=[
 [4,2.7,.098,.35,202,170,127],[-15,2.45,.109,.51,188,157,116],
 [86,3.1,.123,.31,206,181,141],[21,2.8,.096,.49,192,167,131],
 [-26,2.65,.112,.30,221,184,132],[11,2.35,.084,.62,202,178,146],
 [75,2.5,.107,.37,216,191,148],[-6,3.12,.121,.23,227,199,153],
 [89,2.28,.087,.55,197,169,134],[32,2.83,.116,.47,195,168,126]
]
export function harrow(site:number){
 const [degrees,width,spacing,damp,red,green,blue]=rings[site]
 const theta=degrees*Math.PI/180,x=Math.cos(theta),z=Math.sin(theta)
 const frequency=2*Math.PI/spacing,phase=site*1.931
 function tracks(u:number,v:number,patch:number,clump:number,grain:number,rail:number){
  const across=x*u+z*v,along=z*u-x*v
  // Overlapping wheel paths wander together, disturbed locally by use.
  const drift=.24*Math.sin(.135*along+phase)+.079*Math.sin(.38*along+.15*across)
  const pass=(across+drift+.085*patch+.042*clump)/width
  const mark=Math.abs(pass-Math.floor(pass)-.5)
  const tyre=Math.max(0,1-Math.abs(mark-.293)*21)
  const overlap=Math.max(0,1-Math.abs(mark-.46)*17)
  const rib=Math.cos(2*Math.PI*pass*11+1.3*grain)
  return (.015*rib-.092*tyre*tyre+.048*overlap)*(1-.93*rail)
 }
 return {x,z,width,frequency,phase,damp,red,green,blue,tracks}
}
