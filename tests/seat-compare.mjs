// Compare the same five input streams through two revisions of the rider.
// Execute seat.mjs against each source tree as described in docs/seat.md.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const load=file=>JSON.parse(readFileSync(file,'utf8'))
const [before,after]=['915','916'].map(v=>({
 windows:load('../review/seat-'+v+'.json'),
 line:load('../review/seat-line'+v+'.json')[0].rows,
 ride:load('../follow'+v+'/reach.json')
}))
assert.equal(after.windows.length,200)
assert.equal(after.windows.length,before.windows.length)
let samples=0,boundaryError=0
for(const [j,a] of after.windows.entries()){
 const b=before.windows[j]
 for(const key of ['start','end','id','low'])assert.equal(a[key],b[key])
 const other=after.windows[j%100]
 if(a.low)assert.deepEqual(a.rows,other.rows,'Rider differs with compact geometry')
 assert.equal(a.rows.length,b.rows.length)
 for(const [k,row] of a.rows.entries()){
  assert.equal(row.t,b.rows[k].t)
  assert.equal(row.arc,b.rows[k].arc)
  assert.equal(row.height,b.rows[k].height)
  assert.ok(Math.abs(row.lower-.284)<1e-6&&Math.abs(row.upper-.304)<1e-6)
  assert.ok(row.reach<.582)
  // Reordering the resting pitch terms can change the last bit of a
  // double. Track that error explicitly at either end of each clip.
  if(row.t<a.start||row.t>=a.end+58)for(const key in row){
   const values=[row[key]].flat(),ref=[b.rows[k][key]].flat()
   for(let j=0;j<values.length;j++)boundaryError=Math.max(boundaryError,Math.abs(values[j]-ref[j]))
  }
  samples++
 }
}
console.log('Largest absolute difference outside each action',boundaryError)
assert.ok(boundaryError<1e-10)
console.log(after.windows.length,'windows, both detail levels,',samples,'measured poses. Same arm segment lengths, approach, return, flight phase and lift.')
function stats(list){
 let delta=0,impact=0,velocity=0,step=0,residual=0,peak=0
 for(const {rows,start,end} of list){
  for(let i=2;i<rows.length;i++){
   const a=rows[i-2],b=rows[i-1],r=rows[i]
   if(r.t<start||r.t>end+60)continue
   const v=(b.angle-r.angle)*120
   const diff=Math.abs((a.angle-b.angle)*120-v)
   peak=Math.max(peak,Math.abs(v))
   delta=Math.max(delta,diff)
   if(r.t>=end&&r.t<=end+2)impact=Math.max(impact,diff)
   velocity=Math.max(velocity,v)
   const travel=Math.hypot(...r.elbow.map((p,i)=>p-b.elbow[i]))
   step=Math.max(step,travel)
   if(r.t===end)residual=Math.max(residual,travel)
  }
 }
 return {delta,impact,velocity,peak,step,residual}
}
for(const group of ['first','stadium','field']){
 const [a,b]=[before,after].map(q=>stats(q.windows.filter(d=>group==='first'?d.id==='school'&&d.end===723:group==='field'?['xc','return'].includes(d.id):!['xc','return'].includes(d.id))))
 for(const k of Object.keys(a))console.log(group,k,a[k].toFixed(6),'to',b[k].toFixed(6))
 assert.ok(b.impact<a.impact*.25,'Fast reversal at touchdown')
 assert.ok(b.delta<a.delta*.55,'Abrupt change elsewhere')
 assert.ok(b.peak<a.peak&&b.velocity<a.velocity,'Motion too rapid')
 assert.ok(b.step<.045&&b.step<a.step,'Elbow step')
}
assert.equal(after.ride.length,277)
assert.equal(after.line.length,277)
for(const [i,row] of after.line.entries()){
 const past=before.line[i]
 assert.equal(row.t,i+564)
 assert.equal(row.t,past.t)
 assert.deepEqual(after.ride[i],before.ride[i],'Horse changed at '+row.t)
 if([675,695,700,716,723,748,760,784].includes(row.t))console.log('Forward inclination',row.t,past.angle.toFixed(2),'to',row.angle.toFixed(2))
}
const inclination=t=>after.line[t-564].angle
assert.ok(inclination(700)>inclination(716)+15)
assert.ok(inclination(723)<inclination(716)&&inclination(748)>inclination(723)+6)
assert.ok(inclination(784)<14)
console.log('277 ticks across the first vertical. Horse, tail, neck, limbs and simulation fields match throughout.')
