import * as T from 'three'
import {box,hoop,mesh,rod,V,rand} from './mesh'
import {pane} from './glazing'
import type {masonry} from './masonry'

const stone=0xd0c1a4,ivory=0xf2e9d3,iron=0x174533,slate=0x43515a,coal=0x272e35,brick=0xb06049
const wall=-21.92
function span(g:T.Group,col:number,x:number,y:number,u:number,v:number,z:number,h:number,d:number){
 box(g,col,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,d).rotation.z=Math.atan2(v-y,u-x)
}

function pediment(g:T.Group,x:number,r:number){
 const eave=15.06,peak=eave+.413*r
 // Close the entire tympanum through to the roof behind the raking cornice.
 const geo=new T.BufferGeometry()
 const face=[-r,eave,0,r,eave,0,0,peak,0]
 geo.setAttribute('position',new T.Float32BufferAttribute([...face,...face.map((v,i)=>i%3===2?-5:v)],3))
 geo.setIndex([0,1,2,5,4,3,0,2,3,2,5,3,2,1,4,2,4,5,0,3,4,0,4,1])
 const flat=geo.toNonIndexed()
 flat.computeVertexNormals()
 mesh(g,flat,0xb2a487,x,0,-21.47)
 for(const side of [-1,1]){
  span(g,slate,x,peak+.12,x+side*(r+.34),eave,-25.45,.265,9.09)
  span(g,ivory,x,peak+.05,x+side*(r+.3),eave-.08,-21.03,.325,.65)
  span(g,stone,x,peak+.29,x+side*(r+.37),eave+.138,-21.03,.106,.81)
  span(g,0x847256,x,peak-.32,x+side*(r-.72),eave-.021,-21.3,.102,.28)
  for(let i=side===1?1:0;i<r/.41;i++){
   const a=.41*i
   box(g,ivory,x+a*side,eave+.413*(r-a)-.215,-21.084,.174,.189,.34)
  }
  box(g,stone,x+side*(r-.34),11.12,-21.708,.73,7.71,.514)
  box(g,ivory,x+side*(r-.34),14.71,-21.52,.97,.239,.73)
 }
 const radius=r*.126,cy=eave+.161*r
 rod(g,coal,V(x,cy,-21.57),V(x,cy,-21.34),radius,radius,28)
 hoop(g,ivory,x,cy,-21.29,radius,.139)
 hoop(g,stone,x,cy,-21.268,radius*.85,.052)
 for(let i=-3;i<=3;i++){
  const v=i*.208
  box(g,0x807562,x,cy+v*radius,-21.246,1.68*radius*Math.sqrt(1-v*v),.065,.109)
 }
}

export function boundaryHouse(g:T.Group,w:number,long:boolean,side:number,work:ReturnType<typeof masonry>){
 // A dark backing sits behind every opening. Recess the sashes and
 // provide a brick return right up to the jambs at either side.
 const r=rand(87521+side*1247)
 box(g,brick,0,7.5,-26.52,2*w,15,8.12)
 box(g,0x424949,0,3.61,-22.14,2*w,7.22,.55)
 box(g,stone,0,7.28,-21.89,2*w+.18,.54,.84)
 for(let i=-w;i<w;i+=6){
  const x=i+3
  pane(g,0x32424b,x,4,-21.78,5.25,5.74,.17)
  box(g,stone,i+.032,3.53,-21.53,.667,7.06,.76)
  box(g,iron,x,5.17,-21.572,5.49,.161,.189)
  for(const j of [-1,0,1])box(g,ivory,x+j*1.354,4,-21.58,.088,5.77,.14)
 }
 box(g,stone,0,11.327,-21.86,2*w+.23,.196,.395)
 box(g,0x694836,0,14.632,-21.87,2*w+.11,.16,.37)
 box(g,stone,0,14.83,-21.812,2*w+.32,.237,.641)
 box(g,ivory,0,15.012,-21.82,2*w+.68,.186,1.193)
 // Slate roof, ridge flashing and chimney stacks.
 for(const j of [-1,1])
  box(g,slate,0,16.08,-26.14+j*2.35,2*w+.51,.26,5.21).rotation.x=j*.435
 box(g,coal,0,17.164,-26.14,2*w+.54,.174,.38)
 for(let i=-w+6;i<=w-5;i+=12){
  if(!long&&Math.abs(i)<9)continue
  const h=18.14+.62*r()
  box(g,0x864334,i,h-1.51,-25.63,1.82,3.02,1.32)
  for(const y of [h-.31,h])box(g,0x994835,i,y,-25.63,2.07,.131,1.56)
  box(g,stone,i,h+.134,-25.63,2.21,.14,1.65)
  for(const k of [-1,0,1])rod(g,0xac6046,V(i+.616*k,h+.14,-25.63),V(i+.616*k,h+.789,-25.63),.226,.187,8)
 }
 for(let i=-w;i<w;i+=3){
  const x=i+1.5
  const tint=new T.Color(brick).multiplyScalar(.88+.18*r()).getHex()
  for(const [base,y,h,top] of [[7.55,8.085,2.785,11.31],[11.31,11.854,2.348,14.752]]){
   const width=1.584
   work.panel(g,tint,i,base,wall,3,y-base)
   work.panel(g,tint,i,y+h,wall,3,top-y-h)
   for(const j of [-1,1]){
    const jamb=x+j*width/2
    work.panel(g,tint,j<0?i:jamb,y,wall,(3-width)/2,h)
    box(g,0x7c3b29,jamb+j*.044,y+h/2,-22.181,.09,h,.52)
    box(g,ivory,jamb-j*.055,y+h/2,-22.075,.11,h,.114)
   }
   pane(g,0x39414a,x,y+h/2,-22.23,width,h,.164)
   box(g,stone,x,y-.064,-21.89,1.901,.158,.72)
   box(g,0x6c402b,x,y+h-.044,-22.074,width+.06,.089,.318)
   box(g,0xd8b18d,x,y+h+.125,-21.899,1.807,.25,.194)
   box(g,ivory,x,y+h+.138,-21.803,.227,.325,.214)
   box(g,ivory,x,y+h/2,-22.053,.056,h,.084)
   for(const k of [1,2,3])box(g,ivory,x,y+h*k/4,-22.029,width-.12,k===2?.094:.042,.094)
  }
  if(i%12===0){
   rod(g,0x343e3c,V(i,.1,-21.401),V(i,14.96,-21.401),.077,.077,6)
   for(const y of [7.67,11.63,14.48])box(g,iron,i,y,-21.54,.241,.08,.442)
  }
 }
 for(const side of [-1,1]){
  const x=side*(w-.291)
  for(let i=0;i<18;i++)
   box(g,i%2?stone:ivory,x,7.731+.385*i,-21.918,i%2?.498:.745,.36,.389)
 }
 if(!long)pediment(g,0,9)
}

