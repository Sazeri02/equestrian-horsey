// The quay runs parallel to each bank. Recess the houses from the
// moorings and vary the roofline independently on the four sides.
import * as T from 'three'
import {V,mesh,group,box,rod,rand} from './mesh'
const {PI,sin,cos}=Math
const stone=0xe6d8c2,pearl=0xf6f2e8,zinc=0x455b60,iron=0x31393a,glass=0x374f5c
const walls=[0xe4b188,0xecd9c0,0xe3a286,0xe6c79f,0xdec6aa,0xefd8a8]
const greens=[0x34462c,0x576531,0x394e3a,0x727c3c]
// Window backs lie entirely inside the masonry. Exclude them from
// the baked shell and the reflection tree, keeping all four reveals.
const reveal=new T.BoxGeometry()
const indices=Array.from(reveal.index!.array)
reveal.setIndex(indices.filter(i=>reveal.attributes.normal.getZ(i)>-.5))
reveal.clearGroups()
function pane(g:T.Group,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
 const o=mesh(g,reveal,color,x,y,z)
 o.scale.set(w,h,d);o.userData.glazed=true
}
const crown=new T.IcosahedronGeometry(1)
const shrub=(g:T.Group,r:()=>number,x:number,y:number,z:number,w:number,h:number)=>{
 const o=mesh(g,crown,greens[Math.floor(r()*greens.length)],x,y,z)
 o.scale.set(w,h,w*.8);o.rotation.y=6*r()
}
function planter(g:T.Group,r:()=>number,x:number,y:number,z:number,size:number){
 box(g,0xb48263,x,y+.24,z,size,.48,.56)
 box(g,0xd19b79,x,y+.45,z,size+.09,.11,.62)
 const count=Math.ceil(size/.68)
 for(let j=0;j<count;j++)shrub(g,r,x+size*((j+.5)/count-.5),y+.56,z,.44,.26+.45*r())
}

// A balcony slab with two circular returns. The same path swept
// between two radii forms the coping around the open terrace.
function ledge(radius:number,inside:number,h:number){
 const section=(r:number)=>{
  const p=[new T.Vector2(-5-r,2.55)]
  for(const s of [-1,1])for(let j=0;j<=5;j++){
   const a=(s<0?5-j:j)*PI/10
   p.push(new T.Vector2(s*(5+r*sin(a)),4.85+r*cos(a)))
  }
  p.push(new T.Vector2(5+r,2.55))
  return p
 }
 const outline=new T.Shape(inside?[...section(radius),...section(inside).reverse()]:section(radius))
 const g=new T.ExtrudeGeometry(outline,{depth:h,bevelEnabled:false})
 g.rotateX(PI/2)
 return g
}
const slab=ledge(2.85,0,.25),rail=ledge(2.8,2.68,.087),band=ledge(2.77,2.62,.43)
function awning(g:T.Group,x:number,y:number,z:number,w:number,color:number){
 const a=group(g,x,y,z)
 a.rotation.x=.31
 box(a,color,0,0,.985,w,.086,1.97)
 for(let i=-3;i<4;i+=2)box(a,pearl,i*w/8,.046,.985,.127*w,.016,1.97)
 box(a,color,0,-.085,1.94,w,.19,.056)
}

function balconies(g:T.Group,r:()=>number,levels:number,tint:number,curved:boolean){
 const h=levels*3.21,color=curved?0x357984:0xb55739
 box(g,tint,0,h/2,0,13.7,h,10.4)
 for(let j=0;j<levels;j++){
  const y=j*3.21
  pane(g,glass,0,y+1.565,5.22,12.77,2.7,.2)
  for(const s of [-1,1]){
   const side=group(g,6.83*s,y,0)
   side.rotation.y=s*PI/2
   pane(side,glass,-1,1.66,.012,4.54,1.89,.1)
   box(side,pearl,-1,.67,.1,4.82,.105,.32)
   box(side,stone,-1,1.61,.1,.13,2.07,.16)
   box(side,zinc,3,1.61,.04,1.18,2.07,.14)
   if(j%2===0)box(side,stone,0,0,0,10.8,.2,.54)
  }
  if(curved){
   mesh(g,slab,pearl,0,y,0)
   mesh(g,rail,pearl,0,y+1.17,0)
   mesh(g,band,stone,0,y+.49,0)
   for(const x of [-4.96,-2.48,0,2.48,4.96])box(g,zinc,x,y+.77,7.55,.07,.81,.09)
   for(const s of [-1,1]){
    rod(g,pearl,V(6.73*s,y,5.51),V(6.73*s,y+3.03,5.51),.21,.21,8)
    box(g,zinc,7.36*s,y+.76,6.18,.08,.78,.08)
   }
  }else{
   box(g,stone,0,y-.16,5.9,15.48,.32,3.47)
   box(g,pearl,0,y-.118,7.65,15.58,.17,.09)
   box(g,iron,0,y+1.073,7.48,15.23,.083,.084)
   for(const s of [-1,1]){
    box(g,stone,7.08*s,y+1.5,5.43,.76,3.02,2.3)
    box(g,iron,7.56*s,y+1.073,6.54,.09,.083,1.96)
   }
   for(let k=-6;k<=6;k++)box(g,iron,k*1.26,y+.54,7.48,.046,1.09,.065)
  }
  for(const x of [-2.245,2.245])box(g,pearl,x,y+1.5,5.39,.24,3.06,.48)
  for(const x of [-4.42,0,4.42]){
   if(r()<.27)awning(g,x,y+2.83,5.33,4.12,color)
   if(r()<.42)planter(g,r,x,y,6.86,1.8+1.2*r())
  }
 }
 if(curved)mesh(g,slab,pearl,0,h,0)
 box(g,pearl,0,h-.07,0,15.64,.41,curved?11.41:15.43)
 // Recessed penthouse, louvred pergola and a planted roof terrace.
 box(g,tint,-1.66,h+1.53,-.4,10.53,2.96,8.28)
 pane(g,glass,-1.66,h+1.48,3.74,9.97,2.35,.133)
 box(g,pearl,-1.42,h+3.06,-.22,11.89,.33,9.36)
 for(const x of [-6,-1,4.23,6.53])box(g,stone,x,h+1.56,5.13,.19,2.91,.19)
 box(g,stone,.25,h+3.08,5.13,13.06,.26,.25)
 for(let k=0;k<14;k++)box(g,pearl,k-6.16,h+3.28,3.83,.27,.19,3.76)
 for(const x of [-5,0,5])planter(g,r,x,h+.135,curved?4.55:6.65,3.2)
 for(const x of [4.48,6.22])shrub(g,r,x,h+1.94,1.38,.92,2.12)
}

