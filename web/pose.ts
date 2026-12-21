import {angle} from './sim'
// Rendering lags the simulation by at most one sample. Decisions, timestamps,
// course indices and rail releases are never interpolated or written back.
const continuous=[0,1,2,4,9,10,11,12,13,14,16,17,18,32,33,34,35,36,37,38,39,
 48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63]
type DisplaySample=Float32Array & {foreAdvance?:number,fieldPush?:number}

// At a flying change both free forefeet nearly stop in world space
// for one tick while swapping their order. Carry the pair through
// that missing step, then let the new swing catch up. A normal stride
// starts with the leading forefoot behind its partner.
export function foreCarry(s:DisplaySample){
 if(s.foreAdvance!==undefined)return s.foreAdvance
 if(s[19]>=0||s[6]<3||s[7]>=.15||(s[15]&10)||s[10]<=0)return 0
 const crossed=(s[60]-s[52])*s[8]
 if(crossed<=0)return 0
 const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)}
 const free=smooth((Math.min(s[53],s[61])-.06)/.06)
 // Unloaded toes advance at about 1.7 times body speed on this beat.
 // Return to the normal trajectory over the following 7–8 ticks.
 const fade=1-smooth(s[7]*120/(7.5*s[10]))
 // Do not advance into a committed launch. The tuck takes over there.
 const room=1-smooth((s[36]-.83)/.12)
 return Math.min(.096,1.69*s[4]/120)*free*fade*room*smooth(crossed/.23)
}
// The preparation ramp is 1 - .75 d² + .25 d³, where d measures
// approach travel in metres to the takeoff threshold. Recover the tick
// that can cross it. Round each fixed sample before interpolating,
// including approaches within a fraction of a millisecond of a tick.
export function fieldPush(s:DisplaySample){
 if(s.fieldPush!==undefined)return s.fieldPush
 if(s[36]<.79||s[4]<4||s[23]<=0)return -5
 const r=Math.sqrt(Math.max(0,1-s[36])/.75)
 let left=r
 for(let i=0;i<4;i++)left=r/Math.sqrt(1-left/3)
 return -Math.min(5,1+Math.floor(left*120/s[4]))
}

export class PoseBuffer{
 previous=new Float32Array(128)
 display:DisplaySample=new Float32Array(128)
 constructor(){this.reset()}
 reset(){this.previous[0]=-2}
 sample(current:Float32Array,alpha:number){
  const p=this.previous,d=this.display
  if(p[0]+1!==current[0]||alpha>=1)return current
  const a=Math.max(0,alpha)
  d.set(current)
  for(const i of continuous)d[i]=p[i]+(current[i]-p[i])*a
  // Sample the two corrected endpoints. The sign of the lead changes
  // inside this interval, so deriving carry from that sign would pop.
  // Keep the locomotion coordinates intact for other consumers.
  d.foreAdvance=(1-a)*foreCarry(p)+a*foreCarry(current)
  d[3]=p[3]+angle(current[3]-p[3])*a
  // The phase resets in flight. Carry only the prepared approach
  // through the ground interval. Clear the optional field on reuse.
  d.fieldPush=current[40]===2&&p[19]<0&&current[19]<0?
   fieldPush(p)*(1-a)+fieldPush(current)*a:undefined
  // The last approach pose is the start of the first flight interval.
  // Preserve its preparation as the hand target rolls forward. The
  // previous negative arc is a sentinel, so begin at zero instead.
  const launch=p[19]<0&&current[19]>=0
  if(launch){d[19]=current[19]*a;d[36]=p[36]}
  // Stay in flight through the last partial interval. The contact
  // pose has a new canter phase and a negative arc sentinel. Neither
  // applies until the actual landing sample, returned above at a=1.
  if(p[19]>=0&&current[19]<0){
   d[19]=p[19]+(1-p[19])*a
   d[7]=p[7]
  }
  // A flying change or a transition between canter and gallop can
  // continue the stride. Check for exactly one step at the current
  // cadence. Takeoff, landing and deliberate phase resets stay separate.
  let phase=current[7]-p[7]
  phase-=Math.round(phase)
  const change=current[8]!==p[8]
  const sameStride=current[6]===p[6]&&!change&&(current[19]<0)===(p[19]<0)
  const flowing=current[19]<0&&p[19]<0&&current[6]>=3&&p[6]>=3&&
   (!change||current[7]<p[7])&&Math.abs(phase-current[10]/120)<1e-6
  if(launch||sameStride||flowing){
   d[7]=(p[7]+phase*a+1)%1
   if(flowing&&change&&p[7]+phase*a<1)d[8]=p[8]
  }
  if(p[19]>=0&&current[19]>=0)d[19]=p[19]+(current[19]-p[19])*a
  return d
 }
}
