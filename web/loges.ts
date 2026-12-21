// Geneva's hospitality ring. The lower level opens onto the arena
// below the banners. The two enclosed storeys step back behind it.
import * as T from 'three'
import {box,group,rand,bake,rod,V} from './mesh'
import {pane} from './glazing'
import type {Patron} from './terrace'

const {sin,cos,PI}=Math
const ink=0x182637,steel=0x586c77,aluminium=0xbac1be,walnut=0x69412e
const bronze=0xca9967,copper=0xaf7243,ash=0xe0b184,red=0xb42d39
const floor=8.38,front=-17.84,wall=-22
function plan(side:number){
 const long=!!(side%2),w=long?60:45,d=long?45:60
 const n=long?17:14,half=w-front,pitch=2*half/n
 return {w,d,n,half,pitch}
}

// One splayed return per corner. The downward cant increases
// towards the bottom of the array to cover the nearest seats.
function corner(g:T.Group,w:number){
 const mount=group(g,w+19.556,15.858,-19.556)
 mount.rotation.y=-PI/4
 box(mount,ink,0,0,-.292,5.88,7.698,.558)
 for(let j=-11;j<=11;j++){
  const x=.245*j
  box(mount,[walnut,copper,bronze][(j+12)%3],x,0,.158,.165,7.52,.415).rotation.y=.27
 }
 for(const y of [-3.637,0,3.637]){
  box(mount,ink,0,y,.477,5.261,.285,.178)
  box(mount,bronze,0,y-.057,.578,5.277,.071,.061)
 }
 box(mount,steel,0,3.279,1.388,1.888,.212,2.522)
 for(const j of [-1,1]){
  rod(mount,steel,V(.813*j,3.78,.257),V(.813*j,3.262,2.463),.062,.064,6)
  box(mount,ink,.722*j,3.147,2.039,.124,.481,1.065)
 }
 let y=3.034,z=2.028
 for(let k=0;k<9;k++){
  const tilt=.073+.0085*k*k
  const st=group(mount,0,y,z)
  st.rotation.x=tilt
  box(st,0x111923,0,-.232,0,1.582,.491,.932)
  box(st,0x303944,0,-.239,.463,1.482,.412,.043)
  for(const j of [-1,1])box(st,steel,.763*j,-.232,.104,.069,.108,.785)
  box(st,0x0b1016,0,-.226,.495,.345,.389,.063)
  box(st,aluminium,0,-.281,.539,.099,.035,.022)
  z-=.507*sin(tilt);y-=.507*cos(tilt)
 }
}