// Older villas break up the rim of horizontal slabs. The ridge ends
// five metres short of the gables, with a roll along each hip.
function villa(g:T.Group,r:()=>number,levels:number,tint:number){
 const h=3.48*levels
 const shutter=r()<.5?0x41645c:0x52636e
 box(g,tint,0,h/2,0,14.62,h,11)
 for(const s of [-1,1])box(g,stone,s*7.012,h/2,5.49,.58,h,.36)
 for(let i=0;i<levels;i++){
  const y=i*3.48
  const balcony=i===levels-1||i===levels-3
  box(g,stone,0,y+.086,0,14.92,.22,11.32)
  for(let k=-2;k<=2;k++){
   const x=2.77*k
   box(g,stone,x,y+1.48,5.55,1.73,2.72,.14)
   pane(g,glass,x,y+1.45,5.65,1.42,2.53,.14)
   box(g,pearl,x,y+1.51,5.78,.062,2.61,.08)
   box(g,pearl,x,y+2.29,5.78,1.45,.061,.08)
   box(g,pearl,x,y+2.86,5.66,1.96,.16,.56)
   for(const s of [-1,1]){
    const u=x+s*1.024
    box(g,shutter,u,y+1.54,5.63,.48,2.42,.12)
    if(!balcony)box(g,iron,x+s*.8,y+.61,5.99,.052,.85,.088)
   }
   if(!balcony){
    box(g,stone,x,y+.224,5.84,1.94,.19,.65)
    for(const v of [.48,1.035])box(g,iron,x,y+v,6.01,1.68,.071,.08)
    if(r()<.37)planter(g,r,x,y+.312,5.83,1.24)
   }
  }
  for(const side of [-1,1]){
   const f=group(g,7.31*side,y,0)
   f.rotation.y=side*PI/2
   for(const x of [-3,0,3]){
    pane(f,glass,x,1.66,.04,1.36,2.18,.13)
    box(f,pearl,x,1.64,.17,.09,2.17,.09)
    box(f,stone,x,.54,.12,1.74,.14,.43)
    box(f,stone,x,2.82,.12,1.74,.14,.43)
   }
  }
  if(balcony){
   box(g,pearl,0,y+.124,6.2,14.18,.28,1.91)
   for(const v of [.46,1.29])box(g,iron,0,y+v,6.98,13.97,.096,.098)
   for(let k=-15;k<=15;k++)box(g,iron,k*.464,y+.78,6.98,.057,1.05,.054)
   for(const s of [-1,1]){
    box(g,iron,6.96*s,y+1.29,6.19,.084,.096,1.66)
    planter(g,r,s*5.27,y+.261,6.52,2.42)
   }
  }
 }
 box(g,stone,0,h,0,15.1,.64,11.69)
 box(g,pearl,0,h+.22,0,15.57,.26,12.17)
 const clay=r()<.5?0xb45338:0xc76f4d
 const roof=new T.BufferGeometry()
 roof.setAttribute('position',new T.Float32BufferAttribute([
  -7.83,.3,6.11,7.83,.3,6.11,7.83,.3,-6.11,-7.83,.3,-6.11,-2.79,2.67,0,2.79,2.67,0
 ],3))
 roof.setIndex([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4])
 const faces=roof.toNonIndexed()
 faces.computeVertexNormals()
 mesh(g,faces,clay,0,h,0)
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   rod(g,0xd18158,V(7.83*s,h+.3,k*6.11),V(2.79*s,h+2.67,0),.128,.1,6)
   box(g,stone,s*4.29+.22*k,h+2.14,1.4*s,.35,2.37,.62)
  }
  box(g,clay,s*4.29,h+3.36,1.4*s,1.04,.19,.86)
 }
 box(g,0xd18158,0,h+2.68,0,5.74,.19,.23)
}

// Negative values indicate a pitched roof. Stagger the tall blocks
// so both the masts and portions of the limestone ridge remain visible.
const skyline=[
 [7,-8,10,-6,13],
 [-6,11,8,-7,13,-8,7],
 [12,-7,6,-6,10],
 [7,-9,12,6,-8,11,-6]
]
export function riviera(st:T.Group,w:number,side:number){
 const row=skyline[side],pitch=2*w/row.length
 for(const [i,value] of row.entries()){
  const r=rand(10583+1187*side+239*i)
  const g=group(st,-w+pitch*(i+.5),0,-46.25-r()*8)
  const tint=walls[Math.floor(r()*walls.length)]
  const curved=value>=10
  g.name=value<0?'Villa':curved?'Curved terrace':'Veranda'
  g.userData.floors=Math.abs(value)
  if(value<0)villa(g,r,-value,tint)
  else balconies(g,r,value,tint,curved)
 }
}
