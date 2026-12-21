import {Vector3,Matrix4} from 'three'
import {V,clip} from './mesh'

export function landmarks(i:number){
 const z=.167*(i<2?-1:1)
 return i%2?
  [V(.569,1.238,z),V(.442,.965,z),V(.62,.544,z),V(.62,.178,z),V(.699,0,z)]:
  [V(-.691,1.338,z),V(-.48,.943,z),V(-.858,.575,z),V(-.784,.178,z),V(-.71,0,z)]
}
function ease(t:number){const u=clip(t);return u*u*(3-2*u)}
// C1 upper bound. Holds off full extension without a snap when the
// distal segment changes direction or a support is released.
function bound(value:number,limit:number,soft:number){
 const x=value-limit+soft
 return x<0?value:limit-soft*Math.exp(-x/soft)
}
export function placeLeg(index:number,spine:Matrix4,foot:Matrix4,flex:number,unfold=0,gather=0,leading=false,trailFold=0,stage=0){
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
 // As the horse folds, the blade rolls back on the rib cage. The
 // point of the shoulder then rises into the bascule before the foot
 // reaches down. Fit the movement in the moving thorax frame so both
 // the elbow and carpus can open without advancing the shoe.
 if(gather&&stage>0){
  const roll=ease((stage-.128)/.18)*(1-ease((stage-.411)/.204))
  const brace=ease((stage-.34)/.215)*(1-ease((stage-.638)/.1))
  // Let the blade carry a little more reach while the back of
  // the folded cannon passes the flexor mass below the elbow.
  root.addScaledVector(along,-.059*roll-.031*brace+.023*gather).addScaledVector(up,.041*brace)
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
  const trail=ease((-dir.x-.54)/.41)
  const lift=ease((dir.y+.60)/.37)
  fold+=.198*trail*lift*ease((freedom-fold)/.39)*ease((reach-.68)/.178)
  // At the crest carry the hock below the dock while the hind
  // cannon streams out behind. Ease back before the forefeet land.
  fold+=(freedom-fold)*trailFold*trail*ease((reach-.71)/.17)
 }
 // Avoid driving the cannon through the forearm as the withers fall.
 // Solve for a minimum elbow-to-fetlock chord, then transfer the
 // excess bend to the shoulder. Carry the leading knee slightly higher
 // until the trailing leg opens. Neither endpoint of the chain moves.
 if(gather){
  const clearance=leading?.26:.247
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
 // A small outward rotation of the folded knee makes room for the
 // chest. Turn about the elbow–fetlock chord to keep both ends fixed.
 if(gather)normal.applyAxisAngle(lower,gather*(index===1?-.065:.065))
 const turn=Math.sqrt(Math.max(0,b*b-advance*advance))
 const knee=upper.clone().addScaledVector(lower,advance).addScaledVector(normal,(fore?1:-1)*turn)
 // When the stifle closes tightly, the hock can track a little
 // outside the flank. Rotate about the stifle–fetlock chord so the
 // gaskin and cannon keep their lengths and the shoe stays put.
 if(!fore&&stage>.134&&stage<.973){
  const close=ease((.485-knee.distanceTo(root))/.205)
  const flight=ease((stage-.134)/.172)*ease((.973-stage)/.188)
  if(close>0)knee.sub(upper).applyAxisAngle(lower,(index===0?.296:-.296)*close*flight).add(upper)
 }
 return {bind,points:[root,upper,knee,end]}
}

// Landing speed normal to the receiving surface. Sample the grade at
// the projected support point. On a plane the two slope terms cancel.
// The short look back after touchdown assumes continued launch heading.
export function arrivalSpeed(flight:number,launch:number,time:number,ground?:(x:number,z:number)=>number){
 if(flight<=0||time<=-.1||time>=.23)return 0
 const fall=4.905*flight
 if(!ground)return fall
 const x=-time*launch
 const grade=(ground(x+.72,0)-ground(x-.72,0))/1.44
 const climb=(ground(x,0)-ground(x-flight*launch,0))/flight
 return Math.max(0,fall-climb+launch*grade)/Math.hypot(1,grade)
}

// Two support intervals. The first foot starts carrying weight before
// the end of the flight and unloads as the leading fore takes over.
// Approximate elastic deflection from normal impact speed (spring
// energy proportional to kinetic energy). Round the start, crest and
// end of each stroke. The sole independently gates actual support.
export function receivingAngle(time:number,leading:boolean,velocity:number,launch:number){
 const fast=clip((launch-6)/3.7)
 const start=leading?-.003:-.063
 const end=leading?.184-.052*fast:.048-.016*fast
 const centre=leading?.087-.022*fast:-.008-.007*fast
 const u=1-(time<centre?(centre-time)/(centre-start):(time-centre)/(end-centre))
 if(u<=0)return 0
 const e=.166
 const pulse=(u<e?u*u/(2*e):u>1-e?1-e-(1-u)**2/(2*e):u-e*.5)/(1-e)
 return pulse*Math.min(leading?.356:.239,(leading?.073:.051)*velocity)*(1-.146*fast)
}

// The pastern rocks back under load while the wall and shoe stay
// fixed. Derive support from the shoe passing beneath the body. It
// must be reconstructible on a seek and release smoothly at toe-off.
export function yieldPastern(foot:Matrix4,fore:boolean,travel:number,height:number,reach:number,speed:number,flex:number,arrival?:number){
 const smooth=(t:number)=>clip(t)**2*(3-2*clip(t))
 const pace=smooth((speed-.16)/1.22)
 const span=Math.max(.225,Math.min(.61,.5*reach))
 const centred=smooth(1-Math.abs(travel/span-.07)*.91)
 const bearing=smooth(1-height/.045)*smooth(1-Math.abs(flex)/.19)
 const angle=bearing*(arrival??(pace*centred*(fore?1:.81)*(.083+.117*smooth((speed-1.5)/6))))
 if(angle<1e-6)return
 const h=V(fore?.669:-.739,.078,0)
 const tissue=new Matrix4().makeRotationZ(angle)
 tissue.setPosition(h.clone().sub(h.applyMatrix4(tissue)))
 foot.multiply(tissue)
}
