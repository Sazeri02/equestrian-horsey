import * as T from 'three'
import {clip,mix} from './mesh'
import {ramp} from './grip'

// Let the hips come back under a still-forward chest through the first
// stride. A prepared approach takes over early in a short combination.
// The landing clock and stride phase are both restored on a replay seek.
export function lightSeat(landing:number,phase:number,carriage:number,gallop:number,collection:number,prepared:number){
 const open=carriage*(1-.81*gallop)*(1-.88*collection)
 const settle=(1-ramp(landing,.41,1.06))*(1-ramp(prepared,0,.84))
 const press=.086+.039*Math.cos(phase-.43)
 return open*(press+.137*settle)
}

// Local rotations relative to the rider's hip inclination. A closing hip
// can precede the chest. Never store a previous pose, even in slow replay.
export function backAngles(x:number,incoming:number,xc:boolean,close:number,carriage:number,phase:number,posting:number){
 const roll=carriage*Math.sin(phase-1.1)
 const curve=.112*close+.037*roll+.043*posting
 let receive=0
 if(incoming>-.215&&incoming<.157){
  // The upper body follows the slower path between reaching forward
  // and taking weight. Allow the saddle to move under it at contact.
  const u=incoming
  const window=ramp(u,-.215,-.103)*(1-ramp(u,xc?.014:.052,xc?.116:.157))
  const target=xc?.149*(1-ramp(u,-.128,.006))-.036:
    .182*(1-ramp(u,-.087,.138))-.025
  receive=.119*window*Math.tanh((x-target)/.084)
 }
 return {lumbar:curve+.69*receive,thoracic:-1.38*curve+.31*receive}
}

// Slack gathers above the waist. The two crests run up toward the
// armholes. Model a displacement along -X in the cloth rest frame,
// with slopes for the corresponding inverse-transpose normal.
function gather(y:number,z:number){
 const a=Math.abs(z)
 if(y<.195||y>.414||a>.154)return 0
 const t=y-.242-.32*a+.048*z
 const bell=(v:number)=>Math.exp(-v*v)
 const mask=ramp(y,.195,.227)*(1-ramp(y,.345,.414))*(1-ramp(a,.106,.154))
 return mask*(.0065*bell(t/.021)-.004*bell((t-.026)/.015)+
  .0047*bell((t-.049)/.019)*ramp(a,0,.089))
}

