import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const [before,after]=process.argv.slice(2).map(file=>JSON.parse(readFileSync(file,'utf8')))
assert.equal(before.length,4)
assert.equal(before.length,after.length)
function opening(rows){
 let speed=0
 for(let i=1;i<rows.length;i++){
  const {arc,fold}=rows[i]
  if(arc>.5&&arc<1)speed=Math.max(speed,Math.abs(fold-rows[i-1].fold)*120*180/Math.PI)
 }
 return speed
}
for(const [i,old] of before.entries()){
 const run=after[i]
 assert.equal(run.end,old.end)
 assert.equal(run.rows.length,144)
 let grip=0,angle=0
 for(const [j,b] of run.rows.entries()){
  const a=old.rows[j]
  for(const k of ['t','hash','mask','hip','arc','air'])assert.deepEqual(a[k],b[k])
  if(b.arc<.448||b.arc>=.848)assert.deepEqual(a,b)
  grip=Math.max(grip,Math.hypot(...b.grip.map((v,k)=>v-a.grip[k])))
  angle=Math.max(angle,Math.abs(b.fold-a.fold)*180/Math.PI)
 }
 const prior=opening(old.rows),current=opening(run.rows)
 console.log(run.id,run.end,{prior,current,grip,angle})
 assert(current<.90*prior&&grip<.026&&angle<4.1)
}
