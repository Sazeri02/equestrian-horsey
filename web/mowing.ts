// Angle of travel in x,z, roller width in metres, phase at centre,
// intensity of the nap. Each club has its own groundskeeping pattern.
const plans=[
 [4,4.9,.27,.084],[90,4.5,.5,.162],[27,5.2,.2,.146],
 [-21,3.8,.41,.125],[62,5.6,.63,.117],[0,3.6,.5,.092],
 [113,4.3,.22,.124],[45,5.5,.4,.091],[90,3.3,.34,.083],[-39,4,.18,.147]
]
export function mowing(site:number){
 const [angle,width,offset,strength]=plans[site]
 const x=Math.cos(angle*Math.PI/180),z=Math.sin(angle*Math.PI/180)
 const rate=Math.PI/width,phase=offset*Math.PI
 // The blade lean changes sign each pass. Slightly soften the turn
 // between passes and let it flatten where the warm-up track crosses.
 const nap=(x0:number,z0:number)=>Math.tanh(6*Math.sin(rate*(z0*x-x0*z)+phase))
 return {x,z,rate,phase,strength,nap}
}

// Bearing, swath width, phase and residual contrast of the previous
// pass. The second cut crosses it obliquely at several venues.
const under=[
 [94,5.35,.44,.069],[-4,4.5,.34,.034],[-28,5.4,.62,.042],
 [48,4.2,.19,.053],[-16,5.1,.72,.031],[90,3.6,.27,.05],
 [59,4.3,.37,.023],[-45,5.5,.72,.036],[0,3.3,.19,.044],[16,4.8,.6,.037]
]
export function rollPattern(site:number,night:boolean){
 const cut=mowing(site)
 const [angle,width,offset,residue]=under[site]
 const a=-Math.sin(angle*Math.PI/180)/width,b=Math.cos(angle*Math.PI/180)/width
 const gain=night?.56:1
 // The wheels run inboard of the cutting ends. The turf map's mip
 // chain filters these narrow impressions down the long side.
 function tone(x:number,z:number,rail:number,thin:number,patch:number){
  const previous=x*a+z*b+offset+.014*patch
  const stripe=Math.max(-1,Math.min(1,7*Math.sin(previous*Math.PI)))
  const lane=((z*cut.x-x*cut.z)*cut.rate+cut.phase)/Math.PI
  const edge=Math.abs(lane-Math.round(lane))*Math.PI/cut.rate
  const tyre=Math.max(0,1-Math.abs(edge-.27)*7.4)
  const intact=(1-.92*rail)*(1-.76*thin*thin)
  return gain*intact*(residue*stripe+.32*cut.strength*cut.nap(x,z)-.041*tyre)
 }
 return {tone,cut,gain}
}
