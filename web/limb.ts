import {Vector3,Matrix4} from 'three'
import {V,clip} from './mesh'

export function landmarks(i:number){
 const z=.167*(i<2?-1:1)
 return i%2?
  [V(.569,1.238,z),V(.442,.965,z),V(.62,.544,z),V(.62,.178,z),V(.699,0,z)]:
  [V(-.691,1.338,z),V(-.48,.943,z),V(-.858,.575,z),V(-.784,.178,z),V(-.71,0,z)]
}
// C1 upper bound. Holds off full extension without a snap when the
// distal segment changes direction or a support is released.
function bound(value:number,limit:number,soft:number){
 const x=value-limit+soft
 return x<0?value:limit-soft*Math.exp(-x/soft)
}
export function placeLeg(index:number,spine:Matrix4,foot:Matrix4,flex:number,unfold=0){
 const fore=index%2===1,bind=landmarks(index)
 const [H,A,B,C]=bind
 const a=H.distanceTo(A),b=A.distanceTo(B),c=B.distanceTo(C)
 const root=H.clone().applyMatrix4(spine)
 const end=C.clone().applyMatrix4(foot)
 // Measure protraction in the thorax frame. Motion of the shoulder blade
 // accompanies the humerus. The hindquarters permit far less excursion.
 const along=V().setFromMatrixColumn(spine,0),up=V().setFromMatrixColumn(spine,1)
 const stride=end.clone().sub(root).dot(along)-(C.x-H.x)
 const swing=Math.tanh(stride*2.5)
 const tuck=fore?clip((flex-.7)/1.22):0
 root.addScaledVector(along,(fore?.104:.035)*swing+.143*tuck)
 root.addScaledVector(up,(fore?.028:.008)*flex-.012*swing*swing+.14*unfold)
 const dir=end.clone().sub(root),direct=dir.length()
 dir.normalize()
 const reach=bound(direct,a+b+c-.008,.075)
 root.addScaledVector(dir,direct-reach)
 // Solve a three-link chain in the plane through both anchors. The first
 // bend distributes compression between elbow/stifle and carpus/hock.
 const cross=V(-dir.y,dir.x,0).normalize()
 const acos=(x:number)=>Math.acos(clip(x,-1,1))
 const freedom=acos((a*a+reach*reach-(b+c)**2)/(2*a*reach))
 // The shoulder rises and the opening carpus gradually takes less
 // of the total bend. Keep the elbow on its natural side of the chord.
 const fold=bound(freedom*(fore?.854+.124*unfold:.695),fore?.92-.48*tuck+.22*unfold:.975,.21)
 const upper=root.clone().addScaledVector(dir,a*Math.cos(fold)).addScaledVector(cross,(fore?-1:1)*a*Math.sin(fold))
 const lower=end.clone().sub(upper),d=lower.length()
 lower.normalize()
 const advance=(b*b+d*d-c*c)/(2*d)
 const plane=V().crossVectors(dir,cross)
 const normal=V().crossVectors(plane,lower)
 const turn=Math.sqrt(Math.max(0,b*b-advance*advance))
 const knee=upper.clone().addScaledVector(lower,advance).addScaledVector(normal,(fore?1:-1)*turn)
 return {bind,points:[root,upper,knee,end]}
}
