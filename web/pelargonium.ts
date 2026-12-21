import * as T from 'three'
import {geraniumPaint} from './geranium'
import {cutoutSheet,mesh,V,rand} from './mesh'

// A turned terracotta rim, a hollow filled with dark soil and rounded
// umbels. Each small plant is folded into the existing fence batch.
export function pot(p:T.Group,x:number,z:number,k:number,low:boolean){
 const r=rand(13235+Math.round(x*1254)+k*283)
 const pos:number[]=[],rgb:number[]=[],idx:number[]=[]
 const pigment=new T.Color()
 function point(q:T.Vector3,colour:number,shade:number){
  pos.push(q.x,q.y,q.z)
  pigment.setHex(colour).multiplyScalar(shade).toArray(rgb,rgb.length)
  return pos.length/3-1
 }
 const count=low?14:30,tau=Math.PI*2
 const clay=[0xa35c43,0x9f5541,0xb96548,0xaf6042][k%4]
 const profile=low?[[.153,.002,.36],[.218,.237,1],[.239,.25,.75],[.239,.294,1.16],[.203,.295,1],[.201,.26,.35]]:
 [[.144,.002,.28],[.153,.012,.67],[.155,.025,.82],[.161,.028,.74],[.207,.194,1.06],
  [.21,.209,.86],[.212,.219,.54],[.229,.223,.6],[.236,.23,.98],[.238,.239,1.15],
  [.239,.278,1.04],[.238,.29,1.13],[.233,.298,1.18],[.211,.299,1.06],[.203,.292,.88],[.2,.276,.51],[.199,.257,.31]]
 for(let j=0;j<profile.length;j++){
  const [rad,y,light]=profile[j]
  for(let i=0;i<count;i++){
   const a=tau*i/count
   const n=point(V(rad*Math.cos(a),y,rad*Math.sin(a)),clay,light*(.932+.128*r()))
   if(j){
    const m=i===0?n+count-1:n-1
    idx.push(m-count,m,n,n,n-count,m-count)
   }
  }
 }
 const soil=point(V(0,.265,0),0x1c1b0d,.62)
 for(let i=0;i<count;i++){
  const a=tau*i/count
  const n=point(V(.202*Math.cos(a),.263+.01*r(),.202*Math.sin(a)),0x493327,.34+.39*r())
  idx.push(soil,n,i?n-1:soil+count)
 }
 const back:number[]=[],uv:number[]=Array(pos.length/3*2).fill(.75)
 // Shallow cups around a floret or leaf. Keep normals on the
 // illuminated face when winding the backs of the leaves.
 function cup(mid:T.Vector3,u:T.Vector3,v:T.Vector3,n:T.Vector3,cell:number,col:number,light:number){
  const leaf=cell!==0,first=point(mid,col,light*(leaf?.94:.79))
  const s=cell%2*.5+.25,t=(cell>>1)*.5+.25
  uv.push(s,t)
  const steps=low?4:8
  for(let j=0;j<steps;j++){
   const a=tau*j/steps+Math.PI/4
   const x=Math.round(Math.cos(a)),y=Math.round(Math.sin(a))
   const relief=leaf?-.013*x*x-.011*y*y+.007*x*y:.009+.004*x*y
   const p=mid.clone().addScaledVector(u,x).addScaledVector(v,y).addScaledVector(n,relief)
   point(p,col,light*(leaf?.91+.18*y+.081*x:1.12+.123*y))
   uv.push(s+.247*x,t+.247*y)
   const b=first+1+j,c=first+1+(j+1)%steps
   idx.push(first,b,c)
   if(leaf)back.push(c,b,first)
  }
 }
 function stem(a:T.Vector3,b:T.Vector3,l:T.Vector3){
  const i=point(a,0x254622,.56)
  point(b.clone().addScaledVector(l,-.0045),0x53802d,.91)
  point(b.clone().addScaledVector(l,.0045),0x638138,.78)
  for(let j=0;j<3;j++)uv.push(.75,.75)
  idx.push(i,i+1,i+2);back.push(i+2,i+1,i)
 }
 const leaves=low?22:38
 for(let i=0;i<leaves;i++){
  const a=i*2.39996+r()*.42
  const ratio=Math.sqrt((i+.5)/leaves)
  const rad=.039+.158*ratio,y=.452-.085*ratio+.082*(r()-.5)
  const u=V(Math.sin(a),0,-Math.cos(a)),mid=V(rad*Math.cos(a),y,rad*Math.sin(a))
  const tilt=.46+.72*ratio+.81*(r()-.5)
  const axis=V(Math.cos(a)*Math.sin(tilt),Math.cos(tilt),Math.sin(a)*Math.sin(tilt))
  u.applyAxisAngle(axis,.56*Math.sin(i*6.896))
  const v=axis.clone().cross(u),w=.062+.019*r()
  stem(V(mid.x*.52,.255,mid.z*.52),mid,u)
  cup(mid,u.multiplyScalar(w),v.multiplyScalar(w*.88),axis,1+i%2,0xffffff,.56+.51*r())
 }
 const palette=[0xffda79,0xe23c5b,0xfff9ec,0xff673c]
 const clusters=low?8:12
 for(let j=0;j<clusters;j++){
  const a=j*2.39996+.31*r(),rx=.041+.135*Math.sqrt(j/clusters),y=.525-.17*rx+.077*(r()-.5)
  const top=V(rx*Math.cos(a),y,rx*Math.sin(a))
  stem(top.clone().multiplyScalar(.41).setY(.272),top,V(-Math.sin(a),0,Math.cos(a)))
  const blooms=low?7:11,col=palette[k%4]
  for(let b=0;b<blooms;b++){
   const az=b*2.39996+a,tilt=.21+1.8*b/blooms
   const axis=V(Math.cos(az)*Math.sin(tilt),Math.cos(tilt),Math.sin(az)*Math.sin(tilt))
   const angle=r()*tau,w=(low?.039:.03)*(.86+.21*r())
   const u=V(-Math.sin(az),0,Math.cos(az)).applyAxisAngle(axis,angle)
   const v=axis.clone().cross(u)
   const heart=top.clone().addScaledVector(axis,.032+.009*r())
   stem(top,heart,u)
   cup(heart,u.multiplyScalar(w),v.multiplyScalar(w),axis,0,col,(.94+.44*r())*(1-.29*b/blooms))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 // Accumulate normals on one side only. Sharing both windings during
 // accumulation would cancel the lighting on blades and stems.
 g.setIndex(idx);g.computeVertexNormals()
 g.setIndex(idx.concat(back))
 g.userData.preserveTint=true
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const paint=geraniumPaint()
 cutoutSheet.set(p,paint)
 mesh(p,g,paint,x,0,z)
 // Preserve the base positions when the batch replaces its children.
 const bases:T.Vector3[]=p.userData.planters??=[]
 bases.push(V(x,0,z))
}
