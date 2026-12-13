import {angle} from './sim'
import {clip} from './mesh'

// Exact solution for a critically damped spring with a goal that travels
// linearly between samples. Run in ride time, including slow replay.
class Spring{
 x=0;v=0;goal=0
 track(goal:number,dt:number,w:number){
  if(dt<=0){this.v=0;return this.x=this.goal=goal}
  const rate=(goal-this.goal)/dt,lag=this.x-this.goal+2*rate/w
  const b=this.v-rate+w*lag,e=Math.exp(-w*dt)
  this.goal=goal
  this.v=rate+(b-w*(lag+b*dt))*e
  return this.x=goal-2*rate/w+(lag+b*dt)*e
 }
}
export function pursuit(){
 const heading=new Spring(),corner=new Spring(),rise=new Spring(),distance=new Spring()
 let last=-1
 return (s:Float32Array,reset:boolean,comfort:boolean,aspect:number)=>{
  const t=s[0]/120,delta=t-last
  const dt=reset||comfort||delta<0||delta>.55||last<0?0:delta
  if(delta===0&&!reset&&!comfort)return sample(aspect)
  last=t
  const turn=comfort?0:Math.tanh(s[32]*2.1)*clip(s[4]/4)
  heading.track(dt?heading.goal+angle(s[3]-heading.goal):s[3],dt,7.1+2.3*Math.abs(turn))
  // Show space on the inside of the turn. Only use actual steering.
  corner.track(turn,dt,10.8)
  // Isolate the camera from the pelvis and keep the landing visible.
  rise.track(s[17]*(comfort?.35:.18),dt,14)
  distance.track(comfort?0:clip((s[4]-2)/4),dt,9)
  return sample(aspect)
 }
 function sample(aspect:number){
  return {yaw:heading.x,look:corner.x*Math.min(aspect,1.86)*.81,h:rise.x,inset:.27*distance.x}
 }
}
