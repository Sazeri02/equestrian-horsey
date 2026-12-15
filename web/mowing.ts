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
