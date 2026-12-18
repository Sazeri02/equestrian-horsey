import type {Course} from '../content/courses'
import {clip} from './mesh'
import {stops} from '../content/circuit'
import {noise} from './weather'

// Base sRGB and summer stress. Independent of sun colour and cut.
const mixes=[
 [81,112,53,.21],[72,113,56,.08],[82,115,52,.15],[68,110,53,.05],
 [89,115,49,.25],[79,115,55,.11],[87,121,53,.20],[95,123,54,.27],
 [81,118,58,.10],[75,111,49,.14]
]
export type Sward=ReturnType<typeof sward>
// Signed change of heading per metre. More load across the outside
// of a tight turn scuffs the grass on a second, narrower line.
export function turnScuff(dx:number,dv:number,nx:number,nv:number){
 const l=Math.hypot(dx,dv),n=Math.hypot(nx,nv)
 if(l<1e-5||n<1e-5)return 0
 const bend=2*(dx*nv-dv*nx)/(l*n*(l+n))
 return Math.sign(bend)*clip((Math.abs(bend)-.038)*9)
}
// Both competition surfaces inherit the same history of earlier rounds.
// Keep the sand free of the grass-specific colour and drought field.
export function groundTraffic(c:Course,grass=false){
 const site=c.circuit?.site??0
 const stress=mixes[site][3]
 const field=grass?noise(4431+site*187):undefined
 // Stamp a quarter-metre grid in floor coordinates. Arc points are
 // closer together than straight points, so weight by distance travelled.
 const w=361,h=481
 const traffic=new Float32Array(w*h)
 function stamp(x:number,z:number,r:number,power:number){
  const u=(x+45)*4,v=(z+60)*4,r2=16*r*r
  for(let j=Math.max(0,Math.ceil(v-4*r));j<=Math.min(h-1,v+4*r);j++){
   for(let i=Math.max(0,Math.ceil(u-4*r));i<=Math.min(w-1,u+4*r);i++){
    const f=1-((i-u)**2+(j-v)**2)/r2
    if(f>0)traffic[j*w+i]+=power*f*f
   }
  }
 }
 let d=0
 for(let i=1;i<c.route.length;i++){
  const [x,v]=c.route[i],[a,b]=c.route[i-1]
  const step=Math.hypot(x-a,v-b)
  if(step<1e-5)continue
  d+=step
  // Earlier rounds don't follow the ideal line exactly.
  const offset=.66*Math.sin(.19*d)+.47*Math.cos(.31*d+site)
  const width=2.35+.48*Math.sin(.134*d)
  const cx=.5*(x+a),cz=-.5*(v+b),rx=(v-b)/step,rz=(x-a)/step
  const next=c.route[i+1]
  if(next){
   const turn=turnScuff(x-a,v-b,next[0]-x,next[1]-v)
   if(turn){
    const line=.57*offset+.45*turn
    stamp(cx+rx*line,cz+rz*line,1.15,.19*Math.abs(turn)*Math.min(1,step))
   }
  }
  stamp(cx+rx*offset,cz+rz*offset,width,
   (.22+.12*Math.cos(.55*d+site)+.07*Math.sin(.15*d))*step/width)
 }
 // Suppress traffic through the jump itself. Add disturbed ground at
 // the two ends. A wide oxer pushes the landing patch farther away.
 for(const g of c.g){
  if(!g.k)continue
  const [x,v]=g.p,[a,b]=g.d
  for(const side of [-1,1]){
   const t=side<0?-2:2.35+g.l
   // Break the edge along the line of travel. Several shallow,
   // offset lobes prevent mirrored disks on either side of the rails.
   for(let i=-2;i<=3;i++){
    const u=t+side*(i*.49+.08*Math.sin(i+g.num))
    const offset=.34*Math.cos(4*i+side+g.num)
    const power=(side<0?.195:.25)*(1-.16*Math.abs(i))
    stamp(x+a*u+b*offset,-v-b*u+a*offset,1.6+.17*Math.sin(g.num+i),power)
   }
  }
  stamp(x+a*g.l*.5,-v-b*g.l*.5,1.54,-1)
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i*.25-45,z=j*.25-60,k=j*w+i
  if(!field){traffic[k]=Math.max(0,traffic[k]);continue}
  const moisture=field(.096*x-.058*z,.058*x+.096*z)
  const edge=Math.hypot(Math.max(Math.abs(x)-33,0),Math.max(Math.abs(z)-48,0))
  const rail=clip((edge-4.2)*.47)*clip((11.6-edge)*.79)
  traffic[k]=Math.max(0,traffic[k])+.33*rail+stress+.34*moisture+.14*field(x*.87,z*.87)
 }
 function wear(x:number,z:number){
  const u=clip((x+45)*4,0,w-1.001),v=clip((z+60)*4,0,h-1.001)
  const i=Math.floor(u),j=Math.floor(v),k=i+j*w,a=u-i,b=v-j
  return (traffic[k]*(1-a)+traffic[k+1]*a)*(1-b)+(traffic[k+w]*(1-a)+traffic[k+w+1]*a)*b
 }
 return {wear,traffic,w,h}
}
// A scan contains shadows between tufts from its capture. At night
// in Athens the other lamp banks fill those gaps. Preserve the normal
// field, the short fibres and the relief under the moving shoes.
export function grassBanks(c:Course){
 return !c.circuit?.site&&c.night&&(c.mode===0||c.mode===3)&&!c.circuit?.sand
}
export function sward(c:Course,compact=false){
 const site=c.circuit?.site??0
 // The scanned bed and diffuse fallback have different responses
 // to the four banks. Match their grass and cut ends in Athens.
 const night=grassBanks(c)
 const [red,green,blue,stress]=night?
  (compact?[108,134,42,.21]:[93,124,26,.21]):mixes[site]
 const {wear}=groundTraffic(c,true)
 return {red,green,blue,stress,wear,straw:summer(site),overcast:canopyStrength(site,c.night)}
}

// At grazing angles the lit tips catch a warm reflection. The canopy
// removes that light, leaving bluer skylight between the blades.
// Lamp spill and the diffuse indoor lighting keep their existing tints.
export function canopyStrength(site:number,night:boolean){
 const room=stops[site].scene
 return night||room==='glass'||room==='hall'?0:1.94
}

// Multiply by local brightness after separating the sky and sunlight.
export function grassLight(light:number,response:number){
 const shade=Math.max(0,1-light),cover=clip(response*shade)
 return [light-.08*shade-.118*cover,light-.016*cover,light+.37*shade+.217*cover]
}
// Straw-coloured areas persist where the summer grass has dried.
// Keep their centres in world space across course edits and replays.
// A separate patch of ground near the takeoff may show bare soil instead.
export function summer(site:number){
 const parched=[.64,.19,.45,.08,.8,.1,.59,.42,.06,.24][site]
 const broad=noise(41934+site),edge=noise(6713+site)
 return (x:number,z:number)=>{
  const m=broad(x*.16-z*.092,z*.16+x*.092)
  const r=edge(.89*x+.33*z,.89*z-.33*x)
  const y=broad(2.78*x-1.6*z,1.6*x+2.78*z)
  const u=clip((m+.63*r+.39*y-.252)*3.72)
  return parched*u*u*(3-2*u)
 }
}
