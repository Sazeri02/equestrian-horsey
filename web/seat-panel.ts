import * as T from 'three'
import {V,mesh} from './mesh'

// The upper leg tubes end inside the garment. Carry the breeches
// over the pelvis on a single continuous panel. Each end tucks into
// a thigh. The back seam follows the rider's pitch, the width axis
// follows the line between the femoral heads.
export function seatPanel(parent:T.Group,low:boolean){
 const n=low?16:32
 const rows=[-.16,-.144,-.119,-.092,-.068,-.044,-.019,-.006,0,.006,.019,.044,.068,.092,.119,.144,.16]
 const indices:number[]=[],col:number[]=[],shape:number[]=[]
 const linen=new T.Color(0xf7f1dc)
 for(const [j,z] of rows.entries()){
  const u=Math.abs(z)
  const cap=Math.sqrt(Math.max(.01,1-(Math.max(0,u-.054)/.106)**2))
  const seam=Math.exp(-((z/.009)**2))
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a)
   const back=Math.max(0,-c)
   const r=cap*(1-.016*back*seam)
   const tuck=.021*(1+s)*back*r
   const x=-.006+(.104+.007*back)*r*c+tuck
   const y=-.032+.084*r*s
   shape.push(x,y,z)
   const value=(.954-.158*seam*back+.083*s)*(1-.14*(1-cap))
   col.push(linen.r*value,linen.g*value,linen.b*value)
   const k=j*n+i,h=j*n+(i+1)%n
   if(j)indices.push(k-n,h-n,k,h-n,h,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setIndex(indices)
 const p=new T.Float32BufferAttribute(shape,3)
 g.setAttribute('position',p)
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.computeVertexNormals()
 const panel=mesh(parent,g,new T.MeshStandardMaterial({roughness:.82,vertexColors:true}))
 panel.name='Breeches seat'
 const forward=V(),up=V(),basis=new T.Matrix4()
 return (torso:T.Group,lateral:T.Vector3)=>{
  forward.set(1,0,0).applyQuaternion(torso.quaternion)
  forward.y*=.71
  up.crossVectors(lateral,forward).normalize()
  forward.crossVectors(up,lateral).normalize()
  basis.makeBasis(forward,up,lateral)
  panel.quaternion.setFromRotationMatrix(basis)
  panel.position.copy(torso.position)
 }
}