export function loges(g:T.Group,side:number){
 const {w,half,n,pitch}=plan(side)
 corner(g,w)
 const full=2*(w+22)
 box(g,ink,0,9.97,-22.234,full,19.94,.468)
 // Ribbed base and a recessed circulation slot above the stand.
 box(g,steel,0,3.59,-21.754,full,7.18,.43)
 box(g,walnut,0,7.949,-19.9,full,.688,4.215)
 box(g,ink,0,floor-.149,-19.868,full,.298,4.46)
 box(g,bronze,0,floor-.082,front+.233,2*half,.079,.074)
 box(g,ink,0,11.881,-19.978,full,.482,4.443)
 box(g,walnut,0,11.641,-19.904,full,.131,4.052)
 box(g,steel,0,11.967,front+.117,2*half,.246,.179)
 box(g,red,0,11.803,front+.123,2*half,.091,.201)
 for(const y of [15.817,19.726]){
  box(g,ink,0,y,-21.223,full,.548,1.586)
  box(g,bronze,0,y-.162,-20.422,full,.092,.113)
  box(g,steel,0,y+.201,-20.407,full,.098,.187)
 }
 for(let i=0;i<n;i++){
  const mid=(i+.5)*pitch-half
  const st=group(g,mid,0,0)
  // Broad sliders behind the guests. The rear wall hides the
  // service corridor and leaves more than three metres of depth.
  for(const j of [-1,1]){
   pane(st,0x3c5367,j*pitch*.24,9.956,-21.852,pitch*.476,3.098,.181)
   box(st,aluminium,j*pitch*.242,9.925,-21.674,.069,3.172,.122)
  }
  box(st,steel,0,9.938,-21.627,.116,3.163,.202)
  box(st,aluminium,0,10.936,-21.619,pitch,.072,.165)
  box(st,ink,-pitch/2,10.05,-19.913,.326,3.54,4.213)
  box(st,ash,-pitch/2,10.031,front+.018,.377,3.39,.13)
  box(st,walnut,0,8.591,front,pitch,.422,.162)
  box(st,aluminium,0,9.496,front,pitch,.094,.158)
  for(const y of [8.985,9.209])box(st,steel,0,y,front,pitch,.042,.068)
  for(let k=-2;k<=2;k++)box(st,steel,k*pitch/5,8.947,front,.064,1.096,.085)
  for(const y of [13.834,17.746]){
   const width=pitch-1.304
   pane(st,0x334658,0,y,wall+.117,width,3.223,.169)
   box(st,ink,0,y-1.4,-21.587,width,.492,.644)
   box(st,bronze,0,y-1.127,-21.603,width,.066,.717)
   for(let j=-1;j<=1;j++)box(st,aluminium,j*width*.25,y+.127,-21.686,.084,2.894,.138)
   box(st,steel,0,y+.828,-21.675,width,.089,.23)
   const left=-pitch/2
   box(st,walnut,left,y,-21.657,1.347,3.515,.709)
   // Offset the faces so the chamfers pick up ceiling light.
   for(let j=-2;j<=2;j++){
    const col=[ash,copper,bronze,ash,copper][j+2]
    box(st,col,left+.247*j,y,-21.051,.14,3.478,.612).rotation.y=.29
   }
   box(st,steel,left-.717,y,-21.437,.119,3.55,1.12)
   box(st,steel,left+.717,y,-21.437,.119,3.55,1.12)
  }
 }
}

// Fit one warm recessed strip to each soffit. Split the illumination
// at the suite partitions and keep it independent of the white arena
// lamps so the reflective glazing can see the two temperatures.
export function logeLights(scene:T.Scene){
 const root=group(scene)
 for(let side=0;side<4;side++){
  const {half,d,n,pitch}=plan(side),a=side*PI/2
  const g=group(root,-d*sin(a),0,-d*cos(a))
  g.rotation.y=a
  for(let i=0;i<n;i++){
   const x=(i+.5)*pitch-half
   box(g,0xffdca0,x,11.556,-18.53,pitch-1.28,.076,.162)
   for(const y of [15.531,19.443]){
    box(g,0xf6c787,x,y,-21.059,pitch-1.705,.073,.133)
   }
  }
 }
 bake(root,true)
 root.name='Suite lighting'
 root.userData.galleryLamps=true
 for(const m of root.children)if(m instanceof T.Mesh){
  m.material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  m.castShadow=m.receiveShadow=false
 }
}

// Leave the last metres vacant near each corner where the two
// perpendicular end partitions return behind the balustrade.
export function hosts(){
 const people:Patron[]=[],r=rand(53763)
 for(let side=0;side<4;side++){
  const {half,d,n,pitch}=plan(side),a=side*PI/2
  for(let i=0;i<n;i++){
   if(r()<.241)continue
   const centre=(i+.5)*pitch-half+2.873*(r()-.5)
   const size=2+Math.floor(3*r())
   for(let j=0;j<size;j++){
    const x=centre+(j-(size-1)*.5)*.87,z=-d+front-.597-.458*r()
    people.push({x:cos(a)*x+sin(a)*z,z:cos(a)*z-sin(a)*x,y:floor,
     yaw:a-.39*Math.atan2(x,-z)+.494*(r()-.5),width:.806+.214*r(),size:.857+.158*r(),
     phase:2*PI*r(),shirt:Math.floor(3*r()),kind:Math.floor(8*r()),lean:.051+.044*r(),
     row:0,shade:.76+.248*r()})
   }
  }
 }
 return people
}
