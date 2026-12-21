import {beamPitch,bridgeAt,lightLevel} from './palexpo'
import {clip,V} from './mesh'

// Three directional lobes approximate the strongest portions of the
// ceiling from the middle of the course. The key is the right-hand
// end module on the next bridge. The outer modules four rows
// away illuminate the sides of the pair and the lay of the coat.
export const bridgeKey=()=>V(4.9,lightLevel,bridgeAt(-1))
export const bridgeFill=()=>V(-28.9,lightLevel,bridgeAt(4))
export const bridgeRim=()=>V(28.9,lightLevel,bridgeAt(-4))

// Nearby area sources for the moving shadow. Across the hall the
// two weights add to one. Along it the four overlapping cosine
// windows have the same property. A bank enters or leaves with
// zero weight and zero slope. At the entrance retain only real bridges
// and renormalise, including the shifted end row.
export function bridgeSamples(x:number,z:number,emit:(x:number,y:number,z:number,w:number)=>void){
 const u=clip(x,-48,48),v=clip(z,-82,82)
 const cx=Math.floor(u/24),cz=Math.floor(v/beamPitch)
 const start=Math.max(-10,cz-1),end=Math.min(10,cz+2)
 const weight=(j:number)=>.25+.25*Math.cos(.5*Math.PI*(j-v/beamPitch))
 let sum=0
 for(let j=start;j<=end;j++)sum+=weight(j)
 for(let i=cx;i<=cx+1;i++){
  if(i>2)break
  const dx=24*i-x
  const horizontal=.5+.5*Math.cos(Math.PI*(i-u/24))
  for(let j=start;j<=end;j++){
   const dz=bridgeAt(j)-z
   const gain=horizontal*weight(j)/sum
   if(gain>0)emit(dx,lightLevel,dz,gain)
  }
 }
}
