// Sections 1, 25–27. Ask for the same lead and shortening, then vary the
// timing of a single Club request. No physical state or position writes.
import {readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {empty} from '../web/sim'
import {Run} from '../web/run'
import {breathing} from '../web/coat'
import {schooling} from '../content/courses'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const [name,ask] of [['balanced',5.4],['deep',2.25],['late',2.2]] as const){
 const ride=new Run(wasm,schooling,0,1),s=ride.s
 ride.follow=true
 let last=0,stride=0,collected=0,phase=0,exhales=0,cycles=0,air=0
 const beats:number[]=[],gaits=new Set<number>()
 for(let k=0;k<7200&&!ride.finished;k++){
  const c=empty()
  c[6]=1
  if([0,152,345].includes(k))c[5]=1
  if(s[20]===1&&s[21]<13&&s[21]>9)c[2]=-.68
  if(s[20]>0&&s[21]<(s[20]===1?ask:5.4)&&last!==s[20]){c[5]|=8;last=s[20]}
  if(name==='late'&&k===784)c[5]|=8
  ride.step(c,e=>{if(e.type===1)beats.push(e.tick)})
  if(s[20]===1&&s[21]<17&&s[21]>15)stride=s[9]
  if(s[20]===1&&s[21]<10&&s[21]>9)collected=s[9]
  gaits.add(s[6])
  const next=breathing(s[0]/120,s[7],s[4])
  if(k>=500&&k<750){
   assert.ok(s[4]>4.6&&s[8]===1,'Right canter lost before the approach')
   if(s[7]<phase)cycles++
   if(air>=.35&&next<.35)exhales++
  }
  phase=s[7];air=next
  if(name==='late'&&s[0]>=950)break
 }
 assert.deepEqual([...gaits],[0,1,2,3])
 assert.ok(collected<stride-.5,'Shortening did not reduce stride')
 assert.ok(cycles>=3&&Math.abs(cycles-exhales)<=1,'Breathing drifted relative to canter')
 const record=ride.finish(name==='late'?6:0),events=record.events
 const up=events.find(e=>e.type===3)
 const fall=events.find(e=>e.type===7)
 if(name==='late'){
  assert.equal(up,undefined,'A missing request must stop the horse')
  assert.equal(fall?.tick,784)
  assert.equal(record.steps.find(q=>q.input[5]&8)?.tick,785)
  assert.equal(fall?.value,4)
  assert.equal(s[4],0,'A refusal must halt')
 }else{
  assert.equal(up?.tick,name==='deep'?784:781)
  const feet=beats.filter(t=>t>=up!.tick&&t<=up!.tick+94)
  assert.deepEqual(feet.map(t=>t-up!.tick),[87,94],'Hoofbeat in flight or missing landing beat')
  assert.equal(record.result.status,1,'Finish after second bend')
  assert.equal(record.result.score,0,'Both in-range efforts should be clear')
  assert.equal(events.filter(e=>e.type===3).length,8)
 }
 const replay=new Run(wasm,schooling,0,1,0,0,record)
 replay.seek(784);const at=replay.s.slice()
 replay.seek(record.ticks);replay.seek(784)
 assert.deepEqual(replay.s,at,'Reversed seek at request deadline')
 console.log(name,'stride m',stride.toFixed(3),'to',collected.toFixed(3),'exhalations',exhales,'cycles',cycles,'takeoff m',up?.value.toFixed(3)??'refused','result',record.result)
 if(process.argv.includes('--traces'))writeFileSync('tests/traces/'+name+'.json',JSON.stringify({...record,id:name,time:0,c:schooling.id}))
}
