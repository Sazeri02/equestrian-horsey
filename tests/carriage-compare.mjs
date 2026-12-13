// Run tests/carriage.mjs, tests/takeoff.mjs and tests/reach.mjs at both
// revisions before comparing. See docs/poll.md for the supported directory layout.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const data=x=>JSON.parse(readFileSync(x,'utf8'))
const old=process.argv[2]||'918', now=process.argv[3]||'919'
const pair=k=>[old,now].map(id=>data('../review/'+k+'-'+id+'.json'))
const [a,b]=pair('carriage'),[before,after]=pair('takeoff')
assert.equal(a.length,100)
assert.equal(b.length,a.length)
let samples=0,outside=0,inside=0,improved=0,reenacted=0
const stats={}
for(const [i,q] of b.entries()){
 const p=a[i]
 const key=q.id
 const bounds=stats[key]??={jumps:0,cases:0,angle:90,gap:2,jump:0,err:0}
 bounds.jumps++
 for(const prop of ['id','start','end'])assert.equal(q[prop],p[prop])
 assert.equal(q.rows.length,p.rows.length)
 for(const [j,r] of q.rows.entries()){
  const prev=p.rows[j]
  assert.equal(r.t,prev.t)
  assert.equal(r.arc,prev.arc)
  assert.ok(r.error<1e-6&&r.gap>.26&&r.angle>0&&r.angle<42)
  if(r.arc<=0||r.arc>=.83){assert.deepEqual(r,prev);outside++}
  else {
   assert.ok(r.angle<=prev.angle+1e-6)
   if(r.angle<prev.angle-1)improved++
   inside++
  }
  bounds.angle=Math.min(r.angle,bounds.angle)
  bounds.err=Math.max(bounds.err,r.error)
  bounds.gap=Math.min(r.gap,bounds.gap)
  if(j)bounds.jump=Math.max(bounds.jump,Math.abs(r.angle-q.rows[j-1].angle))
  bounds.cases++
  samples++
 }
 assert.ok(bounds.jump<2.5)
}
const [s,t]=[old,now].map(id=>data('../follow'+id+'/reach.json'))
assert.equal(s.length,277);assert.equal(t.length,s.length)
for(const [i,r] of s.entries()){
 for(const k of ['pose','tick','phase','tail','side','length','tipError'])assert.deepEqual(r[k],t[i][k])
 // gap is measured from the moving bit. Only limb angles and sole locations are invariants.
 for(let j=0;j<2;j++)for(const k of ['reach','cannon','sole'])assert.equal(r.legs[j][k],t[i].legs[j][k])
 reenacted++
}
const get=(list,k)=>list[k-564]
assert.ok(get(after,646).dx<.19&&get(before,646).dx>.44)
assert.ok(get(after,675).dx<.12&&get(before,675).dx>.29)
for(const k of [628,644,646,648,656,675,676,700,716,723]){
 console.log(k,...[before,after].map(list=>{const p=get(list,k);return [p.inclination,p.faceFromVertical,p.dx,p.kneeGap].map(x=>+x.toFixed(4))}))
}
assert.equal(samples,10855);assert.ok(improved>6000)
console.log({samples,outside,inside,improved,reenacted,stats})