// Skin the coat, number, neck and collar with the same two pivots as
// the arm and head targets. The skirt has its own thigh constraints.
export function riderBack(jacket:T.Group){
 const lumbar=new T.Matrix4(),thoracic=new T.Matrix4()
 const lower=.14,upper=.31
 const parts=jacket.children.map(child=>{
  const g=(child as T.Mesh).geometry as T.BufferGeometry
  const p=g.getAttribute('position') as T.BufferAttribute,n=g.getAttribute('normal') as T.BufferAttribute
  const coat=(child as T.Mesh<T.BufferGeometry,T.Material>).material.name==='Competition coat'
  const folds=coat?new Float32Array(p.count*3):undefined
  const bind=p.clone(),norm=n.clone()
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage)
  const weights=new Float32Array(p.count*5)
  const slope=(x:number,a:number,b:number)=>{
   const u=(x-a)/(b-a)
   return u<=0||u>=1?0:6*u*(1-u)/(b-a)
  }
  for(let i=0;i<p.count;i++){
   const h=p.getY(i)
   weights[5*i]=ramp(h,.078,.202)
   weights[5*i+1]=ramp(h,.226,.394)
   // Pin the sternum, collar and number. The outside of the coat
   // travels with the shoulder underneath the sleeve cap.
   const z=p.getZ(i)
   if(folds&&p.getX(i)<-.02){
    folds[3*i]=gather(h,z)
    folds[3*i+1]=(gather(h+.001,z)-gather(h-.001,z))*500
    folds[3*i+2]=(gather(h,z+.001)-gather(h,z-.001))*500
   }
   const lateral=ramp(Math.abs(z),.116,.179),upper=ramp(h,.26,.414)
   weights[5*i+2]=Math.sign(z)*lateral*upper
   weights[5*i+3]=lateral*slope(h,.26,.414)
   weights[5*i+4]=Math.sign(z)*slope(Math.abs(z),.116,.179)*upper
  }
  g.computeBoundingSphere()
  g.boundingSphere!.radius+=.12
  return {p,n,bind,norm,weights,folds}
 })
 function rotate(m:T.Matrix4,h:number,a:number){
  m.makeRotationZ(a).setPosition(h*Math.sin(a),h*(1-Math.cos(a)),0)
 }
 function align(a:number,b:number){
  rotate(lumbar,lower,a)
  rotate(thoracic,upper,b)
  thoracic.premultiply(lumbar)
 }
 function dress(left?:T.Vector3,right?:T.Vector3){
  const l=lumbar.elements,r=thoracic.elements
  // Reaching forward draws the cloth taut, independently on each
  // side. Preserve the neutral bind when the rig is reset.
  const ease=(d?:T.Vector3)=>d?clip(.92-3.6*l[1]-14*d.x+5*d.y,.18,1.18):0
  const slackL=ease(left),slackR=ease(right)
  for(const {p,n,bind,norm,weights,folds} of parts){
   for(let i=0;i<p.count;i++){
    const u=weights[5*i],v=weights[5*i+1]
    if(!u)continue
    const c=1-u+(u-v)*l[0]+v*r[0],s=(u-v)*l[1]+v*r[1]
    const dx=(u-v)*l[12]+v*r[12],dy=(u-v)*l[13]+v*r[13]
    const x=bind.getX(i),y=bind.getY(i)
    const w=weights[5*i+2],delta=w<0?left:right
    let X=c*x-s*y+dx,Y=s*x+c*y+dy,Z=bind.getZ(i)
    if(delta&&w){
     const k=Math.abs(w)
     X+=k*(r[0]*delta.x+r[4]*delta.y)
     Y+=k*(r[1]*delta.x+r[5]*delta.y)
     Z+=k*delta.z
    }
    const nx=norm.getX(i)
    let ny=norm.getY(i),nz=norm.getZ(i)
    if(folds&&folds[3*i]){
     const slack=mix(slackL,slackR,clip(.5+Z*6))
     const tuck=slack*folds[3*i]
     X-=c*tuck;Y-=s*tuck
     ny+=nx*slack*folds[3*i+1]
     nz+=nx*(slack*folds[3*i+2]+(Math.abs(Z)<1/12?6*(slackR-slackL)*folds[3*i]:0))
    }
    p.setXYZ(i,X,Y,Z)
    if(delta&&w){
     // Inverse transpose of the local weighted translation. Preserve
     // cloth highlights as the sleeve rolls around the clavicle.
     const wy=weights[5*i+3],wz=weights[5*i+4]
     const d=(nx*delta.x+ny*delta.y+nz*delta.z)/(1+wy*delta.y+wz*delta.z)
     ny-=d*wy;nz-=d*wz
    }
    n.setXYZ(i,c*nx-s*ny,s*nx+c*ny,nz)
   }
   p.needsUpdate=n.needsUpdate=true
  }
 }
 function pose(a:number,b:number){align(a,b);dress()}
 return {pose,align,dress,lumbar,thoracic}
}

// The last interval runs from the last whole airborne tick to the
// landing tick, even when the ballistic arc ends partway through it.
// Map the remaining fraction of that arc onto one display interval.
// Use the arc near zero since a late float32 tick can round up early.
export function receivingTick(tick:number,incoming:number,over:number){
 if(incoming>0)return incoming*120
 if(incoming===0)return tick-Math.ceil(tick)
 const left=-incoming*120
 // Allow for float32 accumulation in the previous whole arc.
 return left+over<.9997?-left/(1-over):-left-over
}

// A flight ends on the first whole tick at or after the ballistic end.
// When only a fraction of a tick remains, the last two saddle positions
// can be nearly identical. Distribute the rider's remaining descent over
// both samples. Interpolate the correction through the event frame.
export function landingPad(tick:number,flight:number,incoming:number){
 if(!(flight>0&&incoming>-.041&&incoming<.034))return 0
 const duration=flight*120
 const over=Math.ceil(duration)-duration
 const u=receivingTick(tick,incoming,over)
 const support=(t:number,width:number)=>Math.max(0,1-Math.abs(t)/width)**2
 return .009*over*support(u+1,3)+.004*(1-over)*support(u,4)
}

