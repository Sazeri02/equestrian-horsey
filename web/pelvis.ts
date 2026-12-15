import * as T from 'three'
import {clip,V} from './mesh'

// Local +X points to the nose and +Z to the right. The pivot sits
// between the points of the hips, behind the cantle.
const pivot=V(-.495,1.387,0)
const fade=(x:number)=>{const f=clip(x);return f*f*(3-2*f)}

export function quarters(s:Float32Array,load:number,push:number,rounding:number,bend:number){
 // Opposed toe advances turn the points of the hips. A raised hind
 // limb lifts its own side. Both hind feet reaching forward round the
 // loin together. Fade foot-driven motion out before the jump tuck.
 const split=Math.tanh(1.84*(s[56]-s[48]))
 const height=Math.tanh(9*(s[57]-s[49]))
 const gather=Math.tanh(1.83*(s[56]+s[48]+1.42))
 const roll=-load*(.043*height+.018*split)
 const yaw=load*(.053*split-.031*bend)
 const pitch=load*.035*gather-.037*push+.046*rounding
 const angles=V(roll,yaw,pitch)
 const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(roll,yaw,pitch))
 local.setPosition(pivot.clone().sub(pivot.clone().applyMatrix4(local)))
 const dock=angles.clone().cross(V(-.917,1.506,0).sub(pivot))
 return {angles,local,dock}
}

// Three small-angle rotation derivatives in bind space. Only rotate
// skin carried by the trunk, as the IK chain already moves the thigh.
// The same field moves the guard hairs, shading normals and shadow pass.
export function hinge(mesh:T.SkinnedMesh){
 const g=mesh.geometry
 const {position:p,normal:n,skinIndex:j,skinWeight:w}=g.attributes
 const trunk=mesh.skeleton.bones.map(b=>(b.userData.driver||b.name)==='Spine')
 const positions=[],normals=[]
 for(let k=0;k<3;k++){
  positions.push(new T.BufferAttribute(new Float32Array(p.count*3),3))
  normals.push(new T.BufferAttribute(new Float32Array(p.count*3),3))
 }
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  if(x>=-.34||y<=.81)continue
  let weight=0
  for(let k=0;k<4;k++)if(trunk[j.getComponent(i,k)])weight+=w.getComponent(i,k)
  weight*=fade((-x-.34)/.295)*fade((y-.81)/.435)
  if(!weight)continue
  const write=(a:T.BufferAttribute[],x:number,y:number,z:number)=>{
   a[0].setXYZ(i,0,-weight*z,weight*y)
   a[1].setXYZ(i,weight*z,0,-weight*x)
   a[2].setXYZ(i,-weight*y,weight*x,0)
  }
  write(positions,x-pivot.x,y-pivot.y,z)
  write(normals,n.getX(i),n.getY(i),n.getZ(i))
 }
 g.morphTargetsRelative=true
 g.morphAttributes={position:positions,normal:normals}
 mesh.updateMorphTargets()
 return (angles:T.Vector3)=>angles.toArray(mesh.morphTargetInfluences!)
}
