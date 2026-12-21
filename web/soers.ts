import * as T from 'three'
import {daylightAxis} from './mast'
import {box,mesh,rod,V,clip} from './mesh'

const {sin,cos,PI,abs}=Math
const chalk=0xe3e6df,steel=0xb3bfc3,joint=0x53636a,iron=0x283739
export const eave=(x:number)=>13.4+.00172*x*x
const cable=(x:number)=>16.55+.0045*x*x
// Chamfer the final bays around each bank of lamps. All four tower
// axes are 57 m along the stand and five metres behind the front.
export const lip=(x:number)=>1+8.6*clip((abs(x)-52)/4)
const depth=22.8
const crown=(x:number,d:number)=>eave(x)+.34*sin(PI*(d-1)/(depth-1))

// Double skin with a shallow rise between the steel ribs and a
// joint above each transverse purlin. Darken the stitched selvage.
function canopy(g:T.Object3D,x:number,sun:T.Vector3,night:boolean){
 const pos:number[]=[],rgb:number[]=[],idx:number[]=[]
 const cols=10,rows=10,linen=new T.Color(0xf8f6eb)
 for(const top of [false,true]){
  for(let i=0;i<=cols;i++){
   const u=i/cols,a=x+4*u,f=lip(a)
   for(let j=0;j<=rows;j++){
    const v=j/rows,d=f+v*(depth-f)
    const arch=sin(PI*u)**.8
    const bulge=arch*(.39-.058*cos(6*PI*v))*sin(PI*v)**.38
    const y=crown(a,d)+bulge+(top?.093:0)
    const tone=(top?1:.96)*(.68+.32*arch**.52)*(.91+.09*sin(PI*v))
    pos.push(a,y,-d)
    rgb.push(tone*linen.r,tone*linen.g,tone*linen.b)
    if(i&&j){
     const k=pos.length/3-1,b=k-rows-1
     if(top)idx.push(b-1,k-1,k,b-1,k,b)
     else idx.push(b-1,k,k-1,b-1,b,k)
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.userData.preserveTint=true
 geo.setIndex(idx);geo.computeVertexNormals()
 // A white membrane transmits some of the light on its upper face.
 // Estimate the added diffuse fill relative to the ground-facing side
 // in linear light. Reinforced seams and overlaps pass less daylight.
 if(!night){
  const {normal,color,position}=geo.attributes,n=V()
  for(let i=0;i<(cols+1)*(rows+1);i++){
   const a=position.getX(i),d=-position.getZ(i),y=position.getY(i)
   const incidence=Math.max(0,-n.fromBufferAttribute(normal,i).dot(sun))
   let transmission=.39+1.55*incidence
   // Filter the two overhead stays over a vertex footprint. A ray
   // travels towards the track on only one of the opposing stands.
   for(const z of [2.89,3.85]){
    const t=(d-z)/sun.z,u=a+t*sun.x
    if(t<0||abs(u)>60)continue
    const gap=cable(u)-y-t*sun.y
    const width=1.6+.021*t
    transmission*=1-.24*Math.exp(-((gap/width)**2))
   }
   const u=(i/(rows+1)|0)/cols,v=(i%(rows+1))/rows
   const edge=clip(7*Math.min(u,1-u,v,1-v))
   const fill=transmission*(.33+.67*edge)
   color.setXYZ(i,color.getX(i)*(1+fill),color.getY(i)*(1+1.07*fill),color.getZ(i)*(1+1.47*fill))
  }
 }
 mesh(g,geo,0xffffff).name='Tensioned linen'
}

// A rectangular beam, with the narrow face vertical at the fascias.
function beam(g:T.Object3D,col:number,a:T.Vector3,b:T.Vector3,w:number,h:number){
 const p=box(g,col,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w,h,a.distanceTo(b)+.012)
 const forward=b.clone().sub(a).normalize()
 const side=abs(forward.y)>.9999?V(1):V(forward.z,0,-forward.x).normalize()
 p.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,V().crossVectors(forward,side),forward))
 return p
}
function truss(g:T.Object3D,x:number){
 const start=lip(x),n=start>1?6:10
 const upper=(t:number)=>{
  const d=start+t*(depth-start)
  return V(x,crown(x,d)-.119,-d)
 }
 const lower=(t:number)=>upper(t).add(V(0,-.29-.875*sin(PI*t)**.77))
 let a=upper(0),b=lower(0)
 for(let i=0;i<n;i++){
  const t=(i+1)/n,c=upper(t),d=lower(t)
  beam(g,chalk,a,c,.226,.235)
  beam(g,steel,b,d,.139,.132)
  beam(g,chalk,i%2?a:b,i%2?d:c,.09,.09)
  if(!(i%2))beam(g,steel,a,b,.087,.112)
  a=c;b=d
 }
 beam(g,steel,a,b,.11,.132)
 // Seat the rear of every truss on the gallery ring beam.
 const h=b.y-13.08
 if(h>.04){
  box(g,steel,x,13.08+h/2,-22.54,.29,h,.48)
  box(g,joint,x,b.y-.04,-22.54,.46,.19,.62)
 }
}

// Each main cable passes over a pair of inclined legs. The back stays
// meet a separate anchorage beyond the end of the terraced seating.
function pylon(g:T.Object3D,sign:number,trim:number){
 const x=60*sign,top=V(x,cable(x),-3.37),heel=V(x+sign*3,.4,-18.42)
 const root=V(x+sign*5,1.43,-12.45)
 const near=V(x+sign*16.5,1,-21.37)
 const axis=top.clone().sub(heel),a=axis.clone().normalize()
 const leg=(t:number)=>heel.clone().addScaledVector(axis,t)
 box(g,trim,x+sign*4,.9,-15.51,3.92,2.7,8.32)
 box(g,steel,x+sign*4,2.18,-15.51,4.05,.22,8.47)
 rod(g,chalk,heel,top,.74,.36,12)
 rod(g,chalk,root,leg(.87),.57,.256,10)
 for(const h of [.09,.38,.675,.88,.972]){
  const r=.8-.38*h
  rod(g,joint,leg(h),leg(h).addScaledVector(a,.116),r,r,12)
 }
 for(const d of [-.48,.48]){
  const start=top.clone().add(V(0,0,d)),end=near.clone().add(V(0,0,2*d))
  rod(g,joint,start,end,.095,.095,8)
  rod(g,steel,start,start.clone().lerp(end,.065),.159,.114,8)
  rod(g,chalk,end,end.clone().lerp(start,.152),.27,.151,8)
  rod(g,steel,start.clone().add(V(-sign*.16)),start.clone().add(V(sign*.16)),.455,.455,12)
 }
 box(g,iron,near.x,1.35,near.z,3.68,3,4.18)
 box(g,trim,top.x,top.y+.08,top.z,.68,.53,1.62)
 rod(g,steel,top,leg(1.08),.19,.052,8)
 const corner=V(x,crown(x,9.6)-.26,-9.6)
 beam(g,chalk,corner,leg(.54),.29,.42)
 rod(g,joint,corner,leg(.946),.067,.067,6)
}

function hangers(g:T.Object3D,x:number){
 for(const d of [2.89,3.85]){
  const high=V(x,cable(x),-d),low=V(x,crown(x,d),-d)
  if(x<60)rod(g,steel,high,V(x+4,cable(x+4),-d),.094,.094,8)
  if(abs(x)>52)continue
  rod(g,joint,high,low,.039,.039,6)
  rod(g,steel,low,low.clone().add(V(0,.59)),.101,.069,6)
  box(g,iron,x,cable(x)-.09,-d,.255,.51,.27)
  box(g,chalk,x,low.y,-d,.366,.31,.44)
 }
}

export function soers(g:T.Object3D,trim:number,gold:number,night=false){
 const sun=daylightAxis(1).normalize().applyAxisAngle(V(0,1),-g.rotation.y)
 for(const sign of [-1,1])pylon(g,sign,trim)
 for(let x=-60;x<=60;x+=4){
  truss(g,x)
  hangers(g,x)
  if(x===60)continue
  canopy(g,x,sun,night)
  const a=V(x,crown(x,lip(x)),-lip(x)),b=V(x+4,crown(x+4,lip(x+4)),-lip(x+4))
  beam(g,trim,a,b,.37,.65)
  beam(g,chalk,a.clone().add(V(0,.34)),b.clone().add(V(0,.34)),.39,.099)
  beam(g,gold,a.clone().add(V(0,-.24,.166)),b.clone().add(V(0,-.24,.166)),.085,.063)
  for(const d of [6.15,11.93,17.6,22.61]){
   if(d<Math.max(lip(x),lip(x+4)))continue
   beam(g,steel,V(x,crown(x,d)-.239,-d),V(x+4,crown(x+4,d)-.239,-d),.145,.16)
  }
  if(abs(x+2)>52)continue
  if(abs(x+2)%16===6){
   // X-bracing at quarter points stiffens the long span.
   for(const z of [0,1]){
    const d=z?6.15:17.6,f=z?17.6:6.15
    rod(g,joint,V(x,crown(x,d)-.37,-d),V(x+4,crown(x+4,f)-.37,-f),.04,.04,5)
   }
  }
 }
}
