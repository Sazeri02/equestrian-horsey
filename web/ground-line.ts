import * as T from 'three'
import {mesh} from './mesh'
import {wingBoard} from './standard'

// A pair of portable ground lines, each on a continuous sill. Cut the
// chevron into the ends of the planks so their lower edges sit flat.
export function groundLine(p:T.Group,width:number,paint:number,low:boolean){
 const pos:number[]=[],tint:number[]=[],idx:number[]=[]
 const enamel=new T.Color(paint)
 const trim=enamel.clone().lerp(new T.Color(0x431c14),.23).multiplyScalar(.54)
 const light=new T.Color(0xfff5d9),gold=new T.Color(0xf0ba59)
 const sill=enamel.clone().multiplyScalar(.49).getHex()
 for(const side of [-1,1])wingBoard(p,'tie',sill,side*width/4,.031,.228,width/2-.012,.062,.134)
 const step=width/16
 for(let i=0;i<16;i++){
  const centre=(i-7.5)*step,half=step/2-.006
  const patina=.97+.046*Math.sin(i*7.38)
  const height=(u:number)=>.31+u*(i%2?.27:-.27)
  function point(u:number,y:number,z:number,c:T.Color,gain=1){
   const s=patina*gain
   tint.push(c.r*s,c.g*s,c.b*s)
   return pos.push(centre+u,y,.228+z)/3-1
  }
  // Walk around the bevels from the front. Full and compact meshes
  // share the same clearance behind the board at the lowest rail.
  const corners=[[-half+.007,.045],[half-.007,.045],[half,.038],[half,-.038],
   [half-.007,-.045],[-half+.007,-.045],[-half,-.038],[-half,.038]]
  for(let k=0;k<8;k++){
   const a=corners[k],b=corners[(k+1)%8]
   const v=k%2?1.15:k%4?.78:1
   let prev=-1
   function row(y:number,c:T.Color,value:number,top=false,lip=0,start=false){
    const first=pos.length/3
    for(const [u,z] of [a,b])point(u*(1-lip/half),top?height(u)-y:y,z*(1-lip/.045),c,v*value)
    if(!start&&prev!==-1)idx.push(prev,prev+1,first,first,prev+1,first+1)
    prev=first
   }
   row(.062,enamel,.54)
   row(.132,enamel,.97)
   row(.07,enamel,1,true)
   row(.065,trim,1,true)
   row(.058,trim,1,true)
   row(.058,light,.94,true,0,true)
   row(.034,light,1,true)
   row(.034,enamel,1,true,0,true)
   row(.009,enamel,1.06,true)
   row(0,enamel,1.26,true,.006)
  }
  for(const end of [false,true]){
   const lip=end?.006:0
   const ids=corners.map(([u,z])=>point(u*(1-lip/half),end?height(u):.062,z*(1-lip/.045),enamel,end?1.13:.45))
   if(!end)ids.reverse()
   for(let j=1;j<7;j++)idx.push(ids[0],ids[j],ids[j+1])
  }
  // Two domed bolt heads per plank. The dark washer is part of
  // the same batch as the wood and catches light at grazing angles.
  if(!low)for(const side of [-1,1])for(const y of [.112,.184]){
   const stem=point(0,y,side*.054,gold,1.28)
   for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    for(const [r,z] of [[.012,.049],[.014,.045]]){
     point(r*Math.cos(a),y+side*r*Math.sin(a),side*z,z>.045?gold:trim,.87+.23*Math.sin(a)*side)
    }
    const a0=stem+1+2*j,b0=stem+1+2*((j+1)%8)
    idx.push(stem,a0,b0,a0,a0+1,b0,b0,a0+1,b0+1)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setIndex(idx);g.computeVertexNormals()
 g.userData.preserveTint=true
 mesh(p,g,0xffffff)
}
