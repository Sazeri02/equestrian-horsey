// Members’ galleries at the Soers. The long glazed elevation is set
// back behind an open terrace under the two suspension roofs.
import * as T from 'three'
import {V,box,group,mesh,rod,hoop,rand} from './mesh'
import {pane} from './glazing'
import type {Patron} from './terrace'

const white=0xf2f2e9,zinc=0x93a2a1,beech=0xc69261,oak=0x8d603f,ink=0x18292d
const spandrel=0x233e42,slate=0x374650,shade=0x24343f
const floor=9.04,edge=-17.69,wall=-22
const {abs,PI,sin,cos}=Math
function plan(side:number){
 const long=!!(side%2),w=long?60:45,n=long?15:11,pitch=2*w/n
 return {w,n,pitch,long}
}

// Keep the fins clear of the sliding doors and the deck clear of
// the seated crowd below. The posts meet the roof beam at each bay.
function suite(st:T.Group,pitch:number,id:number,trim:number,gold:number){
 const w=pitch/2
 box(st,spandrel,0,10.78,wall+.037,pitch,3.48,.117)
 for(const j of [-1,1]){
  const x=j*(w*.5-.045)
  pane(st,0x38566b,x,10.79,wall+.138,w-.22,3.07,.099)
  box(st,zinc,x,10.79,wall+.249,.076,3.12,.115)
  box(st,white,x,11.73,wall+.25,w-.142,.081,.111)
  box(st,ink,x,9.51,wall+.248,w-.156,.13,.115)
  // Vertical sun screens with the warm edge facing the ring.
  const slats=id%3===0?4:id%3===1?(j===1?8:3):(j===1?5:6)
  for(let k=0;k<slats;k++){
   const u=j*(w-.394-.214*k)
   box(st,k%3?beech:oak,u,10.87,wall+.518,.101,3.32,.431).rotation.y=j*.448
  }
 }
 box(st,white,0,10.8,wall+.295,.17,3.4,.28)
 box(st,white,0,12.335,wall+.471,pitch,.186,.784)
 box(st,oak,0,12.519,-19.803,pitch,.129,4.4)
 for(const z of [-21,-19.4,-17.73])box(st,beech,0,12.412,z,pitch,.094,.123)
 for(const j of [-1,1]){
  const x=j*(w-.135)
  box(st,white,x,10.786,edge-.212,.207,3.52,.274)
  box(st,trim,x,9.507,edge-.212,.229,.912,.3)
  box(st,gold,x,9.946,edge-.212,.24,.083,.318)
  rod(st,white,V(x,11.74,edge-.21),V(x-j*.812,12.52,edge-.21),.063,.069,6)
 }
 // Slim painted railing with a continuous bronze handrail.
 for(const y of [.119,.343,.567,.791,1.052])
  box(st,y===1.052?gold:white,0,floor+y,edge+.038,pitch,y===1.052?.085:.044,.076)
 for(let k=-2;k<=2;k++)box(st,zinc,k*pitch/6,floor+.493,edge+.023,.07,1.052,.09)
}

