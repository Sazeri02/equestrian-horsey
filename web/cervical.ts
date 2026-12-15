import * as T from 'three'
import {clip,V} from './mesh'

// Pitch relative to the thorax, independent of the ramp, bank or
// yaw in world space. Bound the excursion through collection and reach.
export function extension(inverseSpine:T.Matrix4,neck:T.Matrix4){
 const e=inverseSpine.elements,n=neck.elements
 const y=e[1]*n[0]+e[5]*n[1]+e[9]*n[2]
 return Math.tanh(-2.65*y)
}

function smooth(x:number){const k=clip(x);return k*k*(3-2*k)}
function band(x:number,w:number){return Math.exp(-((x/w)**2))}
function field(x:number,y:number,z:number,out:T.Vector3){
 // The long band above the jugular furrow tightens on extension.
 // Let the upper neck flatten as the head stretches away. Leave
 // the crest, throatlatch and the centre under the mane alone.
 const u=y-1.57-.78*(x-.83),a=Math.abs(z)
 const mask=smooth((x-.51)/.182)*smooth((1.072-x)/.178)*
  smooth((y-1.394)/.168)*smooth((1.938-y)/.128)*smooth((a-.044)/.094)
 const lower=band(u-.021,.063)*band(x-.842,.216)
 const furrow=band(u+.06,.041)*band(x-.873,.186)
 const upper=band(u-.202,.096)*band(x-.761,.214)
 const side=.012*lower-.0058*furrow-.0094*upper
 return out.set(mask*(.005*lower-.004*upper),mask*(.005*upper-.004*lower),Math.sign(z)*mask*side)
}

// Relative shape after the leg and breathing targets. Evaluate the
// normal differential on the same field at each hair root and vertex.
export function cervicalShape(mesh:T.SkinnedMesh){
 const g=mesh.geometry,{position:p,normal:n}=g.attributes
 const offset=g.morphAttributes.position?.length??0
 const positions=new T.BufferAttribute(new Float32Array(3*p.count),3),normals=positions.clone()
 const normal=V(),d=V(),dn=V(),e=.0005
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<=.51||x>=1.072||y<=1.394||y>=1.938||Math.abs(z)<=.044)continue
  field(x,y,z,d).toArray(positions.array,3*i)
  normal.fromBufferAttribute(n,i).normalize()
  const h=(a:number,b:number,c:number)=>normal.dot(field(a,b,c,d))
  dn.set(h(x-e,y,z)-h(x+e,y,z),h(x,y-e,z)-h(x,y+e,z),h(x,y,z-e)-h(x,y,z+e))
  dn.multiplyScalar(.5/e).projectOnPlane(normal).toArray(normals.array,3*i)
 }
 g.morphTargetsRelative=true
 ;(g.morphAttributes.position??=[]).push(positions)
 ;(g.morphAttributes.normal??=[]).push(normals)
 mesh.updateMorphTargets()
 return (gain:number)=>{mesh.morphTargetInfluences![offset]=gain}
}
