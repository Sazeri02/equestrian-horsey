import * as T from 'three'
import {V,clip} from './mesh'

// The inner arcs of the two leg openings share the same seam, from
// the front of the waistband down to the saddle and up to the back.
// The outer arcs form the waistband, tucked inside the jacket.
export function seatPanel(){
 const forward=V(),up=V(),basis=new T.Matrix4()
 const frame=new T.Object3D()
 function pose(torso:T.Group,lateral:T.Vector3){
  forward.set(1,0,0).applyQuaternion(torso.quaternion)
  // Let the lower waist rotate less than the upper back on a deep fold.
  forward.y*=.54;forward.x=Math.max(.73,forward.x)
  up.crossVectors(lateral,forward).normalize()
  forward.crossVectors(up,lateral).normalize()
  basis.makeBasis(forward,up,lateral)
  frame.quaternion.setFromRotationMatrix(basis)
  frame.position.copy(torso.position)
 }
 const point=V()
 function cut(side:number,x:number,y:number,s:number){
  // Section around one hip. At the y=0 endpoints the two halves
  // meet at the rear and front corners of the waistband.
  const out=Math.max(0,y*side),inside=Math.max(0,-y*side)
  const t=clip((s+.19)/.50)
  const bottom=inside*inside
  const waistX=-.003-.100*x-.025*x*inside
  const waistY=.068-.149*inside
  const waistZ=.151*out
  const hipX=-.029-.138*x
  const hipY=-.021-.061*x-.083*inside+.021*out
  const hipZ=.101+.101*out-.044*inside
  // Ease the back seam over the saddle. Tension across the top of
  // the thigh gives a fuller profile between waistband and knee.
  const bulge=4*t*(1-t)
  point.set(waistX+t*(hipX-waistX)-bulge*.011*x,
   waistY+t*(hipY-waistY)-bulge*(.006*bottom+.002*x),
   side*(waistZ+t*(hipZ-waistZ)+bulge*.011*out))
  return point.applyQuaternion(frame.quaternion).add(frame.position)
 }
 function join(left:T.BufferGeometry,right:T.BufferGeometry,n:number){
  const a=left.attributes.normal,b=right.attributes.normal
  // Average only along the sewn edge. The open waistband keeps
  // its own normal towards the outside of the jacket.
  for(let j=0;j<=n/2;j++){
   const k=(n-j)%n
   point.set(a.getX(j)+b.getX(k),a.getY(j)+b.getY(k),a.getZ(j)+b.getZ(k)).normalize()
   a.setXYZ(j,point.x,point.y,point.z)
   b.setXYZ(k,point.x,point.y,point.z)
  }
 }
 return {frame,pose,cut,join}
}
