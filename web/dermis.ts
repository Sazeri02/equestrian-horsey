import {rand} from './mesh'

// sRGB base before blood flow, sun marks and helmet shade. Keep the
// skull, ear, neck and the transition across the jaw in agreement.
export const complexionBase=[0xd99e7c,0xae6c51,0xe7b59e] as const

type Dab=(z:number,y:number,a:number,b:number,slope:number,r:number,g:number,blue:number)=>void
// Millimetres in the same front projection used for the brows.
// The first column is signed distance from the facial midline.
const patches=[
 [[-44,-17,10,4,52],[-34,-24,8,5,25],[39,-19,13,5,47],[51,-25,6,3,16],[-7,-17,7,3,11]],
 [[-47,-19,8,6,30],[37,-21,10,5,22],[5,-18,7,5,7],[-26,-26,8,4,12]],
 [[-47,-20,12,7,82],[-32,-15,11,4,74],[46,-24,13,7,91],[29,-18,7,5,82],[3,-16,10,7,88],[-11,-22,8,4,47]]
]
const marks=[
 [[-42,-21,.84,.28],[47,-32,.66,.24],[-34,-50,.58,.21]],
 [[44,-11,.82,.28],[-31,-24,.66,.23],[59,-31,.78,.28]],
 [[-29,-18,.62,.3],[16,-24,.69,.29],[-8,-17,.53,.25],[33,-25,.73,.32]]
]
export function sunMarks(which:number,stain:Dab){
 const random=rand(58409+311*which)
 const bell=()=>random()+random()+random()-1.5
 function fleck(z:number,y:number,r:number,a:number){
  const tilt=random()-.5
  const tint=.57+.16*random()
  stain(z,y,r,r*(.57+.62*random()),tilt,tint*a,.92*a,a)
  stain(z+r*.35,y-r*.19,r*.64,r*.46,-tilt,.235*a,.38*a,.44*a)
 }
 // The exposed cheekbone takes more pigment than the under-eye
 // hollow. A few larger marks establish an asymmetric pattern.
 for(const [z,y,r,d] of marks[which]){
  stain(z,y,1.7*r,1.4*r,0,d*.22,d*.37,d*.49)
  fleck(z,y,r,d)
 }
 for(const [z,y,w,h,n] of patches[which])for(let k=0;k<n;k++){
  const u=bell()*w
  const radius=(.22+.89*random()**2.2)*[.9,.93,1][which]
  const alpha=(.084+.315*random()**2)*[.84,.68,1][which]
  fleck(z+u,y+h*bell()+.14*u*Math.sign(z),radius,alpha)
 }
 // A softer surrounding band connects the clusters at a distance.
 const total=[350,289,620][which]
 for(let i=0;i<total;i++){
  const z=116*(random()-.5),a=Math.abs(z)
  const depth=(.035+.18*random()**2)*(a>16||which===2?1:.34)
  const y=-21+.055*(a-26)+bell()*23
  if(y> -10||y< -42)continue
  fleck(z,y,.19+.48*random()**1.8,depth)
 }
}
