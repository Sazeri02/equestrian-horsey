import * as T from 'three'
import {mesh,V,rand} from './mesh'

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
 const count=low?14:32,tau=Math.PI*2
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
 // Fluted leaf blades, with a brighter midrib and shading below.
 const back:number[]=[]
 const nLeaves=low?23:42
 for(let i=0;i<nLeaves;i++){
  const a=i*2.39996+r()*.42,rad=.11+.108*r(),y=.362+.105*r()-.012*(rad/.21)
  const dx=Math.cos(a),dz=Math.sin(a),w=.036+.028*r(),drop=.026+r()*.062
  const leaf=i%3?0x366128:0x79933c,light=.65+.53*r()
  const n=point(V(dx*rad*.37,.254,dz*rad*.37),0x23451e,.56)
  for(const side of [-1,1])point(V(dx*(rad-.024)+side*dz*w,y,-side*dx*w+dz*(rad-.024)),leaf,light)
  point(V(dx*(rad+.048),Math.max(.306,y-drop),dz*(rad+.048)),leaf,light*.72)
  point(V(dx*rad,y+.018,dz*rad),leaf,light*1.29)
  for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]]){
   idx.push(n+a,n+b,n+4)
   back.push(n+4,n+b,n+a)
  }
 }
 const palette=[0xffd560,0xd43452,0xfff8e1,0xf25e32]
 for(let j=0;j<(low?8:12);j++){
  const a=j*2.39996+.25*r(),rx=.042+.147*Math.sqrt(j/12),y=.538-.12*rx+.078*(r()-.5)-.038*j/10
  const top=V(rx*Math.cos(a),y,rx*Math.sin(a))
  const n=point(V(top.x*.38,.279,top.z*.38),0x28472b,.7)
  point(top.clone().add(V(-.006,0,.003)),0x638138,1)
  point(top.clone().add(V(.006,0,-.003)),0x638138,.85)
  idx.push(n,n+1,n+2);back.push(n+2,n+1,n)
  const blooms=low?7:13,col=palette[k%4]
  for(let b=0;b<blooms;b++){
   const az=b*2.39996+a,tilt=.2+1.7*b/blooms
   const axis=V(Math.cos(az)*Math.sin(tilt),Math.cos(tilt),Math.sin(az)*Math.sin(tilt))
   const l=V(-Math.sin(az),0,Math.cos(az)),v=axis.clone().cross(l)
   const heart=top.clone().addScaledVector(axis,.033+.012*r())
   const base=point(heart,col,.38+.21*r())
   const light=(.83+.43*r())*(1-.37*b/blooms),points=low?5:10
   for(let i=0;i<points;i++){
    const t=tau*i/points,d=(low?.037:i%2?.029:.017)*(.82+.32*r())
    const edge=heart.clone().addScaledVector(l,d*Math.cos(t)).addScaledVector(v,d*Math.sin(t)).addScaledVector(axis,.006+.39*d)
    point(edge,col,light*(i%2?1.28:.85))
    idx.push(base,base+i+1,base+(i+1)%points+1)
   }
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
 mesh(p,g,0xffffff,x,0,z)
 // Preserve the base positions when the batch replaces its children.
 const bases:T.Vector3[]=p.userData.planters??=[]
 bases.push(V(x,0,z))
}
