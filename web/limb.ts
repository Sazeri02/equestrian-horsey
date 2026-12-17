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
export function placeLeg(index:number,spine:Matrix4,foot:Matrix4,flex:number,unfold=0,gather=0,leading=false,trailFold=0){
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
 // When the withers fall, slide the blade up the rib cage before
 // asking the elbow to close. Fade out as the shoulder-to-fetlock
 // span recovers, independent of jump height.
 if(gather){
  const span=root.distanceTo(end)
  const lift=.096*Math.tanh((-bound(-span,-.376,.055)-span)/.096)
  root.addScaledVector(up,gather*lift)
 }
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
 let fold=bound(freedom*(fore?.854+.124*unfold:.695),fore?.92-.48*tuck+.22*unfold:.975,.21)
 // As the fetlock streams behind the quarters, keep the stifle
 // forward. Otherwise the hock rises into the rump and the gaskin
 // disappears. Transfer some of the bend from the hock to the stifle.
 if(!fore){
  const ramp=(x:number)=>clip(x)**2*(3-2*clip(x))
  const trail=ramp((-dir.x-.54)/.41)
  const lift=ramp((dir.y+.60)/.37)
  fold+=.198*trail*lift*ramp((freedom-fold)/.39)*ramp((reach-.68)/.178)
  // At the crest carry the hock below the dock while the hind
  // cannon streams out behind. Ease back before the forefeet land.
  fold+=(freedom-fold)*trailFold*trail*ramp((reach-.71)/.17)
 }
 // Avoid driving the cannon through the forearm as the withers fall.
 // Solve for a minimum elbow-to-fetlock chord, then transfer the
 // excess bend to the shoulder. Carry the leading knee slightly higher
 // until the trailing leg opens. Neither endpoint of the chain moves.
 if(gather){
  const clearance=leading?.26:.222
  const minimum=acos((a*a+reach*reach-clearance*clearance)/(2*a*reach))
  const target=-bound(-fold,-minimum,.095)
  fold+=gather*(Math.min(freedom,target)-fold)
 }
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

// The pastern rocks back under load while the wall and shoe stay
// fixed. Derive support from the shoe passing beneath the body. It
// must be reconstructible on a seek and release smoothly at toe-off.
export function yieldPastern(foot:Matrix4,fore:boolean,travel:number,height:number,reach:number,speed:number,flex:number){
 const smooth=(t:number)=>clip(t)**2*(3-2*clip(t))
 const pace=smooth((speed-.16)/1.22)
 const span=Math.max(.225,Math.min(.61,.5*reach))
 const centred=smooth(1-Math.abs(travel/span-.07)*.91)
 const bearing=smooth(1-height/.045)*smooth(1-Math.abs(flex)/.19)
 const angle=pace*bearing*centred*(fore?1:.81)*(.083+.117*smooth((speed-1.5)/6))
 if(angle<1e-6)return
 const h=V(fore?.669:-.739,.078,0)
 const tissue=new Matrix4().makeRotationZ(angle)
 tissue.setPosition(h.clone().sub(h.applyMatrix4(tissue)))
 foot.multiply(tissue)
}
