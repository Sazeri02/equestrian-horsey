// Local counter-rotation keeps the bearing edge pointing along the
// heading at touchdown. Update at the riding clock, even on skipped
// frames. Let the unloaded leg realign over the next 100 ms.
export type Plant={angle:number[],before:number[],release:number[]}
export function newPlant():Plant{
 return {angle:[0,0,0,0],before:[0,0,0,0],release:[0,0,0,0]}
}
export function plantStep(p:Plant,oldMask:number,mask:number,turn:number){
 for(let i=0;i<4;i++){
  const bit=1<<i
  const a=p.before[i]=p.angle[i]
  if(mask&bit){
   // An abnormally long support in a pivot may exceed the
   // available joint travel. Allow the shoe to turn at the limit.
   p.angle[i]=oldMask&bit?Math.max(-.26,Math.min(.26,a+turn)):0
   p.release[i]=0
  }else if(a){
   const n=++p.release[i]
   const weight=(k:number)=>1-k*k*(36-2*k)/1728
   p.angle[i]=n>=12?0:a*weight(n)/weight(n-1)
  }
 }
}
export function plantAt(p:Plant,lag:number){
 return p.angle.map((a,i)=>a+(p.before[i]-a)*lag)
}
