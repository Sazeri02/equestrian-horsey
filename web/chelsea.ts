// Chelsea courtyard. Each wall is laid out in local metres with the
// front of the brick at z = -22 and the yard toward positive z.
import * as T from 'three'
import {group,mesh,box,V,rod,rand,hoop} from './mesh'
import type {masonry} from './masonry'
import {pane} from './glazing'

const chalk=0xeee6d4,ashlar=0xc9bba4,putty=0xd2cabc,sand=0xb19c7f,shadow=0x716856
const scarlet=0xa84e36,rubbed=0x953e2e,slate=0x394352,lead=0x545f64,copper=0x466761,bronze=0x2d4e4b
const dark=0x222932,z=-22
const {sin,cos,PI}=Math

// Small reliefs are only a few pixels wide from the track.
const bulb=new T.SphereGeometry(1,9,6)
function oval(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const leaf=mesh(g,bulb,c,x,y,z)
 leaf.scale.set(w,h,d)
 return leaf
}

function cornice(g:T.Group,x:number,y:number,u:number,v:number,d:number,h:number,w:number,c:number){
 box(g,c,(x+u)/2,(y+v)/2,d,Math.hypot(u-x,v-y),h,w).rotation.z=Math.atan2(v-y,u-x)
}

// A profile of revolution keeps the cone, drip edges and beading
// continuous where the low evening sun catches their silhouettes.
function turned(g:T.Group,c:number,points:number[][],n=32){
 const lathe=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n)
 return mesh(g,lathe,c)
}

function lantern(g:T.Group,gold:number){
 const tower=group(g,0,0,-24)
 const n=12
 rod(tower,ashlar,V(0,15,0),V(0,20.06,0),4.79,4.79,n)
 turned(tower,chalk,[[4.73,19.67],[5.02,19.85],[5.02,20.04],[4.73,20.12]],n)
 rod(tower,shadow,V(0,20,0),V(0,23.47,0),4.43,4.43,n)
 for(let i=0;i<n;i++){
  const slot=group(tower);slot.rotation.y=(i+.5)*2*PI/n
  box(slot,ashlar,0,21.72,4.35,2.34,3.3,.2)
  box(slot,dark,0,21.66,4.456,1.46,2.38,.12)
  for(let j=-4;j<=4;j++)box(slot,lead,0,21.64+j*.235,4.52,1.39,.142,.18).rotation.x=.51
  for(const side of [-1,1]){
   box(slot,putty,.77*side,21.66,4.53,.113,2.53,.25)
   box(slot,chalk,.997*side,21.68,4.52,.25,3.18,.34)
  }
  box(slot,chalk,0,22.98,4.53,1.76,.18,.4)
  box(slot,ashlar,0,20.37,4.56,1.79,.19,.32)
 }
 turned(tower,putty,[[4.54,23.15],[4.83,23.24],[4.83,23.49],[5.02,23.58],[5.02,23.72],[4.76,23.73]],n)
 const profile=[[5.03,23.71],[4.97,23.92],[4.6,24.07],[4.45,24.57],[4.13,25.17],[3.65,25.76],[3.06,26.24],[2.39,26.63],[1.69,26.87],[1.23,26.95],[1.14,27.11],[0,27.11]]
 turned(tower,copper,profile,48)
 for(let i=0;i<16;i++){
  const a=i*PI/8
  const path=profile.slice(2,-1).map(([r,h])=>V((r+.065)*sin(a),h+.045,(r+.065)*cos(a)))
  mesh(tower,new T.TubeGeometry(new T.CatmullRomCurve3(path),14,.064,5),bronze)
 }
 // The open belfry has daylight between its legs. A hollow bell
 // hangs from the cupola with its clapper just below the lip.
 turned(tower,chalk,[[1.31,26.95],[1.36,27.18],[1.21,27.32],[0,27.32]],8)
 for(let i=0;i<8;i++){
  const x=1.03*sin(i*PI/4),d=1.03*cos(i*PI/4)
  rod(tower,ashlar,V(x,27.25,d),V(x,29.08,d),.117,.093,8)
 }
 turned(tower,0x806136,[[.52,27.78],[.54,27.86],[.4,28],[.26,28.62],[.16,28.71],[.11,29.13]],16)
 oval(tower,bronze,0,27.78,0,.108,.177,.108)
 turned(tower,bronze,[[0,28.91],[1.23,28.91],[1.34,29.05],[1.31,29.18],[.88,29.31],[.64,29.71],[.28,30.01],[.15,30.25],[0,30.25]],16)
 rod(tower,gold,V(0,30,0),V(0,31.93,0),.083,.04,8)
 oval(tower,gold,0,30.51,0,.25,.25,.25)
 box(tower,gold,0,31.39,0,2.33,.104,.1)
 rod(tower,gold,V(.91,31.39,0),V(1.53,31.39,0),.319,.009,4)
 for(const k of [-1,1])cornice(tower,-1.28,31.39+.35*k,-.69,31.39,0,.148,.12,gold)
}

