import type {Course} from '../content/courses'
import {clip} from './mesh'

// Positive offsets look to the rider's right. Turn the eyes first, then
// settle the helmet over the next line. No simulation inputs are changed.
export type Sight=[number,number,number,number,number]
export function newSight():Sight{return [0,0,0,0,0]}
const smooth=(x:number)=>{const t=clip(x);return t*t*(3-2*t)}
export function aim(c:Course,s:Float32Array){
 if(c.mode!==0&&c.mode!==3||s[25]<0||s[29]||s[4]<.5)return 0
 const g=c.g[s[24]]
 if(!g)return 0
 const dx=g.p[0]-s[1],dv=g.p[1]-s[2]
 const front=dx*Math.sin(s[3])+dv*Math.cos(s[3])
 const side=dx*Math.cos(s[3])-dv*Math.sin(s[3])
 const distance=Math.hypot(front,side)
 // A fence behind the shoulder can be on a rollback. Reacquire it as
 // the turn brings it back into the visual field. Fade through the post.
 const visible=smooth((front/Math.max(.01,distance)+.72)/.85)
 const look=Math.atan2(side,Math.max(2.4,front))
 return .49*Math.tanh(look*1.32)*visible*smooth((distance-1.4)/3.9)*smooth((s[4]-.5)/2.35)
}
export function trackSight(a:Sight,goal:number){
 a[3]=a[0];a[4]=a[2]
 const change=goal-a[0]
 a[0]+=clip(.221*change,-.048,.048)
 // A damped response at 120 Hz keeps the head moving across a quick
 // change of target. Keep eye and head motion independent of render rate.
 a[1]+=clip((a[0]-a[1])*.092,-.023,.023)
 a[2]+=clip((a[1]-a[2])*.081,-.016,.016)
}
