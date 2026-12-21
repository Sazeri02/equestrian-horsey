import * as T from 'three'

// The field crossings drape over different slopes. Fit the average
// waterline once in mesh space and pad the target to cover the scalloped
// bank. The renderer keeps the original mesh and all its ripples.
export function fordPlane(geometry:T.BufferGeometry){
 const p=geometry.getAttribute('position')
 const centre=new T.Vector3(),q=new T.Vector3()
 for(let i=0;i<p.count;i++)centre.add(q.fromBufferAttribute(p,i))
 centre.divideScalar(p.count)
 let xx=0,xz=0,zz=0,xy=0,yz=0
 for(let i=0;i<p.count;i++){
  const {x,y,z}=q.fromBufferAttribute(p,i).sub(centre)
  xx+=x*x;xz+=x*z;zz+=z*z;xy+=x*y;yz+=y*z
 }
 const det=xx*zz-xz*xz
 const a=(zz*xy-xz*yz)/det,b=(xx*yz-xz*xy)/det
 const u=new T.Vector3(1,a,0).normalize()
 const up=new T.Vector3(-a,1,-b).normalize()
 const v=new T.Vector3().crossVectors(u,up)
 const local=new T.Matrix4().makeBasis(u,up,v).setPosition(centre)
 const inverse=local.clone().invert()
 let width=0,height=0
 const positions=new T.BufferAttribute(new Float32Array(p.count*3),3)
 for(let i=0;i<p.count;i++){
  const {x,y,z}=q.fromBufferAttribute(p,i).applyMatrix4(inverse)
  positions.setXYZ(i,x,y,z)
  width=Math.max(width,2*Math.abs(x))
  height=Math.max(height,2*Math.abs(z))
 }
 // Leave room for near-grazing distortion at the water's edge.
 return {local,inverse,positions,width:width+.46,height:height+.46}
}
