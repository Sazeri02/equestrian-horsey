import {fieldPush} from './pose'
import type {Gate} from '../content/courses'
import {receivingTick} from './back'
import {ramp} from './grip'

// The integral of a change in slope spread evenly across both sides
// of contact. Velocity is continuous at both ends. In ticks so a
// fractional last interval can share the impulse with its neighbours.
const soften=(tick:number,half:number)=>half/480*Math.max(0,1-Math.abs(tick)/half)**2

export function fieldLoad(s:Float32Array,contact:number,prepared:number,g?:Gate){
 const flight=s[43],air=s[19]>=0
 if(air&&flight<=0)return
 if(flight>0&&Math.abs(contact)<.061){
  const ticks=120*flight,over=Math.ceil(ticks)-ticks
  const t=receivingTick(s[0],contact,over)
  if(t<=-6||t>=5)return
  // A last partial tick stops the ballistic reference. Split the
  // vertical and angular velocity changes in that same proportion.
  // The two smaller fitted terms account for the preloaded shoulder
  // and the return of the first supporting stride, in m/s and rad/s.
  const cushion=(1-over)*soften(t,5)+over*soften(t+1,5)
  const place=soften(t+1,5),stride=soften(t-1,4)
  return {
   takingOff:false,seat:0,drive:0,
   height:4.905*flight*cushion-.94*stride-.46*place,
   angle:-.296*2*Math.PI/flight*cushion-.48*stride-.66*place
  }
 }
 const drive=ramp(prepared,.68,.98)
 if(!drive)return
 let t=s[19]*120*flight-1,time=flight
 if(!air){
  if(!g||s[36]<.79||s[4]<=4.03||s[23]<=1/120||s[25]<0)return
  const align=Math.sin(s[3])*g.d[0]+Math.cos(s[3])*g.d[1]
  if(align<=.775||Math.abs(s[22])>=g.w*.5-.17)return
  // Use the same obstacle-dependent free-flight duration as launch().
  time=g.k===6?.87+.03*g.l:Math.max(.78,.79+.208*(g.h-.8)+.041*g.l)
  t=fieldPush(s)
 }
 const push=drive*soften(t,5)
 if(!push)return
 // The first tick holds the trunk while the gravity arc has already
 // risen. The rider absorbs 40 percent of stride bob in the hip.
 const seat=drive*.4*4.905*time/120*Math.max(0,1-Math.abs(t)/3)**2
 return {takingOff:true,seat,drive,height:(4.905*time-.7)*push,angle:.296*2*Math.PI/time*push}
}