// Cast brackets, a row of open spandrels and a separate return at each
// end. The front rafters land on the same line as the column capitals.
export function ironStand(g:T.Group,trim:number,gold:number){
 const zinc=0x5a7370,front=-3.53
 const roof=(z:number)=>13.32-.088*(z+1.5)
 box(g,0x325548,0,roof(-11.75),-11.75,120.58,.318,20.58).rotation.x=.088
 box(g,trim,0,13.24,-1.498,120.6,.574,.319)
 box(g,ivory,0,13.519,-1.449,120.73,.115,.468)
 box(g,gold,0,13.179,-1.322,120.62,.064,.05)
 box(g,trim,0,13.013,front,120.4,.279,.389)
 for(let i=0;i<7;i++){
  const z=-1.935-3.214*i
  box(g,zinc,0,roof(z)-.218,z,120.12,.174,.148)
 }
 for(let x=-60;x<=60;x+=6){
  rod(g,trim,V(x,.015,front),V(x,12.98,front),.167,.108,8)
  for(const [y,r,h] of [[2.5,.22,.16],[9.74,.19,.168],[10.04,.184,.079],[12.72,.188,.529],[12.98,.24,.165]]){
   rod(g,y===10.04||y===12.98?gold:iron,V(x,y-h/2,front),V(x,y+h/2,front),r,r,8)
  }
  box(g,trim,x,roof(-11.75)-.266,-11.75,.178,.257,20.51).rotation.x=.088
  box(g,trim,x,12.526,-12.285,.144,.217,17.65)
  // Seat the rear end of each truss on a stanchion with a bearing
  // plate and a pair of collars. Keep them clear of the downpipes.
  const back=-20.811
  box(g,trim,x,7.307,back,.204,14.614,.231)
  box(g,iron,x,12.354,back,.468,.142,.626)
  for(const y of [8.49,12.16,14.462])box(g,zinc,x,y,back,.284,.156,.336)
  rod(g,iron,V(x,11.07,back),V(x,12.52,back+1.673),.099,.099,6)
  for(let k=0;k<8;k++){
   const z=front-k*2.16
   const a=k%2?12.53:roof(z)-.26,b=k%2?roof(z-2.16)-.26:12.53
   rod(g,zinc,V(x,a,z),V(x,b,z-2.16),.067,.067,5)
  }
  hoop(g,gold,x,11.977,front+.127,.47,.059)
  for(const j of [-1,1])if(Math.abs(x+j)<60){
   span(g,trim,x,9.832,x+j*2.856,12.912,front,.146,.207)
   span(g,0x518471,x,10.42,x+j*1.54,12.747,front+.088,.069,.125)
  }
  if(x===60)continue
  for(let k=0;k<14;k++){
   const a=k*Math.PI/14,b=(k+1)*Math.PI/14
   const left=x+3+3*Math.cos(a),right=x+3+3*Math.cos(b)
   const h=10.481+2.44*Math.sin(a),v=10.481+2.44*Math.sin(b)
   span(g,trim,left,h,right,v,front,.226,.318)
   span(g,0x487a61,left,h-.09,right,v-.09,front+.146,.053,.085)
   if(k>0&&Math.abs(k-7)>2)
    box(g,iron,left,(h+13)/2,front,.056,13-h,.077)
  }
  for(let j=0;j<8;j++){
   const u=x+.375+.75*j
   span(g,ivory,u-.36,12.946,u,12.786,-1.56,.103,.083)
   span(g,ivory,u,12.786,u+.36,12.946,-1.56,.103,.083)
  }
 }
}
