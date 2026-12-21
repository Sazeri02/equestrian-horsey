import * as T from 'three'
import {V,mesh,rod} from './mesh'

const {sin,cos,PI}=Math
const lip=1.88,depth=22.17,brass=0xd7aa5f,bronze=0x81522e
const corners=6

// One side and its clockwise return. The two ends of a quarter circle
// have the same height and tangent as the neighbouring straight runs.
// The corners sweep over the 21 m masts and their inclined lamp faces.
export function pearlPoint(w:number,t:number,d:number,offset=0){
 const x=6*t-w,corner=x>w
 const bend=corner?(x-w)*PI/(12*corners):0
 const end=corner?1:(1-cos(PI*x/w))*.5
 const u=(d-lip)/(depth-lip)
 const y=15.48+10.24*end*(1-.54*u*u)+1.1*sin(PI*u)-.65*u+offset
 return V(corner?w+d*sin(bend):x,y,-d*cos(bend))
}

function scallop(g:T.Group,w:number,t:number){
 const p:number[]=[],rgb:number[]=[],idx:number[]=[]
 const cols=6,rows=6,pearl=new T.Color(0xfff6e6),honey=new T.Color(0xffbc69)
 for(const top of [false,true]){
  const start=p.length/3
  for(let i=0;i<=cols;i++){
   const u=i/cols,arch=sin(PI*u)
   for(let j=0;j<=rows;j++){
    const v=j/rows,d=lip+(depth-lip)*v
    const rise=.61*arch*arch*sin(PI*v)**.52*(t>=w/3?v:1)
    const point=pearlPoint(w,t+u,d,rise+(top?.12:0))
    p.push(point.x,point.y,point.z)
    // The two lengths of concealed strip face back into the cove.
    // Broad diffuse response, falling away from the brass ribs.
    const wash=top?0:Math.exp(-5*v)+.55*Math.exp(-7*(1-v))
    const tint=pearl.clone().lerp(honey,.58*wash)
    tint.multiplyScalar(top?.88:(.79+.34*arch)*(1.18+1.56*wash))
    rgb.push(tint.r,tint.g,tint.b)
    if(i&&j){
     const k=start+i*(rows+1)+j,h=k-rows-1
     if(top)idx.push(h-1,k-1,k,k,h,h-1)
     else idx.push(h-1,h,k,k,k-1,h-1)
    }
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setIndex(idx)
 geo.computeVertexNormals()
 geo.userData.preserveTint=true
 mesh(g,geo,0xffffff).name='Pearl sail'
}

// Sweep the trim and its warm diffuser along the same samples as
// the fabric. A rounded return closes the ring at each corner.
function edging(g:T.Group,w:number,t:number,color:number,profile:number[][]){
 const p:number[]=[],idx:number[]=[],n=profile.length
 for(let i=0;i<=6;i++)for(let j=0;j<n;j++){
  const [radius,height]=profile[j],v=pearlPoint(w,t+i/6,radius,height)
  p.push(v.x,v.y,v.z)
  if(i&&j){
   const k=i*n+j
   idx.push(k-n-1,k,k-1,k,k-n-1,k-n)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setIndex(idx)
 geo.computeVertexNormals()
 mesh(g,geo,color)
}

// Every tubular member ends inside another member or the eave.
// Reuse the same open section rather than burying thousands of caps.
const chord=new T.CylinderGeometry(1,1,1,6,1,true)
const web=new T.CylinderGeometry(1,1,1,5,1,true)
const up=V(0,1)
function tube(g:T.Group,col:number,a:T.Vector3,b:T.Vector3,r:number){
 const v=b.clone().sub(a)
 const o=mesh(g,r>.08?chord:web,col)
 o.scale.set(r,v.length(),r)
 o.position.lerpVectors(a,b,.5)
 o.quaternion.setFromUnitVectors(up,v.normalize())
}

export function pearlCanopy(g:T.Group,light:T.Group,w:number){
 const count=w/3+corners
 for(let t=0;t<count;t++){
  scallop(g,w,t)
  edging(g,w,t,0xefe0c9,[[2.14,.12],[1.82,.23],[1.55,.09],[1.51,-.15],[1.6,-.28]])
  edging(light,w,t,0xffedc8,[[1.6,-.26],[1.6,-.43],[1.75,-.48]])
  edging(g,w,t,brass,[[1.53,-.4],[1.51,-.55],[1.75,-.73],[1.93,-.62],[2.09,0]])
  edging(g,w,t,bronze,[[22.06,-.08],[22.18,-.27],[22.31,.14],[22.02,.12]])
  edging(light,w,t,0xffd18a,[[22.03,0],[22.04,-.19]])
  const at=(d:number,h:number)=>pearlPoint(w,t,d,h)
  const joint=at(17.68,-2.55)
  const ground=joint.clone().setY(0)
  rod(g,bronze,ground,joint,.41,.22,8)
  const prop=joint.clone().setY(8.63)
  for(const j of [-1,1]){
   const d=j<0?13.7:21.14
   rod(g,brass,prop,at(d,-.11),.176,.1,7)
  }
  let prev=at(lip,-.54)
  for(let k=0;k<6;k++){
   const a=lip+(depth-lip)*k/6,b=lip+(depth-lip)*(k+1)/6
   const pt=at(b,-.52-1.96*sin(PI*(k+1)/7)**2*(k+1)/6)
   const high=at(a,-.11),next=at(b,-.11)
   tube(g,brass,high,next,.136)
   tube(g,brass,prev,pt,.108)
   tube(g,bronze,prev,high,.057)
   tube(g,brass,k%2?prev:high,k%2?next:pt,.049)
   if(k===4)tube(g,brass,joint,pt,.15)
   if(k===5)tube(g,brass,pt,next,.108)
   prev=pt
  }
 }
}