function planter(st:T.Group,x:number,r:()=>number,trim:number){
 const g=group(st,x,floor+.823,edge+.214)
 box(g,trim,0,0,0,2.34,.323,.381)
 box(g,0x70887b,0,.136,0,2.417,.064,.416)
 const points:number[]=[],colors:number[]=[],idx:number[]=[]
 const tint=new T.Color()
 const bloom=r()<.29?0xfff6ee:r()<.73?0xd83247:0xff7374
 for(let i=0;i<15;i++){
  const a=(i-7)*.15+.076*r(),h=.181+.134*r()
  for(let j=0;j<4;j++){
   const leaf=j<2,w=leaf?.14+.12*r():.074+.043*r()
   const b=h+(leaf?-.11:.036)+.157*r(),y=b-(j===0?.204:0)
   const z=.22+.109*r(),u=a+(j%2?.057:-.044)
   tint.setHex(leaf?r()<.6?0x396043:0x669149:r()<.86?bloom:0xffd1c3)
   const base=points.length/3
   points.push(u,y,z+.74*w);colors.push(tint.r*1.35,tint.g*1.35,tint.b*1.35)
   for(let k=0;k<5;k++){
    const t=(k+.28*i)*2*PI/5,shade=.73+.45*sin(t)
    points.push(u+w*cos(t),y+w*sin(t)*(j===0?1.41:.81),z)
    colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
    idx.push(base,base+1+k,base+1+(k+1)%5)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.userData.preserveTint=true
 geo.setIndex(idx);geo.computeVertexNormals()
 mesh(g,geo,white)
}

export function kurhaus(g:T.Group,side:number,trim:number,gold:number){
 const {w,n,pitch,long}=plan(side),r=rand(23408+side)
 box(g,shade,0,6.22,-26,2*w,12.44,8)
 box(g,trim,0,8.73,-19.92,2*w+.125,.62,4.63)
 box(g,white,0,8.99,-19.91,2*w+.153,.1,4.692)
 box(g,gold,0,8.561,edge+.084,2*w+.17,.062,.054)
 for(let i=0;i<n;i++){
  const st=group(g,-w+(i+.5)*pitch,0,0)
  box(st,ink,0,4.19,-21.926,pitch-.23,8.31,.21)
  box(st,zinc,0,4.34,-21.69,pitch-.156,.39,.512)
  pane(st,0x344753,0,6.342,-21.748,pitch-.326,3.56,.19)
  pane(st,0x273b45,0,2.138,-21.749,pitch-.326,3.846,.19)
  for(let k=-1;k<=1;k++)box(st,zinc,k*pitch/4,4.19,-21.59,.09,8.18,.24)
  for(const j of [-1,1]){
   box(st,white,j*(pitch/2-.105),4.12,-21.438,.19,8.68,.956)
   box(st,white,j*(pitch/2-.105),4.18,-18.14,.187,8.5,.383)
  }
  suite(st,pitch,i+side,trim,gold)
  if((i+side)%3)planter(st,0,r,trim)
  else for(const j of [-1,1])planter(st,j*2.283,r,trim)
 }
 // The deep cornice supports a narrow gutter at the gallery edge.
 box(g,ink,0,12.634,-23.655,2*w+.155,.144,13.11)
 box(g,trim,0,12.793,-23.653,2*w+.264,.182,13.324)
 box(g,white,0,12.907,-23.666,2*w+.39,.086,13.407)
 box(g,gold,0,12.679,-16.965,2*w+.34,.075,.122)
 for(const j of [-1,1]){
  const end=group(g,w*j,0,-26);end.rotation.y=j*PI/2
  box(end,white,0,10.62,.038,8,3.65,.26)
  pane(end,0x344654,0,10.772,.216,7.15,2.814,.13)
  for(let k=-2;k<=2;k++)box(end,trim,k*1.779,10.771,.31,.136,2.845,.22)
  for(const y of [.275,.563,.852,1.052])
   box(g,y===1.052?gold:white,j*(w-.095),floor+y,-19.85,.076,.061,4.33)
  box(g,zinc,j*(w-.095),9.556,-19.88,.136,1.047,.106)
 }
 if(!long)timing(g,side,trim,gold)
}

// Small groups converse between suite dividers. Each cluster fits
// between the end posts, with room behind it to walk to the doors.
export function members(){
 const people:Patron[]=[],r=rand(41672)
 for(let side=0;side<4;side++){
  const {w,n,pitch,long}=plan(side),turn=PI*side/2
  for(let i=0;i<n;i++){
   if(r()<.22)continue
   const u=-w+(i+.5)*pitch,count=1+Math.floor(4*r()),centre=(r()-.5)*3.32
   for(let j=0;j<count;j++){
    const x=u+centre+(j-(count-1)/2)*.869,z=-(long?45:60)+edge-.53-.53*r()
    people.push({x:cos(turn)*x+sin(turn)*z,z:cos(turn)*z-sin(turn)*x,y:floor,
     yaw:turn-.38*Math.atan2(x,-z)+.26*(r()-.5),size:.849+.149*r(),width:.842+.188*r(),
     kind:Math.floor(8*r()),shirt:Math.floor(3*r()),phase:2*PI*r(),lean:.033+.051*r(),
     row:0,shade:(long?.57:.813)*(.78+.29*r())})
   }
  }
 }
 return people
}

// Hipped standing seam roof. The two end triangles meet a ridge
// shorter than the eaves. Turn the sheets at the four hip rafters.
function hip(g:T.Group,x:number,y:number,z:number,w:number,d:number,h:number,ridge:number,abut=0){
 const pts:number[]=[]
 const apex=(s:number)=>V(x+s*(s===abut?w:ridge),y+h,z)
 const triangle=(a:T.Vector3,b:T.Vector3,c:T.Vector3)=>pts.push(...a.toArray(),...b.toArray(),...c.toArray())
 for(const s of [-1,1]){
  const a=V(x-s*w,y,z+s*d),b=V(x+s*w,y,z+s*d)
  triangle(a,b,apex(s))
  if(ridge>0)triangle(a,apex(s),apex(-s))
  triangle(b,V(b.x,y,z-s*d),apex(s))
  for(const j of [-1,1])rod(g,zinc,V(x+s*w,y,z+j*d),apex(s),.072,.062,6)
  const count=Math.ceil(w/.39)
  for(let k=1-count;k<count;k++){
   const u=w*k/count,f=u*abut>0||abs(u)<ridge?1:(w-abs(u))/(w-ridge)
   rod(g,0x536574,V(x+u,y,z+s*d),V(x+u,y+h*f,z+s*d*(1-f)),.03,.027,5)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.computeVertexNormals()
 mesh(g,geo,slate)
 box(g,ink,x,y-.076,z,2*w,.152,2*d)
 box(g,white,x,y-.203,z,2*w-.18,.112,2*d-.21)
 if(ridge)rod(g,zinc,apex(-1),apex(1),.116,.116,8)
}

function dial(st:T.Group,trim:number,gold:number){
 const g=group(st,0,16.126,-18.512)
 rod(g,trim,V(0,0,-.14),V(0,0,.24),2.254,2.165,48)
 rod(g,white,V(0,0,.22),V(0,0,.316),1.999,1.94,48)
 hoop(g,gold,0,0,.32,2.07,.074)
 for(let i=0;i<60;i++){
  const a=i*PI/30,major=!(i%5),r=major?1.605:1.837
  box(g,ink,sin(a)*r,cos(a)*r,.335,major?.117:.041,major?.442:.111,.042).rotation.z=-a
 }
 // A fixed time of day for the summer arena.
 for(const [angle,length,width] of [[-.39,1.173,.194],[1.58,1.676,.134]]){
  const h=group(g,0,0,.398)
  h.rotation.z=-angle
  box(h,ink,0,(length-.274)/2,0,width,length+.274,.093)
  box(h,gold,0,length*.46,.051,.033,length*.85,.017)
 }
 rod(g,gold,V(0,0,.418),V(0,0,.567),.187,.13,12)
}

// Timing room above the scoreboard and the officials' gallery on
// the opposite side. The lower slate roofs carry paired dormers.
function timing(g:T.Group,side:number,trim:number,gold:number){
 for(const s of [-1,1]){
  const center=24*s
  // Stop the wing at the tower wall. Carry the ridge into the
  // masonry instead of running a second hip across the windows.
  hip(g,s*26.4325,13.214,-23.74,19.0325,6.92,3.07,13.798,-s)
  for(let k=-1;k<=1;k++){
   const x=center+10.08*k
   box(g,white,x,14.47,-20.952,4.275,2.45,5.046)
   box(g,trim,x,14.54,-18.355,3.911,1.996,.234)
   pane(g,0x365468,x,14.51,-18.217,3.51,1.633,.141)
   box(g,white,x,14.91,-18.044,3.56,.077,.097)
   for(const j of [-1,1])box(g,white,x+.598*j,14.54,-18.046,.095,1.82,.109)
   hip(g,x,15.899,-21.067,2.412,3.098,1.46,.128)
  }
 }
 // The centre block has a white stone face with recessed emerald
 // panels. The clock is visible above the black timing screen.
 box(g,white,0,15.892,-24.32,15.1,5.91,11.412)
 for(const s of [-1,1]){
  const x=4.826*s
  box(g,trim,x,15.91,-18.538,3.718,5.588,.241)
  pane(g,0x3a5768,x,15.94,-18.347,3.288,4.738,.174)
  for(const j of [-1,1]){
   box(g,white,x+.55*j,15.91,-18.168,.123,4.96,.143)
   box(g,white,x,15.92+1.085*j,-18.147,3.442,.113,.162)
  }
  box(g,ink,x,13.426,-18.166,3.567,.149,.612)
  box(g,white,7.094*s,15.93,-18.478,.615,5.99,.561)
  for(const y of [13.192,18.575])box(g,gold,7.094*s,y,-18.373,.839,.18,.743)
 }
 box(g,trim,0,13.112,-17.712,14.86,.286,2.15)
 box(g,white,0,13.286,-17.72,14.92,.123,2.21)
 if(side===0)dial(g,trim,gold)
 else{
  const y=15.942
  rod(g,trim,V(0,y,-18.726),V(0,y,-18.288),2.283,2.283,40)
  rod(g,ink,V(0,y,-18.356),V(0,y,-18.163),1.962,1.962,40)
  for(let k=-5;k<=5;k++){
   const h=.314*k
   box(g,zinc,0,y+h,-18.079,2*Math.sqrt(3.8-h*h),.104,.232).rotation.x=.44
  }
  hoop(g,gold,0,y,-18.098,2.064,.066)
 }
 for(const [y,width,col] of [[18.743,15.49,trim],[18.888,15.775,gold],[19.039,16.2,white]]){
  box(g,col,0,y,-24.166,width,.158,12.083)
 }
 hip(g,0,19.371,-24.265,8.468,6.732,4.788,3.28)
 for(const s of [-1,1]){
  const x=s*3.28
  rod(g,zinc,V(x,24,-24.265),V(x,25.68,-24.265),.115,.038,8)
  rod(g,gold,V(x,24.498,-24.265),V(x,24.81,-24.265),.222,.161,8)
 }
}
