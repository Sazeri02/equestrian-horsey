import assert from 'node:assert/strict'
import {newPlant,plantStep,plantAt} from '../web/plant'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {ring,schooling,xc,dressage} from '../content/courses'
// Rotation about the planted centre must not drag the toe along with
// the barrel. Independently sample both ends of every display interval.
const lock=newPlant()
plantStep(lock,0,1,.01)
for(let i=0;i<20;i++){
 plantStep(lock,1,1,.01)
 assert.ok(Math.abs(plantAt(lock,.5)[0]-(i+.5)*.01)<1e-12)
 assert.deepEqual(lock.angle.slice(1),[0,0,0])
}
let last=lock.angle[0]
for(let i=0;i<12;i++){
 plantStep(lock,i?0:1,0,.01)
 assert.ok(lock.angle[0]<last&&last-lock.angle[0]<.026)
 last=lock.angle[0]
}
assert.equal(last,0)
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
for(const [id,course] of [['school',schooling],['c',ring[2]],['contact',schooling],['return',xc],['xc',xc],['test',dressage('test','Schooling test')]] as const){
 const data=JSON.parse(readFileSync('tests/traces/'+id+'.json','utf8'))
 data.c=course
 const run=new Run(wasm,course,0,data.help,0,0,data)
 let max=0,peak=0,when=0,held=0,slip=0
 const record=[run.shoesAt()]
 let prior=run.shoesAt()
 while(!run.finished&&run.s[0]<data.ticks){
  const mask=run.s[15],dir=run.s[3]
  run.step(empty())
  const s=run.s,angle=run.shoesAt()
  record.push(angle)
  for(let i=0;i<4;i++){
   max=Math.max(max,Math.abs(angle[i]))
   if(Math.abs(angle[i]-prior[i])>peak){peak=Math.abs(angle[i]-prior[i]);when=s[0]}
   if(s[15]&mask&1<<i){
    held++;slip=Math.max(slip,Math.abs(s[3]-dir+prior[i]-angle[i]))
    assert.ok(Math.abs(s[3]-dir+prior[i]-angle[i])<1e-8||Math.abs(angle[i])===.26)
   }
  }
  prior=angle
 }
 assert.ok(held>5000&&max>.02&&max<=.26&&peak<.033)
 const half=run.s.slice()
 for(let i=record.length-1;i>=1;i-=37){
  run.seek(i)
  assert.deepEqual(run.shoesAt(),record[i])
  half[0]=i-.5
  for(const [leg,value] of run.shoesAt(half).entries()){
   assert.ok(Math.abs(value-.5*(record[i-1][leg]+record[i][leg]))<1e-12)
  }
 }
 run.seek(0)
 assert.deepEqual(run.shoesAt(),[0,0,0,0])
 console.log({id,max,peak,when,held,slip})
}
