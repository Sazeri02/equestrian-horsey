import {coursesAt,visit} from '../content/circuit'
import {linked,singles} from '../content/field'
import {Course,intro} from '../content/courses'
import {Result,Session,create,disciplines,programs} from './competition'
import {Mark,test,scoreMark} from '../content/tests'
import {Step,RideEvent,hash,supportedRevision} from './sim'
import {reduceSheet,eventKey} from './judging'
export type Ride={id:string,c:Course,horse:number,help:number,fatigue:number,start:number,version:number,hash:number,steps:Step[],events:RideEvent[],marks:Mark[],time:number,result:Result,ticks:number,follow:boolean,wide?:boolean,choreography?:number}
export type Disk={version:number,session?:Session,rides:Ride[],pacers?:Ride[],best:Record<string,number>}
export const fresh=():Disk=>({version:2,rides:[],best:{}})
const known=[intro,...singles,...linked,...disciplines.flatMap(d=>d.courses)]
const finite=(n:number,a=-1e7,b=1e7)=>Number.isFinite(n)&&n>=a&&n<=b
const int=(n:number,a=0,b=1e7)=>Number.isInteger(n)&&finite(n,a,b)
const text=(s:string,max=180)=>typeof s==='string'&&s.length<=max&&!/[<>&\0]/.test(s)
const validResult=(r:Result)=>r&&int(r.status,1,7)&&finite(r.score,0)&&finite(r.time,0)
function assert(valid:unknown,why:string):asserts valid {if(!valid)throw Error(why)}
function validSession(q:Session){
 const p=programs.find(row=>row.id===q.id)
 assert(p&&int(q.stage,0,p.stages.length)&&int(q.horse,0,2)&&int(q.seed,0,0xffffffff)&&
    typeof q.ended==='boolean'&&(q.ended||q.stage<p.stages.length)&&text(q.reason)&&finite(q.fatigue,0,1),'Incompatible championship')
 const draw=create(q.id,q.horse,q.seed)
 assert(Array.isArray(q.field)&&q.field.length===draw.field.length&&Array.isArray(q.teams)&&q.teams.length<=18,'Missing start list')
 for(const [j,r] of q.field.entries()){
  const ref=draw.field[j]
  assert(r&&r.player===ref.player&&r.name===ref.name&&r.team===ref.team&&r.bib===ref.bib&&r.risk===ref.risk&&
   Array.isArray(r.results)&&r.results.length<=q.stage&&r.results.every(validResult)&&typeof r.out==='boolean'&&finite(r.total,0),'Incompatible entry')
  assert(r.out||r.results.length===q.stage,'Missing previous result')
 }
 for(const t of q.teams){
  const members=q.field.filter(r=>r.team===t.team).map(r=>r.name)
  assert(members.length&&finite(t.total,0)&&Array.isArray(t.names)&&Array.isArray(t.drop)&&
   t.names.length+t.drop.length===members.length&&[...t.names,...t.drop].every(name=>members.includes(name)),'Incompatible team')
 }
}
// JS engines can round trigonometry differently in the last digits.
// Check the original save against its own digest, then compare every
// competition gate at the precision consumed by the simulation. Require
// exact gameplay settings and restore local metadata and the local hash.
function sameGates(c:Course,saved:Course){
 const number=(a:number,b:number)=>Number.isFinite(b)&&Math.abs(a-b)<1e-9&&Math.fround(a)===Math.fround(b)
 return c.id===saved.id&&c.mode===saved.mode&&c.limit===saved.limit&&
  Array.isArray(saved.g)&&saved.g.length===c.g.length&&c.g.every((g,i)=>{
   const v=saved.g[i]
   return v&&v.k===g.k&&v.style===g.style&&v.num===g.num&&v.part===g.part&&v.alt===g.alt&&
    g.h===v.h&&g.w===v.w&&g.l===v.l&&
    [0,1].every(j=>number(g.p[j],v.p[j])&&number(g.d[j],v.d[j]))
  })
}
function validateRide(r:Ride){
 let c=(r.c.circuit?coursesAt(r.c.circuit.site):known).find(q=>q.id===r.c.id)
 assert(c&&(r.version===4||supportedRevision(r.version))&&r.hash===hash(r.c)&&sameGates(c,r.c),'Ride version or course mismatch')
 if(r.c.circuit){
  const {site,mount,sand}=r.c.circuit
  assert(mount%3===r.horse,"Grand Prix horse mismatch")
  c=visit(c,site,mount,sand,r.c.circuit.floodlights)
 }
 // Restore authoritative dimensions, title, spawn and centreline from local content.
 assert(text(r.id,50)&&int(r.horse,0,2)&&int(r.help,0,2)&&int(r.start,0,4)&&finite(r.fatigue,0,1)&&
  int(r.ticks,1,500000)&&typeof r.follow==='boolean'&&(r.wide===undefined||typeof r.wide==='boolean')&&validResult(r.result),'Invalid ride')
 assert(Array.isArray(r.steps)&&r.steps.length>0&&r.steps.length<=r.ticks&&r.steps[0].tick===1,'Missing inputs')
 let prev=0
 for(const step of r.steps){
  const v=step.input
  assert(int(step.tick,prev+1,r.ticks)&&Array.isArray(v)&&v.length===8&&v.every(x=>finite(x,-5,255))&&
   int(v[5],0,255)&&int(v[6],0,2)&&int(v[7],-5,8)&&v.slice(0,5).every(x=>finite(x,-2,2)),'Broken input stream')
  prev=step.tick
 }
 assert(Array.isArray(r.events)&&r.events.length<=r.ticks*24&&Array.isArray(r.marks),'Missing decisions')
 for(const e of r.events){
  assert(int(e.tick,1,r.ticks)&&int(e.index,-1,c.g.length)&&int(e.type,2,19)&&finite(e.value)&&int(e.limb,-1,3)&&int(e.plane,-1,1)&&
   (!e.id||e.id===eventKey(e))&&(e.status===undefined||int(e.status,1,7))&&(e.elapsed===undefined||finite(e.elapsed,0)),'Inconsistent decision')
  assert(e.workload===undefined||finite(e.workload,0,1),'Invalid workload')
  if(e.approach)assert(Array.isArray(e.approach)&&e.approach.length===7&&e.approach.every(x=>finite(x)),'Invalid approach')
 }
 assert(r.choreography===undefined||int(r.choreography,1,2),'Unsupported movement sheet')
 const sheet=c.mode===1?test(c.id,r.choreography??1):[]
 assert(r.marks.length<=sheet.length,'Invalid marks')
 for(let i=0;i<r.marks.length;i++){
  const mark=r.marks[i]
  assert(int(mark.tick,1,r.ticks)&&Array.isArray(mark.metrics)&&mark.metrics.length===6&&mark.metrics.every(x=>finite(x,-1,2)),'Invalid mark')
  const expected=scoreMark(sheet[i],mark.metrics,mark.tick,mark.reason==='Omitted',c.id==='music')
  assert(expected.name===mark.name&&expected.reason===mark.reason&&expected.coef===mark.coef&&Math.abs(expected.mark-mark.mark)<.0001,'Inconsistent sheet')
 }
 const summary=reduceSheet(r.events,r.marks,c.mode===1)
 if(r.events.at(-1)?.elapsed!==undefined){
  assert(summary.result.status===r.result.status&&Math.abs(summary.result.time-r.result.time)<.001&&
    Math.abs(summary.result.score-r.result.score)<.0001,'Inconsistent total')
 }
 return {...r,c,hash:hash(c),events:summary.events}
}
export function checked(x:Disk){
 assert(x&&[1,2].includes(x.version)&&Array.isArray(x.rides),'Unrecognized save')
 if(x.version===1)x={...fresh(),...x,version:2}
 assert(x.rides.length<=16&&x.best&&typeof x.best==='object'&&!Array.isArray(x.best)&&
  Object.entries(x.best).every(([key,value])=>/^[a-z0-9]+-[0-2]-[01]$/.test(key)&&finite(value,-101,1e9)),'Broken archive')
 if(x.session)validSession(x.session)
 const pacers=x.pacers??[]
 assert(Array.isArray(pacers)&&pacers.length<=singles.length+linked.length+1&&new Set(pacers.map(r=>r.c.id)).size===pacers.length,'Invalid ghost archive')
 return {version:2,rides:x.rides.map(validateRide),pacers:pacers.map(validateRide),best:x.best,session:x.session}
}
let db:IDBDatabase|undefined
export async function openVault(){
 db=await new Promise<IDBDatabase>((resolve,reject)=>{
  let q=indexedDB.open('stride_athens',2)
  q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('progress'))q.result.createObjectStore('progress')}
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 })
 let tx=db.transaction('progress'),store=tx.objectStore('progress')
 const read=(name:string)=>new Promise<Disk>((resolve,reject)=>{let q=store.get(name);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})
 let [a,b]=await Promise.all([read('now'),read('last')])
 if(!a&&!b)return fresh()
 try{return checked(a)}catch{return checked(b)}
}
export function save(x:Disk){
 return new Promise<void>((resolve,reject)=>{
  if(!db){reject();return}
  const tx=db.transaction('progress','readwrite'),store=tx.objectStore('progress'),r=store.get('now')
  r.onsuccess=()=>{if(r.result){try{checked(r.result);store.put(r.result,'last')}catch{}}store.put(x,'now')}
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)
 })
}