function portico(g:T.Group,gold:number,navy:number){
 // Six tapered Tuscan columns under a three-part entablature.
 for(let x=-10;x<=10;x+=4){
  const c=group(g,x,0,-16.86)
  box(c,ashlar,0,2.68,0,1.67,5.36,1.67)
  turned(c,putty,[[.86,5.31],[.86,5.6],[.72,5.69],[.75,5.78],[.75,5.89],
   [.655,5.96],[.635,8.29],[.558,13.98],[.611,14.04],[.611,14.13],
   [.56,14.19],[.57,14.29],[.73,14.38],[.77,14.5]],20)
  box(c,chalk,0,14.58,0,1.66,.22,1.66)
  box(g,ashlar,x,10.01,z+.08,1.08,9.4,.59)
 }
 for(const [c,y,h,w,d] of [[ashlar,14.87,.41,22.56,6.1],[chalk,15.12,.138,22.86,6.4],
  [putty,15.48,.58,22.46,6],[shadow,15.83,.143,22.58,6.24],[chalk,16.03,.24,22.9,6.83],
  [sand,16.19,.087,23.1,6.97],[chalk,16.32,.18,23.35,7.29]]){
  box(g,c,0,y,-19.66,w,h,d)
 }
 // The stone tympanum closes the gap between the two pitches.
 const face=[-11.48,16.36,0,11.48,16.36,0,0,20.36,0]
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute([...face,...face.map((v,i)=>i%3===2?-8.4:v)],3))
 shape.setIndex([0,1,2,5,4,3,0,2,3,2,5,3,2,1,4,2,4,5,0,3,4,0,4,1])
 const flat=shape.toNonIndexed();flat.computeVertexNormals()
 mesh(g,flat,ashlar,0,0,-16.55)
 for(const side of [-1,1]){
  cornice(g,0,20.6,11.9*side,16.45,-20.29,.29,9.32,slate)
  cornice(g,0,20.38,11.78*side,16.27,-16.14,.433,.82,chalk)
  cornice(g,0,20.04,10.6*side,16.35,-16.31,.164,.394,sand)
  cornice(g,0,19.85,9.93*side,16.385,-16.4,.138,.38,putty)
  for(let i=side===1?1:0;i<22;i++){
   const x=i*.487
   box(g,chalk,x*side,20.052-.348*x,-16.108,.207,.191,.25).rotation.z=-side*.335
  }
 }
 for(let i=-22;i<=22;i++)box(g,putty,i*.5,15.825,-16.48,.229,.24,.427)
 // Gilt medallion and laurel relief on the pediment.
 const cy=17.81
 rod(g,navy,V(0,cy,-16.56),V(0,cy,-16.28),1.127,1.127,36)
 hoop(g,chalk,0,cy,-16.34,1.198,.127)
 hoop(g,gold,0,cy,-16.243,.979,.069)
 for(let i=-2;i<=2;i++){
  const x=.307*i
  const y=cy+.54-.12*(i%2)**2
  cornice(g,.76*x,cy-.41,x,y,-16.173,.134,.109,gold)
  oval(g,gold,x,y,-16.171,.112,.112,.08)
 }
 box(g,gold,0,cy-.464,-16.14,1.12,.176,.14)
 for(const side of [-1,1]){
  const v=(i:number)=>V(side*(1.08+i*.41),16.96+.011*i*i,-16.349)
  for(let i=0;i<10;i++){
   rod(g,sand,v(i),v(i+1),.08,.066,6)
   const p=v(i+.61)
   oval(g,chalk,p.x,p.y+.19,p.z,.468,.136,.102).rotation.z=side*(.71+.025*i)
   oval(g,putty,p.x+.13*side,p.y-.12,p.z,.398,.147,.125).rotation.z=side*(-.422+.065*i)
  }
 }
 lantern(g,gold)
}

function chimney(g:T.Group,x:number,top:number){
 const stack=group(g,x,top,-25.66)
 box(stack,rubbed,0,-1.68,0,2.27,3.36,1.25)
 for(let i=-1;i<=1;i++)box(stack,scarlet,i*.735,-1.8,.6,.54,3.09,.36)
 for(const [h,w,d,c] of [[-.56,2.41,1.59,scarlet],[-.31,2.59,1.72,rubbed],[-.12,2.68,1.84,ashlar]])
  box(stack,c,0,h,0,w,.188,d)
 for(const i of [-1,0,1]){
  const pot=group(stack,i*.744,-.053,0)
  turned(pot,0xaf6247,[[.262,0],[.262,.17],[.196,.27],[.193,.84],[.228,.89],[.228,.97],[.135,.97],[.135,.71]],8)
 }
}

