// Saved input, complete simulation state, and bone-level measurements.
// Run from the development checkout. See docs/canter.md for capture commands.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const load=path=>JSON.parse(readFileSync('../'+path+'.json','utf8'))
const [old,now]=['canter919','approach920'].map(path=>load(path+'/reach'))
assert.equal(now.length,287)
assert.deepEqual(now.map(r=>r.pose),old.map(r=>r.pose))
for(const rows of [old,now]){
 const steady=rows.filter(r=>r.tick>=394&&r.tick<588)
 const one=steady.slice(0,74)
 const extrema=key=>[Math.min,Math.max].map(f=>f(...steady.map(r=>r[key])))
 console.log('Face, torso, degrees',extrema('nose'),extrema('lean'))
 const byHeight=one.slice().sort((a,b)=>a.poll.y-b.poll.y)
 for(const r of [byHeight[0],byHeight.at(-1)])console.log('tick, phase, mask, poll height',r.tick,r.pose[7],r.pose[15],r.poll.y)
 if(rows===now){
  assert.equal(byHeight[0].pose[15],8)
  assert.equal(byHeight.at(-1).pose[15],1)
  assert.ok(steady.every(r=>r.nose>13&&r.nose<20&&r.lean>7&&r.lean<12))
 }
}
for(const t of [400,416,432,440,452,472,628])console.log(t,...[old,now].map(rows=>{
 const r=rows[t-344]
 return [r.pose[15],r.poll.y,r.nose,r.lean].map(x=>+x.toFixed(3))
}))
const [a,b]=[919,920].map(v=>load('review/carriage-'+v))
assert.equal(b.length,100)
let count=0,same=0,maxStep=0,step=0,minGap=2
for(const [i,q] of b.entries()){
 const p=a[i]
 for(const key of ['id','start','end'])assert.equal(p[key],q[key])
 assert.equal(p.rows.length,q.rows.length)
 for(const [j,r] of q.rows.entries()){
  const prev=p.rows[j]
  assert.equal(r.t,prev.t)
  assert.equal(r.arc,prev.arc)
  assert.ok(r.error<1e-6&&r.angle>0&&r.angle<42)
  minGap=Math.min(minGap,r.gap)
  if(j){
   const delta=Math.abs(r.angle-q.rows[j-1].angle)
   maxStep=Math.max(maxStep,delta)
   if(!['return','xc'].includes(q.id))step=Math.max(step,delta)
  }
  if(r.arc>=.232||r.t===q.end){assert.deepEqual(r,prev);same++}
  count++
 }
}
assert.equal(count,10855)
assert.ok(same>7400&&minGap>.26&&step<1.4&&maxStep<2.1)
console.log('Samples, matched, projected minimum gap, peak stadium and overall angle step',count,same,minGap,step,maxStep)
