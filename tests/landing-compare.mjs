// Use raw 120 Hz samples from tests/reach.mjs on the two game builds.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [oldPath='../follow913/reach.json',newPath='../follow914/reach.json']=process.argv.slice(2)
const [before,after]=[oldPath,newPath].map(f=>JSON.parse(readFileSync(f,'utf8')))
const row=(data,n)=>data[n-564]
const avg=(r,k)=>(r.pose[k]+r.pose[k+8])/2
for(const set of [before,after]){
 assert.equal(set.length,277)
 const contacts=[1,3].map(i=>set.find(r=>r.tick>676&&(r.pose[15]&(1<<i))).tick)
 assert.deepEqual(contacts,[716,723])
}
let am=0
for(let i=0;i<277;i++){
 const a=before[i],b=after[i],t=564+i
 assert.equal(a.tick,t);assert.equal(b.tick,t)
 assert.equal(a.pose.length,128)
 assert.equal(b.pose.length,128)
 let changed=false
 for(let k=0;k<128;k++)if(a.pose[k]!==b.pose[k]){
  assert.ok(k>=48&&k<52||k>=56&&k<60,'Changed field '+k+' at tick '+t)
  assert.ok(t>675&&t<748)
  changed=true
 }
 if(changed)am++
}
console.log('277 ticks, forefeet, body path and contacts matched. Hind trajectory changed on',am,'ticks')
for(const t of [675,696,708,716,720,723,736,760]){
 const values=[before,after].map(data=>{
  const r=row(data,t)
  return [avg(r,48),avg(r,49),r.neck,r.tail].map(n=>n.toFixed(4)).join(' ')
 })
 console.log(t,'mean hind x, y (m), neck inclination (degrees), central lock above dock (m)',values.join(' -> '))
}
for(const data of [before,after]){
 const vy=t=>120*(avg(row(data,t),49)-avg(row(data,t-1),49))
 const step=Math.max(...data.map(r=>r.step))
 console.log('Mean vertical velocity m/s on either side of second support',vy(723),vy(724),'tail step (m)',step)
}
const y=t=>avg(row(after,t),49)
assert.ok(y(716)>1.05&&y(716)<1.3&&y(716)>avg(row(before,716),49)+.6)
assert.ok(y(723)>.8&&y(724)<y(723)-.024,'Hind pair stopped instead of descending on second support')
assert.ok(Math.abs(y(724)-2*y(723)+y(722))<.013)
assert.ok(Math.max(...after.map(r=>r.step))<.08)
