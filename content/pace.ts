import {len,type Course,type P} from './courses'

export const challenge=(c:Course)=>c.id.startsWith('challenge')
export const enum Pace{Cruise,Extend,Settle,Obstacle}
const cache=new WeakMap<P[],Uint8Array>()
// Leave thirteen metres to get the canter back before a bend or final
// approach. Measure along the ridden track to avoid adjacent crossings.
export function paceSections(c:Course,path=c.route){
 const prior=cache.get(path)
 if(prior)return prior
 const distances=new Float64Array(path.length)
 const zones=new Uint8Array(path.length)
 for(let i=1;i<path.length;i++)distances[i]=distances[i-1]+len(path[i],path[i-1])
 for(let j=1;j<path.length-1;j++){
  const [x,y]=path[j],a=path[j-1],b=path[j+1]
  const bend=Math.abs((x-a[0])*(b[1]-y)-(y-a[1])*(b[0]-x))
  if(bend>.0001||c.g.some(g=>g.k&&len(g.p,path[j])<4))zones[j]=Pace.Obstacle
 }
 for(let i=0;i<path.length-1;){
  if(zones[i]===Pace.Obstacle){i++;continue}
  const start=i
  while(i<path.length-1&&zones[i]===Pace.Cruise)i++
  if(distances[i]-distances[start]<=22)continue
  for(let j=start;j<i;j++){
   const left=distances[i]-distances[j]
   if(left>=13)zones[j]=Pace.Extend
   else if(left>=5)zones[j]=Pace.Settle
  }
 }
 cache.set(path,zones)
 return zones
}

// Clear-round targets in seconds, indexed by venue and build. The
// official time allowed stays the same for all six horses.
const gold=[
 [153,144,163],[155,145,164],[141,132,150],[155,145,165],[141,132,149],
 [139,130,148],[146,137,155],[144,135,153],[152,143,162],[136,128,144]
]
export function goldTime(c:Course,horse:number){
 return gold[Number(c.id.slice('challenge'.length))][horse]
}
