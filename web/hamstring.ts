import * as T from 'three'
import {clip,V} from './mesh'

function ease(x:number){
 const u=clip(x)
 return u*u*(3-2*u)
}

// Follow each femur as it swings forward. The gaskin can fold back
// sharply in the air without the thigh advancing under the body.
export function thighAdvance(spine:T.Matrix4,femur:T.Matrix4){
 const a=spine.elements,b=femur.elements
 const pitch=Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1])
 return ease((pitch+.15)/.74)
}

// Roll the lower edge of the hamstring forward and up. Fade clear
// of the inside seam, tail root and lower leg. Metres in bind space.
function field(x:number,y:number,z:number){
 const a=Math.abs(z)
 const window=ease((-.695-x)/.172)*ease((a-.043)/.106)*ease((.34-a)/.081)*
  ease((y-.81)/.111)*ease((1.29-y)/.16)
 return window*Math.exp(-(((x+.939)/.187)**2+((y-.980)/.165)**2))
}

export function hamstring(mesh:T.SkinnedMesh){
 const g=mesh.geometry,{position:p,normal:n}=g.attributes
 const positions=g.morphAttributes.position??=[],normals=g.morphAttributes.normal??=[]
 const offset=positions.length
 g.morphTargetsRelative=true
 for(let k=0;k<2;k++){
  const delta=new T.BufferAttribute(new Float32Array(p.count*3),3)
  positions.push(delta)
  normals.push(delta.clone())
 }
 const shift=V(.049,.0138,0),a=V(),gradient=V(),e=.0005
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x>=-.695||y<=.81||y>=1.29||Math.abs(z)<=.043||Math.abs(z)>=.34)continue
  const j=offset+Number(z>0)
  const w=field(x,y,z)
  positions[j].setXYZ(i,w*shift.x,w*shift.y,0)
  // Inverse transpose of the full deformation I + shift * grad(field).
  // Use the same calculation for the guard hairs and their skin roots.
  gradient.set(field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),
   field(x,y,z+e)-field(x,y,z-e)).multiplyScalar(.5/e)
  a.fromBufferAttribute(n,i).normalize()
  const factor=-shift.dot(a)/(1+shift.dot(gradient))
  gradient.multiplyScalar(factor).add(a).normalize().sub(a).toArray(normals[j].array,3*i)
 }
 mesh.updateMorphTargets()
 return (side:number,value:number)=>{mesh.morphTargetInfluences![offset+Number(side>0)]=value}
}
