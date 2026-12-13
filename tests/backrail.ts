import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {schooling} from '../content/courses'
const module=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const load=(name:string)=>JSON.parse(readFileSync('tests/traces/'+name+'.json','utf8'))
const ticks=[1088,1192,1240,1268,1272,1284,1296,1304,1308,1328,1348,1372]
function ride(name:string,request?:number){
 const trace=load(name);trace.c=schooling
 if(request!==undefined)for(const step of trace.steps){
  if(step.tick===1086||step.tick===1087)step.tick+=request-1086
 }
 const run=new Run(module,schooling,0,trace.help,0,0,trace)
 const frames=[],events=[] as any[]
 let from=0
 const s=run.s
 for(let i=1;i<=1428;i++){
  if(i===request)from=s[21]
  run.step(empty(),e=>{if(e.index===2&&[3,5,6,7].includes(e.type))events.push(e)})
  assert.equal(s[0],i,'Stopped early at '+i)
  if(ticks.includes(i))frames.push({tick:i,score:run.score,height:s[49],x:s[48],lift:s[17],hindSupport:!!(s[15]&1),released:s[66],clock:s[26]})
 }
 const at=(kind:number)=>events.find(e=>e.type===kind)
 return {from,request,events,frames,score:run.score,start:at(3)?.tick,takeoff:at(3)?.value,touch:at(5)?.tick,penalty:at(6)?.tick,stop:at(7)?.tick}
}
const guided=ride('school'),early=ride('contact',1086),timed=ride('contact',1146)
assert.equal(guided.score,0)
assert.equal(early.score,4)
assert.equal(timed.score,0)
for(const r of [guided,early,timed]){
 assert.equal(r.start,1193)
 assert.equal(r.takeoff,guided.takeoff)
}
assert.equal(early.touch,1271)
assert.equal(early.penalty,1306)
assert.equal(early.events.find(e=>e.type===5)?.limb,0)
assert.equal(early.events.find(e=>e.type===5)?.plane,1)
assert.equal(early.frames.find(e=>e.tick===1304)?.score,0)
assert.equal(early.frames.find(e=>e.tick===1308)?.score,4)
assert.equal(timed.touch,undefined)
for(const [i,r] of early.frames.entries()){
 assert.deepEqual([r.clock,r.lift],[timed.frames[i].clock,timed.frames[i].lift])
}
const sweep=[]
for(let tick=1080;tick<=1190;tick+=2){
 const r=ride('contact',tick)
 assert.equal(r.start,1193)
 assert.equal(r.takeoff,guided.takeoff)
 sweep.push({tick,from:r.from,score:r.score,touch:r.touch})
}
const summarize=(s:typeof sweep)=>[s.length,s[0]?.tick,s.at(-1)?.tick,s[0]?.from,s.at(-1)?.from]
console.log('Club second request, tick and last displayed distance (m)',[early.request,early.from],[timed.request,timed.from])
console.log('Takeoff and remaining metres',guided.start,guided.takeoff)
for(const key of ['drop','rattle','clear']){
 const a=sweep.filter(r=>key==='drop'?r.score>0:key==='rattle'?r.touch&&r.score===0:!r.touch)
 console.log(key,'count, first and last tick, distances',summarize(a))
}
const report={ticks,guided,early,timed,sweep}
mkdirSync('../review',{recursive:true})
writeFileSync('../review/backrail.json',JSON.stringify(report,null,2))
if(process.env.FRAMES)for(const tick of ticks)for(const [j,name] of ['clear','early'].entries()){
 const number=(tick-1072)/4+j*90
 copyFileSync(join(process.env.FRAMES,String(number).padStart(4,'0')+'.jpg'),'../review/rail-'+name+'-'+tick+'.jpg')
}
console.log('Matched 12 positions with identical clocks and lift. First contact 1271, four faults at 1306.')
