import type {Course} from '../content/courses'
import {clip} from './mesh'

// Three-quarter view of the horse. Use the same boom on every side of a
// combination, even when seeking directly into a stride. Lift gradually
// before the end rail instead of snapping up at the edge of the arena.
export const boom={ahead:3.82,side:-3.9,focus:.42}
export function lensHeight(x:number,z:number,jump:number){
 const t=clip(1-Math.min(44.7-Math.abs(x),59.6-Math.abs(z))/6)
 const lift=2.88+.4*jump
 return lift+Math.max(0,3.69-lift)*t*t*(3-2*t)
}
export function portraitAngle(aspect:number,bottomInset:number){
 const tangent=Math.max(.334/(1-bottomInset),.344/aspect)
 return 2*Math.atan(tangent)*180/Math.PI
}
export const portraitFocus=(jump:number)=>1.33+.65*jump

// Rise past the palms at open water. Drive the transition by distance
// to the pool so a direct seek and a moving replay use the same shot.
export function waterLift(c:Course,x:number,z:number){
 if(c.circuit?.site||c.mode!==0&&c.mode!==3)return 0
 let lift=0
 for(const g of c.g)if(g.k===2){
  const dx=x-g.p[0]-.5*g.l*g.d[0],dv=-z-g.p[1]-.5*g.l*g.d[1]
  const t=clip((14-Math.hypot(dx,dv))/9)
  lift=Math.max(lift,t*t*(3-2*t))
 }
 return .88*lift
}
