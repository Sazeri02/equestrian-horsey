import * as T from 'three'
import {V,mesh,rod,material,curve} from './mesh'

// Keep the centreline through the existing rein and cheekpiece seats.
// More samples around the section preserve the narrow reflected horizon.
const alloy=new T.MeshStandardMaterial({color:0xe1e0da,roughness:.154,metalness:.94})
export function snaffle(root:T.Group,side:number,low:boolean,dress:boolean){
 const ring=V(1.377,1.507,.109*side)
 function wire(p:T.Vector3,r:number,t:number){
  const g=new T.TorusGeometry(r,t,low?8:16,low?24:64)
  mesh(root,g,alloy,p.x,p.y,p.z).name='Bit ring'
 }
 wire(ring,.042,.00365)
 if(dress)wire(V(1.391,1.476,.111*side),.021,.0031)
 // Rounded, drilled end of the mouthpiece. The axis of the bore is
 // tangent to the circular wire. Leave room for its curvature inside.
 const angle=.192
 const radial=V(Math.cos(angle),Math.sin(angle))
 const contact=ring.clone().addScaledVector(radial,.042)
 const section=[[4.85,-5],[5.1,-6],[6.2,-6.5],[8.3,-6],[10.2,-4],[10.9,-2],[11,0],
  [10.9,2],[10.2,4],[8.3,6],[6.2,6.5],[5.1,6],[4.85,5],[4.85,-5]]
 const bearing=new T.LatheGeometry(section.map(([r,y])=>new T.Vector2(r*.001,y*.001)),low?14:32)
 const boss=mesh(root,bearing,alloy,contact.x,contact.y,contact.z)
 boss.name='Mouthpiece eye'
 boss.rotation.z=angle
 rod(root,alloy,V(1.405,1.515,0),contact.clone().add(V(0,0,-.007*side)),.008,.006,low?8:16)
 cheekFold(root,ring,low)
}

// Turn the cheek leather around the wire before tapering it back
// along the strap. Use the existing leather, thread and buckle batches.
function cheekFold(root:T.Group,ring:T.Vector3,low:boolean){
 const up=V(-.454,.891).normalize(),across=V(up.y,-up.x)
 const seat=ring.clone().addScaledVector(up,.042)
 const n=low?6:14
 const section=[[-9,1.6],[-10.5,.8],[-10.5,-.8],[-9,-1.6],[9,-1.6],[10.5,-.8],[10.5,.8],[9,1.6]]
 const pos:number[]=[],uv:number[]=[],index:number[]=[]
 for(let j=-2;j<=n+2;j++){
  const a=Math.PI*Math.min(n,Math.max(0,j))/n
  const h=Math.max(0,-j,j-n)
  for(const [w,d] of section){
   const r=.001*(6.9+d-1.24*h)
   const p=seat.clone().addScaledVector(across,w*.001).addScaledVector(up,.011*h-r*Math.sin(a))
   p.z+=r*Math.cos(a)
   const k=pos.length/3,b=k%8===7?k-7:k+1
   pos.push(p.x,p.y,p.z);uv.push(w/21+.5,(j+2)/(n+4))
   if(j>-2)index.push(k-8,b-8,b,b,k,k-8)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 mesh(root,g,material(0x271712,.4)).name='Folded cheek'
 if(!low)for(const edge of [-1,1]){
  const points=[]
  for(let j=-2;j<=n+2;j++){
   const a=Math.PI*Math.min(n,Math.max(0,j))/n
   const h=Math.max(0,-j,j-n),radius=.00857-.00124*h
   const p=seat.clone().addScaledVector(across,edge*.0074).addScaledVector(up,.011*h-radius*Math.sin(a))
   p.z+=radius*Math.cos(a)
   points.push(p.toArray())
  }
  curve(root,material(0x7c5232,.56),points,.00048,24,4)
 }
 const pin=seat.clone().addScaledVector(up,.017)
 rod(root,material(0xe3b878,.25,.72),pin.clone().add(V(0,0,-.007)),pin.clone().add(V(0,0,.007)),.0026,.0026,low?6:12)
}
