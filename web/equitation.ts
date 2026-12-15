import {Vector3,Matrix4} from 'three'
import {V,clip} from './mesh'

// Express lateral balance in the pair's local axes. In this frame a
// positive X rotation inclines the dorsal line to the right (+Z).
export function balance(speed:number,turn:number,crossfall:number,air:number,collection:number){
 const demand=speed*turn/9.81
 const onGround=1-.86*air
 const bend=Math.tanh(turn*1.38)*(.68+.32*clip(speed/4))*onGround
 // Transfer more of the required centripetal lean to the barrel at
 // canter. Keep walk and trot supple and limit roll as speed rises.
 const u=clip((speed-3.5)/2.42),canter=u*u*(3-2*u)
 const load=(.17+.06*canter)*Math.tanh((2.65-.30*canter)*demand)*(1-.16*collection)*onGround
 const ground=crossfall*(.63-.27*clip(speed/6))*onGround
 const roll=load+ground
 const pivot=.52
 const matrix=new Matrix4().makeRotationX(roll)
 matrix.setPosition(0,pivot*(1-Math.cos(roll)),-pivot*Math.sin(roll))
 return {roll,matrix,bend,neckYaw:-.142*bend,shoulder:load*.44+ground*.16}
}

// Solve the circle where two spheres intersect. Choose the point on
// that circle nearest the knee or elbow guide in the moving saddle
// frame. Limit sideways excursion smoothly as flexion runs out.
export function bendJoint(a:Vector3,b:Vector3,upper:number,lower:number,sign:number,guide:Vector3,lateral:Vector3){
 const axis=b.clone().sub(a)
 const d=Math.max(1e-8,axis.length())
 axis.multiplyScalar(1/d)
 const along=(upper*upper-lower*lower+d*d)/(2*d)
 const radius=Math.sqrt(Math.max(0,upper*upper-along*along))
 const centre=a.clone().addScaledVector(axis,along)
 const normal=lateral.clone().addScaledVector(axis,-axis.dot(lateral))
 const span=normal.length()
 if(span<1e-7)return centre.addScaledVector(V(1,0,0),sign*radius)
 normal.multiplyScalar(1/span)
 const sagittal=V().crossVectors(normal,axis)
 const offset=guide.clone().sub(centre).dot(lateral)/span
 const ratio=offset/Math.max(1e-8,radius)
 const weight=Math.abs(ratio)
 const side=weight<=.62?ratio:Math.sign(ratio)*(.62+.27*Math.tanh((weight-.62)/.27))
 return centre.addScaledVector(normal,radius*side).addScaledVector(sagittal,sign*radius*Math.sqrt(1-side*side))
}

// Keep a small amount of flexion at full stretch without a hard stop.
export function reach(origin:Vector3,target:Vector3,maximum:number,transition:number){
 const ray=target.clone().sub(origin),length=ray.length(),start=maximum-transition
 if(length>start)target.copy(origin).addScaledVector(ray,(maximum-transition*Math.exp((start-length)/transition))/length)
 return target
}

// Ride the bend with the inside calf at the girth and the outside
// boot a little behind. Let the inside hand open away from the neck.
// A soft onset gives both sides the same zero slope at straight ahead.
export function turnAids(side:number,bend:number,contact:number){
 const cue=side*bend
 const weight=clip(contact)*cue*cue/Math.sqrt(cue*cue+.056)
 const open=cue>0?weight:0,support=cue<0?weight:0
 return {
  handOut:.052*open,
  handUp:.013*open,
  handForward:.012*open-.009*support,
  heelForward:.009*open-.071*support
 }
}