export function chelsea(g:T.Group,w:number,long:boolean,side:number,wall:ReturnType<typeof masonry>,navy:number,gold:number){
 const r=rand(side*831+774)
 box(g,rubbed,0,8,-26.48,2*w,16,7.98)
 box(g,ashlar,0,3.58,z-.24,2*w,7.16,.61)
 for(const [y,h,c,d] of [[7.13,.36,ashlar,.68],[7.39,.15,chalk,.94],[11.46,.2,ashlar,.52],
  [15.24,.162,sand,.53],[15.52,.44,putty,.77],[15.84,.23,chalk,1.24]]){
  box(g,c,0,y,z-.07,2*w+.24,h,d)
 }
 // The upper roof and the sloping lower band meet at a lead roll.
 for(const k of [-1,1]){
  box(g,slate,0,16.97,-26+k*3.36,2*w+.345,.2,2.81).rotation.x=k*.83
  box(g,slate,0,18.32,-26+k*1.21,2*w+.335,.195,2.65).rotation.x=k*.281
  box(g,lead,0,17.974,-26+k*2.431,2*w+.56,.174,.25)
 }
 box(g,lead,0,18.72,-26,w*2+.26,.16,.37)
 for(let i=-w+6;i<=w-6;i+=12){
  if(!long&&Math.abs(i)<11)continue
  chimney(g,i,19.96+.31*r())
 }
 for(let i=0;i<16;i++)box(g,0x9e9380,0,.52+i*.406,z+.064,2*w,.034,.034)
 for(let edge=-w;edge<w;edge+=3){
  const x=edge+1.5
  // Rusticated lower storey is visible across the corner gaps.
  pane(g,0x242e32,x,4.39,z+.108,1.56,2.43,.207)
  for(const k of [-1,0,1])box(g,putty,x+k*.796,4.39,z+.25,.082,2.48,.118)
  box(g,putty,x,4.62,z+.25,1.67,.076,.116)
  box(g,chalk,x,3.19,z+.214,1.95,.174,.51)
  box(g,putty,x,5.68,z+.166,1.86,.206,.36)
  box(g,sand,x,5.74,z+.214,.28,.54,.37)
  const brick=new T.Color(scarlet).multiplyScalar(.91+.16*r()).getHex()
  // Keep the full depth of the jamb in the turns. Only the outer
  // leaf carries the running bond and its mortar normal map.
  for(const k of [-1,1]){
   wall.panel(g,brick,x+k*1.16-.34,7.15,z,.68,8.23)
   box(g,rubbed,x+k*1.16,11.28,z-.278,.684,8.26,.548)
  }
  for(const [base,top,y,h] of [[7.15,11.46,9.35,2.78],[11.46,15.38,13.44,2.43]]){
   const above=y+h/2,below=y-h/2
   wall.panel(g,brick,x-.82,base,z,1.64,below-base)
   wall.panel(g,brick,x-.82,above,z,1.64,top-above)
   box(g,dark,x,y,z-.362,1.708,h+.11,.18)
   pane(g,0x354151,x,y,z-.22,1.57,h-.04,.13)
   // Three lights per sash and a heavier meeting rail.
   for(const k of [-1,1]){
    box(g,putty,x+k*.791,y,z-.086,.085,h,.142)
    box(g,putty,x+k*.256,y,z-.088,.043,h,.102)
   }
   for(let i=-2;i<=2;i++)box(g,i===0?chalk:putty,x,y+i*h/4,z-.068,1.56,i%2?.045:.087,.123)
   box(g,ashlar,x,below-.081,z+.015,1.988,.181,.481)
   box(g,shadow,x,above+.047,z+.035,1.76,.094,.148)
   box(g,0xb96147,x,above+.186,z+.049,1.956,.234,.196)
   box(g,ashlar,x,above+.165,z+.063,.25,.384,.26)
  }
  if((edge+w)%12===0){
   box(g,lead,edge+.226,11.37,z+.165,.13,8.18,.169)
   box(g,lead,edge+.226,15.12,z+.179,.323,.346,.292)
  }
  if((edge+w)%6===0&&(long||Math.abs(x)>11.9)){
   const d=group(g,x,0,-21.68)
   box(d,lead,0,16.883,-.79,1.61,1.86,1.69)
   pane(d,0x2e3641,0,16.78,.047,1.23,1.33,.09)
   for(const a of [-1,0,1])box(d,chalk,a*.642,16.8,.148,.087,1.41,.119)
   box(d,putty,0,16.76,.148,1.33,.083,.11)
   box(d,ashlar,0,17.562,.029,1.68,.189,.47)
   box(d,slate,0,17.783,-.825,1.91,.244,2.3).rotation.x=.12
  }
 }
 for(const k of [-1,1]){
  for(let i=0;i<20;i++)box(g,ashlar,k*(w-.31),7.43+.397*i,z+.054,i%2?.62:.96,.376,.24)
 }
 if(!long)portico(g,gold,navy)
}
