import type {Vector3} from 'three'

// The rendered strap consists of straight spans. Store the change of
// the shared vertical and lateral profile across each span, once.
export const spans=20
const slope=Float64Array.from({length:spans},(_,i)=>
 spans*(Math.sin((i+1)*Math.PI/spans)-Math.sin(i*Math.PI/spans)))

export function leatherLength(x:number,y:number,z:number,bow:number,sag:number){
 const xx=x*x
 let sum=0
 for(let i=0;i<spans;i++){
  const rate=slope[i],dy=y-sag*rate,dz=z+bow*rate
  sum+=Math.sqrt(xx+dy*dy+dz*dz)
 }
 return sum/spans
}

// The visible length is a soft constraint. Near a taut line a tiny
// length change would otherwise cause a large change in sag. Round
// both limits in length space before inverting the curve. The search
// never moves the bit, grip or lateral neck guide.
function positive(x:number,shoulder:number){return .5*(x+Math.sqrt(x*x+shoulder*shoulder))}
export function hangingRein(a:Vector3,b:Vector3,bow:number,paid:number,maxDrop=.219,shoulder=.064){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
 let lo=.025,hi=maxDrop
 const min=leatherLength(x,y,z,bow,lo),max=leatherLength(x,y,z,bow,hi)
 const target=min+positive(paid-min,shoulder)-positive(paid-max,shoulder)
 for(let i=0;i<12;i++){
  const mid=(lo+hi)*.5
  if(leatherLength(x,y,z,bow,mid)<target)lo=mid
  else hi=mid
 }
 return (lo+hi)*.5
}

// At a quiet walk allow a deeper loop than in contact. The smaller
// rounding range lets the nod take up the slack without visibly stretching
// the strap. The rider shortens it again when collecting the walk.
export function walkingRein(a:Vector3,b:Vector3,bow:number,collection:number){
 return hangingRein(a,b,bow,1.084-.068*collection,.197-.047*collection,.008-.005*collection)
}

// A soft loop can continue moving after the bit and glove change
// direction. Send the impulse from the mouth towards the hand. Taper
// it at both ends and suppress travel as the leather straightens.
export function reinWave(t:number,seconds:number,sag:number,speed:number){
 if(sag<=.029||seconds<=-.05||seconds>=.52||t<=0||t>=1)return 0
 const fade=(x:number)=>{const u=Math.min(1,Math.max(0,x));return u*u*(3-2*u)}
 const time=seconds+.05-.043*t
 if(time<=0)return 0
 const slack=fade((sag-.029)/.081)
 const load=.45+.55*fade((speed-4.5)/4)
 const strength=slack*load*Math.sin(Math.PI*t)**2*Math.cos(Math.PI*t)*2.6
 const decay=fade(time/.066)*fade((.52-seconds)/.154)*Math.exp(-5*time)
 return .018*strength*decay*Math.sin(time*24)
}

// On a canter stride the knuckles follow the bit before the elbow
// reaches its limit. Allow a small amount of leather to fall slack
// between the two. The inside hand can still open independently.
export function canterLength(height:number,speed:number,collection:number,bend:number,side:number){
 return .958-.33*height+.012*Math.tanh((speed-6)/1.2)-.013*collection-.018*bend*side
}
export function followBit(bit:Vector3,hand:Vector3,bow:number,paid:number,weight:number){
 const x=bit.x-hand.x,y=bit.y-hand.y,z=bit.z-hand.z
 const demand=leatherLength(x,y,z,bow,.055)-paid
 const yieldBy=.090*weight*Math.tanh(demand/.087)
 // Keep steering independent of the longitudinal correction.
 const scale=yieldBy/Math.max(.2,Math.hypot(x,y))
 hand.x+=x*scale
 hand.y+=y*scale
}
