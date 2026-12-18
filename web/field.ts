import {Course,progressAt} from '../content/courses'
import {segment,stationIndex} from '../content/field'
import type {Ride,Disk} from './vault'
import {Run} from './run'
import {empty} from './sim'
import {timed} from './judging'

export function splitSheet(r:Ride){
 const c=r.c
 const rows:{name:string,first:number,last:number,tick:number,elapsed:number,duration:number,pace:number,metres:number,load?:number,wide:number[],stops:number[],penalty:number}[]=[]
 let start=r.events.find(e=>e.type===2)?.value
 if(c.mode!==2||start===undefined)return rows
 let lastTime=0,lastPosition=0,penalty=0,wide:number[]=[],stops:number[]=[],first=0
 const final=c.g.at(-2)!.num
 for(const e of r.events){
  const g=c.g[e.index]
  if(e.type===7||e.type===8){
   penalty+=e.value
   if(e.type===7)stops.push(g.num)
  }
  if(e.type!==4)continue
  if(!first)first=g.num
  if(g.alt)wide.push(g.num)
  const section=segment(g.num)
  if(g.num!==section.b&&g.num!==final)continue
  const finish=g.num===final&&r.result.status===1
  const position=finish?c.len:progressAt(c,stationIndex(c,g))*c.len
  const elapsed=finish?r.result.time:(e.tick-start)/120
  const duration=elapsed-lastTime,metres=position-lastPosition
  if(duration<=0||metres<=0)continue
  rows.push({name:section.name,first,last:g.num,tick:e.tick,elapsed,duration,pace:60*metres/duration,metres,load:e.workload,wide,stops,penalty})
  lastTime=elapsed;lastPosition=position;wide=[];stops=[];first=0;penalty=0
 }
 return rows
}
export function legalReference(r:Ride,c:Course){
 if(![5,6,7,8,9,10,11,12,13,14,15,16,17,18].includes(r.version)||c.mode!==2||r.c.id!==c.id||r.result.status!==1||r.result.time<=0||r.events.at(-1)?.type!==9)return false
 const expected=c.g.filter(g=>g.k&&!g.alt),passed=r.events.filter(e=>e.type===4)
 return expected.length===passed.length&&expected.every((g,i)=>g.num===c.g[passed[i].index]?.num)&&r.events.some(e=>e.type===2)
}
export function fastest(c:Course,rides:Ride[]){
 return rides.filter(r=>legalReference(r,c)).sort((a,b)=>a.result.score-b.result.score||timed(a.result.time)-timed(b.result.time))[0]
}
export function personal(d:Disk,c:Course){
 return fastest(c,[...(d.pacers||[]),...d.rides])
}
export function keepBest(d:Disk,r:Ride){
 if(!legalReference(r,r.c))return
 const best=personal(d,r.c)??r
 d.pacers=[fastest(r.c,[best,r]),...(d.pacers||[]).filter(q=>q.c.id!==r.c.id)]
}
// Reconstruct only the player's own legal round. The second simulation
// has its own memory, no input path, no audio and no judging callbacks.
export class Ghost{
 run:Run
 start:number
 constructor(core:WebAssembly.Module,public record:Ride){
  if(!legalReference(record,record.c))throw Error('No compatible ghost')
  this.run=new Run(core,record.c,record.horse,record.help,record.fatigue,record.start,record)
  this.start=record.events.find(e=>e.type===2)!.value
 }
 at(elapsed:number){
  if(elapsed<0||elapsed>this.record.result.time)return
  const t=Math.min(this.record.ticks,Math.round(this.start+elapsed*120)),r=this.run
  if(r.s[0]>t)r.seek(t)
  while(r.s[0]<t&&!r.finished)r.step(empty())
  return r.s
 }
}
