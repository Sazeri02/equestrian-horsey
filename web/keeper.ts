import * as T from 'three'
import {V,bake,group,box,rod,curve,oval,mesh} from './mesh'

// Local X follows the first span towards the hand. The leather
// doubles back through the ring, with the billet held by a keeper.
export function reinEnd(root:T.Object3D,side:number,low:boolean){
 const holder=group(root)
 holder.name='Rein billet'
 const folded=0x38231c,thread=0x89634a,metal=0xc89e66
 const face=side
 const layers=low?6:12,verts:number[]=[],idx:number[]=[]
 // Carry a bevel around the U, leaving a throat for the 10 mm wire.
 const rim=[[-.008,.0018],[-.0096,.0008],[-.0096,-.0008],[-.008,-.0018],[.008,-.0018],[.0096,-.0008],[.0096,.0008],[.008,.0018]]
 for(let i=-2;i<=layers+2;i++){
  const f=Math.max(0,Math.min(1,i/layers))*Math.PI
  const reach=i<0?-i:i>layers?i-layers:0
  for(const [y,z] of rim){
   const k=verts.length/3,m=k%8===7?k-7:k+1
   const r=.0076+z-.0019*reach
   verts.push(-r*Math.sin(f)+.015*reach,y,r*Math.cos(f))
   if(i>-2)idx.push(k-8,m,m-8,m,k-8,k)
  }
 }
 const loop=new T.BufferGeometry()
 loop.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 loop.setIndex(idx);loop.computeVertexNormals()
 // Bake with the same vertex-colour layout as the smaller fittings.
 loop.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*verts.length/3),2))
 mesh(holder,loop,folded)
 box(holder,folded,.044,0,.0042*face,.048,.018,.0046)
 box(holder,0x271610,.034,0,0,.01,.022,.016)
 if(!low){
  for(const s of [-1,1]){
   const y=.0064*s
   const seam=[.066,.045,.023,.012,0].map(x=>[x,y,face*(.0065+Math.max(0,.023-x)*.135)])
   for(let j=1;j<=8;j++){
    const t=j*Math.PI/8
    seam.push([-.0095*Math.sin(t),y,face*.0095*Math.cos(t)])
   }
   curve(holder,thread,seam,.00042,24,4)
   rod(holder,metal,V(.032,.0103*s,-.007),V(.032,.0103*s,.007),.0011,.0011,6)
  }
  oval(holder,metal,.053,0,face*.0065,.0038,.0038,.0015)
  oval(holder,0x402c1d,.053,0,face*.0079,.0012,.0012,.0003)
 }
 bake(holder,true)
 const direction=V(),across=V(),out=V(),basis=new T.Matrix4()
 return (start:T.Vector3,next:T.Vector3)=>{
  direction.subVectors(next,start).normalize()
  across.set(-direction.y,direction.x,0).normalize()
  out.crossVectors(direction,across)
  holder.quaternion.setFromRotationMatrix(basis.makeBasis(direction,across,out))
  holder.position.copy(start)
 }
}