// The last fraction of the fall can be split between two ticks. Put
// the extra knee flexion at those two samples in the same proportion.
// A triangle interpolates linearly between them during fractional replay.
export function landingFlex(tick:number,flight:number,incoming:number){
 if(!(flight>0&&incoming>-.018&&incoming<.009))return 0
 const duration=flight*120,over=Math.ceil(duration)-duration
 const u=receivingTick(tick,incoming,over)
 const weight=(t:number)=>Math.max(0,1-Math.abs(t))
 return .0052*(over*weight(u+1)+(1-over)*weight(u))
}

// Fraction of the return from the two-point position. The first
// portion is quadratic, easing into a near-constant rate of rotation.
export function openingAt(arc:number){
 const ease=(x:number)=>x*x*(3-2*x)
 const crest=.448,join=.70,end=.848
 const speed=2.94,offset=.5*speed*(join-crest)
 if(arc<join)return .5*speed/(join-crest)*Math.max(0,arc-crest)**2
 if(arc>=end)return ease(clip((arc-.536)/.445))
 const span=end-join,t=(arc-join)/span,u=(end-.536)/.445
 const target=ease(u),rate=6*u*(1-u)/.445
 return mix(offset,target,ease(t))+span*t*(1-t)*(speed*(1-t)-rate*t)
}

// A rider arriving with more horizontal momentum lets the pelvis travel
// under a quieter chest. Keep some of the forward inclination through
// first support, then let the saddle return under the upper body. Use
// launch speed rather than braking input part way through the landing.
export function landingInclination(incoming:number,flight:number,launch:number,xc:boolean){
 if(incoming>=.253||flight<=0||incoming<=-.44*flight)return 0
 const forward=ramp(launch,5.45,8.46)
 const effort=ramp(flight,.78,1.014)
 // Over a substantial rail, keep the chest nearer the neck as
 // the forefeet take weight. Let the pelvis move underneath.
 const follow=xc?0:ramp(flight,.815,.963)
 const angle=(xc?.59:1)*(.092+.092*forward+.066*effort)+follow*(.079+.024*forward)
 return angle*ramp(incoming,-.44*flight,-.026)*(1-ramp(incoming,.019,.253))
}

// Let the hands travel down the crest with the bit. Ease out the
// elbow reserve as the rider opens, then take it back on support.
// Only the reserve is relaxed. The two-link solve still limits reach.
export function landingRelease(incoming:number,inclination:number){
 return .19*inclination*ramp(incoming,-.295,-.056)*(1-ramp(incoming,.012,.196))
}

// The saddle and withers both change velocity at the end of the
// ballistic step. The hand does not have to take both impulses.
// Millimetres of wrist travel at each 120 Hz sample around support,
// fitted to reduce the second difference of the grip position. The
// second curve covers a flight ending just after a whole tick.
const wristX=[0,0,-.5,-1.8,-5.7,-13,-3.9,-2,-.8,-.2,0]
const shortX=[0,.2,-1.6,-5.9,-17,-6.7,0,0,0,0,0]
const wristY=[0,-1,-2.6,-4,-5.5,-10,-3.4,-.4,1,.7,0]
const shortY=[0,0,-.3,-1.5,-8.8,-6.6,-3.1,-.6,.3,.4,0]

export function wristTravel(tick:number,flight:number,incoming:number){
 if(!(flight>0&&Math.abs(incoming)<5/120))return
 const duration=flight*120,over=Math.ceil(duration)-duration
 // At very short final steps the flight arc can round to its
 // previous sample. Identify that interval from the display clock
 // and interpolate it over the entire tick, including slow motion.
 const progress=tick-Math.floor(tick)
 const left=over-incoming*120
 // The preceding interval has left = 1 + (1 - progress).
 const final=incoming<=0&&progress>0&&left<1+.5*(1-progress)
 const u=final?4+progress:receivingTick(tick,incoming,over)+5
 if(!(u>0&&u<10))return
 const i=Math.floor(u)
 const at=(a:number[])=>mix(a[i],a[i+1],u-i)
 return {x:.001*mix(at(wristX),at(shortX),over),y:.001*mix(at(wristY),at(shortY),over)}
}
