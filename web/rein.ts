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
const shoulder=.064
function positive(x:number){return .5*(x+Math.sqrt(x*x+shoulder*shoulder))}
export function hangingRein(a:Vector3,b:Vector3,bow:number,paid:number,maxDrop=.219){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
 let lo=.025,hi=maxDrop
 const min=leatherLength(x,y,z,bow,lo),max=leatherLength(x,y,z,bow,hi)
 const target=min+positive(paid-min)-positive(paid-max)
 for(let i=0;i<12;i++){
  const mid=(lo+hi)*.5
  if(leatherLength(x,y,z,bow,mid)<target)lo=mid
  else hi=mid
 }
 return (lo+hi)*.5
}
