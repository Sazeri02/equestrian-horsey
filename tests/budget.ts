import assert from 'node:assert/strict'
import {FrameBudget} from '../web/budget'

const b=new FrameBudget()
let time=1
function step(ms:number,n:number,capped=false,protect=false){
 const changes=[]
 while(n--){
  const next=b.frame(time+=ms,capped,protect)
  if(next)changes.push({time,...next})
 }
 return changes
}
b.reset(1.23,false)
assert.equal(step(16.67,10).length,0)
step(311,1)
step(16.67,80)
assert.equal(b.level,0,'A single slow draw should not affect detail')
b.skip()
assert.equal(step(98,21).length,0,'Warm-up and first view should be excluded')
step(88,22,false,true)
assert.equal(b.level,0,'Changed detail during flight or recovery')
assert.equal(step(88,1)[0].level,1)
assert.equal(b.scale,1.23)
assert.equal(step(100,27).length,0,'Cooldown was bypassed')
const reductions=step(100,300)
assert.deepEqual(reductions.map(a=>a.level),[2,3,4,5])
assert.equal(reductions[0].scale,1.23,'Changed scale before scenery')
for(let i=1;i<4;i++)assert.ok(reductions[i].time-reductions[i-1].time>=2750)
assert.ok(b.scale>=.64&&b.scale<1.23)
step(21,250)
assert.equal(b.level,5,'The neutral band must hold detail')
assert.equal(step(16.67,31).length,0)
const reset=step(16.67,2184)
assert.deepEqual(reset.map(a=>a.level),[4,3,2,1,0])
assert.equal(b.scale,1.23)
b.skip()
step(48,18)
step(999,1)
step(48,18)
b.skip()
step(33.333,250,true)
assert.equal(b.level,0,'Cap or pause counted as a slow ride')
b.reset(.534,true)
step(198,180)
assert.equal(b.level,2)
assert.equal(b.scale,.534)
console.log('Auto holds on isolated spikes, jump recovery, pause, cap and cooldown. Detail recovers to the initial scale. Software preserves its starting resolution.')
