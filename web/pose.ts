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
  // Gait splice and landing can intentionally reset phase.
  if(current[6]===p[6]&&current[8]===p[8]&&(current[19]<0)===(p[19]<0)){
   let phase=current[7]-p[7]
   phase-=Math.round(phase)
   d[7]=(p[7]+phase*a+1)%1
  }
  if(p[19]>=0&&current[19]>=0)d[19]=p[19]+(current[19]-p[19])*a
  return d
 }
}
