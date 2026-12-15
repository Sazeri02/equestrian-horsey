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
