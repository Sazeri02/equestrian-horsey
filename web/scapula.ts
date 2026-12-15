import * as T from 'three'
import {clip,V} from './mesh'

// The lower end of the blade comes forward with the humerus, while the
// upper end slides back under the trapezius. Limit the excursion during
// the jump fold. Work in rib-cage space so banking can't pump the skin.
export function excursion(inverse:T.Matrix4,bind:T.Vector3,shoulder:T.Vector3){
 const delta=shoulder.clone().applyMatrix4(inverse).sub(bind)
 return Math.tanh((delta.x+.16*delta.y)/.111)
}

function fade(u:number){const f=clip(u);return f*f*(3-2*f)}
function profile(x:number,y:number,z:number,out:T.Vector3){
 const a=Math.abs(z)
 const w=fade((x-.32)/.142)*fade((.899-x)/.172)*fade((y-1.043)/.207)*
  fade((1.62-y)/.148)*fade((a-.132)/.1)
 const u=x-.53+.49*(y-1.29)
 const blade=Math.exp(-((u/.161)**2))
 const arm=Math.exp(-(((x-.497)/.128)**2+((y-1.119)/.138)**2))
 // The highlight moves from the triceps to the head of the shoulder.
 // Counter the pull of the upper arm at the fold above the elbow.
 // At the top the blade rotates the other way below the withers.
 return out.set(
  w*(2*fade((y-1.155)/.14)-1)*(blade*.034*Math.tanh((1.398-y)/.118)+.005*arm),
  w*(.0064*blade-.0077*arm),
  Math.sign(z)*w*(.011*blade*Math.tanh((u+.026)/.081)-.009*arm)
 )
}

// Bake a relative shape on each side once. The same continuous field
// applies to skin and follicles. The differential of the inverse transpose
// gives a normal delta without rebuilding smooth normals on every pose.
export function blades(mesh:T.SkinnedMesh){
 const g=mesh.geometry,{position:p,normal:n}=g.attributes
 const offset=g.morphAttributes.position?.length??0
 const left=[new T.BufferAttribute(new Float32Array(3*p.count),3),new T.BufferAttribute(new Float32Array(3*p.count),3)]
 const right=left.map(a=>a.clone())
 const normal=V(),d=V(),dn=V(),e=.0005
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x<=.32||x>=.899||y<=1.043||y>=1.62||Math.abs(z)<=.132)continue
  const [positions,normals]=z<0?left:right
  profile(x,y,z,d).toArray(positions.array,3*i)
  normal.fromBufferAttribute(n,i).normalize()
  const h=(a:number,b:number,c:number)=>normal.dot(profile(a,b,c,d))
  dn.set(h(x-e,y,z)-h(x+e,y,z),h(x,y-e,z)-h(x,y+e,z),h(x,y,z-e)-h(x,y,z+e))
  dn.multiplyScalar(.5/e).projectOnPlane(normal).toArray(normals.array,3*i)
 }
 g.morphTargetsRelative=true
 ;(g.morphAttributes.position??=[]).push(left[0],right[0])
 ;(g.morphAttributes.normal??=[]).push(left[1],right[1])
 mesh.updateMorphTargets()
 return (side:number,value:number)=>{mesh.morphTargetInfluences![offset+(side>0?1:0)]=value}
}
