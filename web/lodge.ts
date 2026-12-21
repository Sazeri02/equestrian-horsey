// Calgary. Each lodge spans seventeen metres. The front truss stands
// clear of the boarded loft, leaving a sheltered gallery beneath it.
import * as T from 'three'
import {group,box,mesh,rod,rand,V} from './mesh'
import {pane} from './glazing'

const cream=0xffedca,oak=0x865231,fir=0x553323,iron=0x263137,bronze=0xc39854
function timber(root:T.Group,tint:number,x:number,y:number,u:number,v:number,z:number,t:number,depth:number){
 const part=box(root,tint,(x+u)/2,(y+v)/2,z,Math.hypot(x-u,y-v),t,depth)
 part.rotation.z=Math.atan2(v-y,u-x)
 return part
}
const rise=6.14/8.5
export function boarding(seed:number){
 // Both edges of a board terminate on the roof line. Keep a common
 // boundary between neighbouring boards, including the ridge itself.
 const points:number[]=[],rgb:number[]=[],ix:number[]=[],r=rand(seed)
 const color=new T.Color()
 for(let i=-22;i<22;i++){
  const x=8.5*i/22,u=8.5*(i+1)/22,z=-18.46
  const a=points.length/3
  points.push(x,12.68,z,u,12.68,z,u,19-Math.abs(u)*rise,z,x,19-Math.abs(x)*rise,z)
  color.set(0xc88c58).multiplyScalar(.76+.44*r())
  // Darken the cut ends beneath the overhang.
  for(const f of [.88,.78,.57,.61])rgb.push(color.r*f,color.g*f,color.b*f)
  ix.push(a,a+1,a+2,a+2,a+3,a)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 geo.userData.preserveTint=true
 return geo
}

export function lodge(root:T.Group,trim:number,seed:number,central:boolean,edge:number){
 const red=0x9b3c30,porch=-16.75
 mesh(root,boarding(seed),oak)
 box(root,oak,0,12.84,-20.3,17,.29,4.19)
 box(root,fir,0,12.85,porch,17,.43,.51)
 box(root,cream,0,12.71,porch+.27,17,.082,.09)
 box(root,oak,0,15.84,porch,.369,6.08,.47)
 box(root,bronze,0,13.15,porch+.247,.437,.7,.062)
 // Gallery deck, support posts and the diagonal bays of the railing.
 box(root,oak,0,8.88,-19.26,17,.34,5.81)
 box(root,cream,0,8.937,-16.29,17,.17,.15)
 box(root,fir,0,10.081,-16.598,17,.136,.181)
 for(let i=0;i<8;i++){
  const a=2.125*i-8.5,b=a+2.125
  box(root,0xb47c49,a+1.056,9.53,-16.731,.102,1.062,.106)
  timber(root,0xad7043,a,9.053,b,10.03,-16.639,.106,.125)
  timber(root,oak,a,10.03,b,9.053,-16.78,.106,.107)
 }
 for(const j of [-1,1]){
  // A folded metal ridge and standing seams catch a strip of late sun.
  timber(root,trim,0,19,j*8.51,12.86,-24,.444,16.14)
  timber(root,cream,0,19,j*8.51,12.86,-15.86,.526,.28)
  timber(root,oak,0,18.58,j*8.44,12.49,-16.024,.226,.362)
  timber(root,0xd96b4c,0,19.34,j*8.51,13.20,-15.831,.091,.38)
  for(let i=0;i<9;i++)timber(root,red,0,19.288,j*8.51,13.148,-16.37-i*1.88,.065,.073)
  // King post truss with timber struts and iron splice plates.
  timber(root,oak,.22*j,13.07,4.18*j,15.56,porch,.267,.371)
  box(root,iron,3.98*j,15.436,porch+.193,.396,.324,.067)
  box(root,oak,7.924*j,6.76,porch,.498,13.18,.497)
  timber(root,oak,7.81*j,11.19,6.15*j,12.84,porch,.228,.29)
  box(root,bronze,7.924*j,12.413,porch,.612,.154,.613)
  box(root,iron,7.924*j,9.192,porch,.571,.272,.578)
  // The attic windows sit behind the timberwork.
  const u=1.26*j
  box(root,fir,u,14.67,-18.42,1.578,2.602,.22)
  pane(root,0x37464b,u,14.68,-18.29,1.273,2.29,.09)
  box(root,cream,u,14.69,-18.131,.073,2.34,.074)
  box(root,cream,u,14.86,-18.128,1.31,.073,.081)
  box(root,cream,u,13.44,-18.215,1.65,.142,.47)
  box(root,fir,u,15.914,-18.234,1.71,.178,.493)
  box(root,cream,4.28*j,10.87,-21.465,4.05,.119,.257)
  if(edge===j){
   // Close the exposed eave at the end of the block.
   box(root,oak,8.37*j,10.81,-19.27,.24,3.88,5.3)
   box(root,cream,8.47*j,12.61,-24,.23,.239,16.41)
  }
 }
 rod(root,red,V(0,19.22,-32.17),V(0,19.22,-15.67),.16,.16,8)
 // Valley flashing and rainwater leader at the junction of two bays.
 if(edge!==1){
  box(root,0x704137,8.5,12.825,-15.618,.718,.718,.197).rotation.z=.785398
  box(root,bronze,8.5,12.775,-15.479,.334,.339,.118).rotation.z=.785398
  rod(root,0x855536,V(8.5,8.97,-16.299),V(8.5,12.689,-16.299),.11,.11,7)
  rod(root,0x855536,V(8.5,12.69,-16.299),V(8.5,12.69,-15.677),.11,.11,7)
 }
 if(central)return
 const flowers=rand(seed+119)
 for(const side of [-1,1])if(flowers()<.81)basket(root,5.31*side,flowers)
 const r=rand(seed+1652)
 if(r()<.57||edge){
  const x=(r()>.5?1:-1)*(3.85+1.12*r()),h=19.36+1.22*r()
  box(root,0x99654e,x,h-2.27,-24.64,1.16,4.54,1.41)
  for(const y of [h-.48,h-.32,h])box(root,y===h?iron:red,x,y,-24.64,1.43,.129,1.635)
  for(const side of [-1,1])rod(root,0x764433,V(x+side*.28,h,-24.64),V(x+side*.28,h+.62,-24.64),.194,.221,7)
 }
}

export function lodgeClock(parent:T.Group,trim:number){
 const tower=group(parent,0,0,-17.97)
 box(tower,0xd9b788,0,12.64,0,7,25.28,6)
 for(const x of [-3.21,3.21]){
  box(tower,cream,x,16.49,3.038,.51,17,.423)
  for(const h of [12,18.63,24.84])box(tower,oak,x,h,3.04,.667,.42,.52)
 }
 for(const y of [12,18.46,24.9]){
  box(tower,fir,0,y,0,7.46,.254,6.62)
  box(tower,cream,0,y+.214,0,7.762,.186,6.91)
 }
 for(const x of [-1.66,0,1.66]){
  box(tower,fir,x,15.34,3.08,1.41,4.79,.24)
  box(tower,iron,x,15.34,3.21,1.167,4.395,.20)
  for(let i=0;i<14;i++)box(tower,oak,x,13.34+i*.31,3.37,1.2,.112,.304).rotation.x=.55
  box(tower,cream,x,13.014,3.245,1.65,.18,.739)
 }
 const face=group(tower,0,21.928,3.14)
 for(const [radius,z,color] of [[2.76,0,fir],[2.65,.133,bronze],[2.54,.207,iron],[2.286,.28,cream]]){
  rod(face,color,V(0,0,z-.178),V(0,0,z),radius,radius,56)
 }
 for(let i=0;i<60;i++){
  const arm=group(face)
  arm.rotation.z=i*Math.PI/30
  if(i%5===0){
   box(arm,iron,0,1.854,.325,.147,.53,.076)
   box(arm,bronze,0,2.422,.294,.131,.162,.09)
  }else box(arm,iron,0,2.047,.308,.062,.164,.049)
 }
 for(const [length,angle,w] of [[1.52,1.03,.176],[1.996,-1.27,.107]]){
  const arm=group(face)
  arm.rotation.z=angle
  box(arm,iron,0,(length-.387)/2,.381,w,length+.387,.096)
  box(arm,iron,0,length-.28,.385,w*1.54,w*1.54,.102).rotation.z=.785
 }
 rod(face,bronze,V(0,0,.396),V(0,0,.547),.236,.227,16)
 // A low flare over the trim and a steeper crown. Place a glazed
 // lantern and weather vane above the main roof.
 const cap=(y:number,h:number,a:number,b:number,col:number,n=4)=>{
  rod(tower,col,V(0,y,0),V(0,y+h,0),a,b,n).rotation.y=Math.PI/n
 }
 cap(25.147,1.161,5.94,4.39,trim)
 cap(26.308,3.895,4.39,1.52,trim)
 cap(30.176,.297,1.965,1.964,cream)
 cap(30.452,2.162,1.223,1.223,iron,8)
 for(const x of [-.884,.884])for(const z of [-.884,.884])box(tower,cream,x,31.474,z,.247,2.305,.247)
 cap(32.53,1.917,2.024,.204,trim,8)
 cap(34.37,1.98,.086,.064,bronze,8)
 cap(34.58,.365,.286,.217,bronze,8)
 box(tower,iron,0,35.789,0,2.38,.093,.087)
 box(tower,iron,-.884,35.789,0,.523,.483,.127)
 for(const d of [-1,1])timber(tower,iron,.684,35.789+d*.272,1.205,35.789,0,.108,.102)
}

// Guests stand in small groups behind the rail. Leave an opening at
// the stairs and both clock towers. The posts are 7.924 m off centre.
export function lodgeGuests(){
 const r=rand(62848),people:import('./terrace').Patron[]=[]
 for(let side=0;side<4;side++){
  const a=side*Math.PI/2,n=side%2?7:5,d=side%2?45:60
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*17
   if(!x&&!(side%2))continue
   const count=1+Math.floor(r()*5),sign=r()>.5?1:-1
   const start=r()*3-3
   for(let j=0;j<count;j++){
    const u=x+sign*(start+j*.87+.12*r()),z=-d-17.33-.36*r()
    people.push({x:u*Math.cos(a)+z*Math.sin(a),z:z*Math.cos(a)-u*Math.sin(a),y:9.05,
     yaw:a+.21*(r()-.5)-.58*Math.atan2(u,-z),size:.872+.146*r(),width:.845+.23*r(),
     kind:Math.floor(r()*8),shirt:Math.floor(r()*3),phase:6.283*r(),lean:.013+.084*r(),
     shade:(side===1?.84:side===2?.69:.56)*(.73+.41*r()),row:0})
   }
  }
 }
 return people
}

