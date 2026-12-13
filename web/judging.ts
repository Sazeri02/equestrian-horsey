// Game rules 04. Exact timing and contact classification come from the 120 Hz engine.
// This reducer is the sole source of the submitted score, including on reload.
import type {RideEvent} from './sim'
import type {Result} from './competition'
import {pct,type Mark} from '../content/tests'

export const eventKey=(e:RideEvent)=>[e.tick,e.type,e.index,e.limb,e.plane].join('-')
export const timed=(v:number)=>Math.round(v*100)
export const point=(v:number)=>Math.round(10*v)/10
export const overTime=(seconds:number,allow:number,mode:number)=>{
 const excess=Math.max(0,timed(seconds)-timed(allow))
 return mode===2?point(.4*Math.ceil(excess/100)):Math.ceil(excess/(mode===3?100:400))
}
export type RoundSheet={result:Result,efforts:number,refusals:number,obstacle:number,timeFaults:number,start:number,events:RideEvent[]}
export function reduceSheet(log:readonly RideEvent[],marks:Mark[],dress=false):RoundSheet{
 let obstacle=0,timeFaults=0,start=-1,efforts=0,refusals=0,lastTick=-1
 const seen=new Set<string>(),events:RideEvent[]=[]
 const result={status:0,score:0,time:0}
 for(const evt of log){
  const id=eventKey(evt)
  if(seen.has(id))continue
  if(evt.tick<lastTick||result.status)throw Error('Events after the decision or out of order')
  seen.add(id);lastTick=evt.tick;events.push(evt)
  switch(evt.type){
   case 2:if(start<0)start=evt.value;break
   case 4:efforts++;break
   case 7:refusals++;obstacle+=evt.value;break
   case 6:case 8:obstacle+=evt.value;break
   case 10:timeFaults=evt.value;break
   case 9:case 11:case 17:case 18:case 19:
    result.status=evt.status??(evt.type===11?2:evt.type===17?6:evt.type===18?7:1)
    result.time=evt.elapsed??(start<0?0:(evt.tick-start)/120)
    break
  }
 }
 result.score=dress?pct(marks):point(obstacle+timeFaults)
 return {events,efforts,refusals,start,obstacle,timeFaults:point(timeFaults),result}
}
