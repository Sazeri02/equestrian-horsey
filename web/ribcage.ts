import * as T from 'three'

// In WebGL the expansion runs before skinning in the vertex shader.
// A WebGPU positionNode would run afterwards, shifting the hairs away
// from their roots during a turn. Use a relative morph for that path.
export function respiration(mesh:T.SkinnedMesh){
 const g=mesh.geometry,{position:p,normal:n}=g.attributes
 const pos=g.morphAttributes.position??=[],norm=g.morphAttributes.normal??=[]
 const slot=pos.length
 if(slot!==norm.length||!g.morphTargetsRelative)throw Error('Expected relative limb and pelvis shapes')
 const move=new T.BufferAttribute(new Float32Array(p.count*3),3)
 const turn=move.clone()
 move.name='Rib expansion'
 const delta=new T.Vector3(),normal=new T.Vector3()
 for(let i=0;i<p.count;i++){
  const x=(p.getX(i)+.05)/.53,y=(p.getY(i)-1.16)/.38,z=p.getZ(i)
  const f=Math.exp(-x*x-y*y)
  move.setXYZ(i,0,-.003*f,.019*z*f)
  // First order inverse transpose of the expansion gradient.
  normal.fromBufferAttribute(n,i).normalize()
  const d=f*(.019*z*normal.z-.003*normal.y)
  delta.set(2*x*d/.53,2*y*d/.38,-.019*f*normal.z).projectOnPlane(normal)
  turn.setXYZ(i,delta.x,delta.y,delta.z)
 }
 pos.push(move);norm.push(turn)
 mesh.updateMorphTargets()
 return (breath:number)=>{mesh.morphTargetInfluences![slot]=breath}
}
