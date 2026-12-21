import {eave,lip} from './soers'
import {soersLight} from './soers-light'
import {palaceLight} from './glass-roof'
import {stops} from '../content/circuit'
import {clip} from './mesh'
import {spill} from './floodlights'
import {daylightAxis,mastShade} from './mast'

// East stand in Athens, in metres. The fascia runs along world Z.
// The sloping roof continues behind it beyond the playing surface.
export const pressLip={centre:3,setback:9.14,height:17.24,span:61.09,rise:.255,depth:.26} as const
function projectPavilion(){
 const sun=daylightAxis(0),dx=-sun.x/sun.y,dz=-sun.z/sun.y
 const {centre,setback,height,span,rise,depth}=pressLip
 const front=45+setback-depth/2+(height+rise/2)*dx
 const mid=centre+height*dz,half=(span+rise*Math.abs(dz))/2
 // The lookup controls both direct sun and diffuse fill. Use an
 // effective 1.2 degree half-angle for the combined transition, then
 // project its radius onto each axis of the horizontal field.
 const radius=height*sun.length()/sun.y*Math.tan(1.2*Math.PI/180)
 return {front,start:mid-half,end:mid+half,across:radius*Math.hypot(1,dx),along:radius*Math.hypot(1,dz)}
}
export const pavilionShadow=projectPavilion()

// Diffuse light on the riding surface. Use world x,z throughout, with the
// entrance at positive z. Athens, Aachen and Paris share each roof projection on
// both the footing and the moving pair. Other venues keep vertex light.
export function projectedRoof(site:number){
 return site===0||site===1||site===5
}

export function arenaLight(site:number,night:boolean){
 const scene=stops[site].scene
 const {abs,cos,sin}=Math
 const edge=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
 const band=(x:number)=>Math.pow(.5+.5*cos(x),6)
 if(scene==='hall')return (x:number,z:number)=>
  .82+.14*band(x*Math.PI/12)+.075*band(z*Math.PI/4.1)+.09*edge((60-abs(z))/14)
 if(scene==='glass')return palaceLight()
 if(night)return (x:number,z:number)=>spill(x,z)
 switch(scene){
  case 'athens':{
   const {front,start,end,across,along}=pavilionShadow
   return (x:number,z:number)=>{
    if(x<=front-across||z<=start-along||z>=end+along)return 1
    return 1-.51*edge(.5+(x-front)/(2*across))*edge(.5+Math.min(z-start,end-z)/(2*along))
   }
  }
  case 'cable':return soersLight()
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

// The west lane, its photographers, barrier and rail are outside
// the moving shadow camera but share the same filtered roof mask.
export function westLane(){
 const sun=daylightAxis(1),light=soersLight(),mast=mastShade(1,false)
 return (x:number,y:number,z:number)=>{
  if(x>-33||x<-49||y>2.2)return 0
  const u=x-y*sun.x/sun.y,v=z-y*sun.z/sun.y
  return 1.94*Math.max(1-light(u,v),mast(u,v))
 }
}

// Project each seated spectator toward the sun in stand coordinates.
// Use a soft edge so seat backs and heads straddling the lip stay coherent.
export function seatLight(style:string,side:number,x:number,row:number,sun:{x:number,y:number,z:number},night:boolean){
 if(night)return 1
 const long=side%2===1,press=style==='athens'&&side===3
 const roof=press?16.63:long&&style==='cable'?eave(x):long&&style==='iron'?14.1:0
 if(!roof)return 1
 const height=2.52+.386*row
 const sign=side===3?1:-1
 let t=(roof-height)/sun.y
 // The curved edge can rise half a metre between the seat and
 // the ray intersection. Refine the throw before testing the cut.
 if(style==='cable')for(let i=0;i<2;i++)t=(eave(x+t*sign*sun.z)-height)/sun.y
 const u=x+t*sign*sun.z,depth=4+.84*row+t*sign*sun.x
 const half=press?30.5:60,centre=press?pressLip.centre:0
 const edge=clip((half-Math.abs(u-centre)+.95)/1.9)
 const front=press?9.1:style==='iron'?1.5:lip(u)
 const back=press?26.7:style==='iron'?20.5:22.8
 const cover=edge*clip((depth-front+1.2)/2.4)*clip((back-depth+1.2)/2.4)
 // The glazing and solid wall also shelter rows behind the roof lip.
 const wall=press?clip((depth-back+1.2)/2.4)*edge:0
 return 1-(style==='iron'?.39:.62)*Math.min(1,cover+wall)
}

// Irradiance on the two Athens long stands. x runs along a stand, in
// metres. The open corners pick up cross-light from the nearest banks.
// On the west side the low canopy spans nine bays. On the other side
// the deeper rows sit under the press pavilion, centred 3 m off axis.
export function terraceLight(side:number,x:number,row:number){
 const edge=(t:number)=>{const v=clip(t);return v*v*(3-2*v)}
 const west=side===1
 const depth=clip(row/13)
 const overlap=west?edge((49.5-Math.abs(x))/5):edge((33-Math.abs(x-3))/6)
 const roof=overlap*(west?.39*edge((row+2)/8):.24*edge((row-5)/8))
 const corners=.16*edge((Math.abs(x)-12)/43)
 // The top landing at each aisle receives a little light from behind.
 const dx=x-5.25-10.5*Math.round((x-5.25)/10.5)
 const passage=.19*Math.exp(-.13*dx*dx-.062*(row-12)**2)
 const spill=.08*Math.cos(x*.12+.36*side+depth*.92)**2
 return (.92+corners+spill)*(1-.47*depth)*(1-roof)+passage
}
