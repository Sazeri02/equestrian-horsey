import {angle} from './sim'
// Rendering lags the simulation by at most one sample. Decisions, timestamps,
// course indices and rail releases are never interpolated or written back.
const continuous=[0,1,2,4,9,10,11,12,13,14,16,17,18,32,33,34,35,36,37,38,39,
 48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63]
export class PoseBuffer{
 previous=new Float32Array(128)
 display=new Float32Array(128)
 constructor(){this.reset()}
 reset(){this.previous[0]=-2}
 sample(current:Float32Array,alpha:number){
  const p=this.previous,d=this.display
  if(p[0]+1!==current[0]||alpha>=1)return current
  const a=Math.max(0,alpha)
  d.set(current)
  for(const i of continuous)d[i]=p[i]+(current[i]-p[i])*a
  d[3]=p[3]+angle(current[3]-p[3])*a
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
