import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../web/run'
import {empty} from '../web/sim'
import {dressage} from '../content/courses'
import {saluteAt} from '../web/grip'
import {Judge} from '../web/dressage'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const course=dressage('test','Halt at X')
const excerpt=JSON.parse(readFileSync('public/rounds.json','utf8')).find((r:any)=>r.id==='salute')
const full=JSON.parse(readFileSync('tests/traces/test.json','utf8'))
assert.equal(excerpt.ticks,1928)
function read(ride:any){
 return new Run(wasm,course,0,ride.help,0,0,{...ride,c:course})
}
const record=read(excerpt),j=record.judge!
const expected=new Map<number,string>()
for(let tick=0;tick<=excerpt.ticks;tick++){
 if(tick)record.step(empty())
 assert.equal(record.s[0],tick)
 const salute=saluteAt(tick,j.saluteTick,j.done)
 if(tick<1710){
  assert.equal(j.saluteTick,-1,'Premature salute')
  assert.equal(salute,0)
 }else{
  assert.equal(j.saluteTick,1710)
  assert.equal(record.s[4],0,'Horse moved through the handover at '+tick)
  assert.equal(j.marks.length,2)
  assert.deepEqual(j.marks,full.marks.slice(0,2))
  if(tick>=1787&&tick<=1824)assert.equal(salute,1)
  if(tick>=1902)assert.equal(salute,0)
 }
 if(tick>=1600)expected.set(tick,JSON.stringify([salute,j.saluteTick,j.marks,record.score]))
}
for(let tick=1928;tick>=1600;tick-=3){
 record.seek(tick)
 assert.equal(JSON.stringify([saluteAt(tick,j.saluteTick,j.done),j.saluteTick,j.marks,record.score]),expected.get(tick))
}
const end=read(full)
end.seek(full.ticks)
assert.equal(end.judge!.saluteTick,full.ticks)
assert.equal(saluteAt(full.ticks,end.judge!.saluteTick,true),1)
assert.deepEqual(end.judge!.marks,full.marks)
for(const tick of [1500,1711,16468,0,16469]){
 end.seek(tick)
 assert.equal(end.judge!.saluteTick,tick<1710?-1:tick<16469?1710:16469)
}
const halt=new Judge('test')
halt.index=1
const state=new Float32Array(128)
state[2]=30
for(let i=1;i<=360;i++){state[0]=i;halt.update(state,i===202)}
assert.equal(halt.saluteTick,-1)
state[0]=361
halt.update(state,true,true)
assert.equal(halt.saluteTick,-1,'A skipped movement cannot trigger a salute')
assert.equal(halt.marks[0].mark,0)
assert.equal(saluteAt(16469+192,16469),0)
console.log('Halt at X remained stationary. Opening and closing salute, early request, omission, 110 reversed seeks and the original 12 marks passed.')