// Lightweight folded leaves and clusters of flowers. Their positions,
// hues and the amount trailing over the rim vary with each section.
function basket(root:T.Group,x:number,r:()=>number){
 const trough=group(root,x,9.933,-16.248)
 box(trough,0x3a322c,0,0,0,2.97,.324,.448)
 box(trough,0x935133,0,.115,0,3.053,.092,.507)
 const pos:number[]=[],rgb:number[]=[],ix:number[]=[]
 const col=new T.Color()
 const tint=r()<.25?0xffdbb4:r()<.5?0xff5057:0xde2433
 const tuft=(x:number,y:number,z:number,w:number,h:number,shade:number)=>{
  const first=pos.length/3
  col.setHex(shade)
  pos.push(x,y,z+w*.65);rgb.push(col.r,col.g,col.b)
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4,b=.77+.29*r()
   const gain=b*(1+.57*Math.sin(a))
   pos.push(x+w*b*Math.cos(a),y+h*b*Math.sin(a),z)
   rgb.push(gain*col.r,gain*col.g,gain*col.b)
   ix.push(first,first+1+i,first+1+(i+1)%5)
  }
 }
 for(let i=0;i<14;i++){
  const u=(i-6.5)*.222,y=.163+.138*r()
  tuft(u,y-.08,.265,.309,.22+.12*r(),r()<.5?0x36632d:0x62863b)
  for(let j=0;j<2;j++)tuft(u+.13*r(),y+.13*r(),.387,.106,.097,r()<.8?tint:0xff918a)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(ix);geo.computeVertexNormals()
 geo.userData.preserveTint=true
 mesh(trough,geo,oak)
}
