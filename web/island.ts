import * as T from 'three'
import {box,mesh} from './mesh'

export const lagoon=0x158496
const lime=0xfffae7,ochre=0xc99766,shade=0x53443a
const mint=0x89cda8,peach=0xf4c5a4,stone=0xd0bd8a

// Layer the little timber facades outwards from the central gable.
// The house backs face one another, so the reverse view has shutters too.
export function island(p:T.Group,h:number,low:boolean){
 box(p,lagoon,.69,.067,0,.908,.134,.69)
 box(p,lime,.69,.128,0,.921,.031,.70)
 function house(x:number,w:number,top:number,offset:number,paint:number,dormer=false){
  const rise=w*.28,eave=top-rise,base=dormer?top-.39:.14
  const profile=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),
   new T.Vector2(w/2,eave-base),new T.Vector2(0,top-base),new T.Vector2(-w/2,eave-base)])
  const depth=offset===0?.112:.05
  const geo=new T.ExtrudeGeometry(profile,{depth,bevelEnabled:false,steps:1})
  const trim=dormer?.021:.032
  for(const face of [-1,1]){
   const z=offset*face
   if(face===1||offset)mesh(p,geo,paint,x,base,z-depth/2)
   const front=z+face*(depth/2+.007)
   box(p,lime,x,eave,front,w+.025,trim,.024)
   const height=Math.min((eave-base)*.65,dormer?.19:.303)
   const y=eave-height/2-(dormer?.033:.084)
   for(const sign of [-1,1]){
    const roof=box(p,lime,x+w*.25*sign,eave+rise/2,front,Math.hypot(w/2,rise)+.046,trim,.037)
    roof.rotation.z=-sign*Math.atan2(rise,w/2)
    const u=x+sign*w*.245
    box(p,shade,u,y,front,w*.186,height,.02)
    box(p,ochre,u,y,front+face*.008,w*.139,height-.019,.014)
    if(!low){
     box(p,lime,u,y-height*.5,front+face*.009,w*.215,.019,.036)
     box(p,shade,u,y,front+face*.015,.008,height-.019,.01)
     for(let i=1;i<4;i++)box(p,0xad7951,u,y+height*(i/4-.5),front+face*.016,w*.133,.008,.007)
    }
   }
  }
 }
 // Backing rails join the stepped profiles above the plinth.
 for(const y of [.24,.57])box(p,0x97785a,.701,y,0,.824,.057,.47)
 box(p,stone,.69,h-.302,0,.145,.137,.191)
 house(.692,.474,h-.208,0,stone)
 house(.397,.275,h*.78,.11,lagoon)
 house(.979,.324,h*.824,.11,peach)
 house(.682,.435,h*.691,.18,mint)
 house(.472,.386,h*.45,.245,stone)
 house(.912,.409,h*.518,.245,lagoon)
 house(.684,.274,h-.019,.108,mint,true)
}
