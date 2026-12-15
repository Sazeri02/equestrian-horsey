import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const [before,after]=process.argv.slice(2).map(f=>JSON.parse(readFileSync(f,'utf8')))
assert.equal(before.length,40)
assert.equal(after.length,40)
const length=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const span=arr=>[Math.min(...arr),Math.max(...arr)]
const rms=arr=>Math.sqrt(arr.reduce((s,x)=>s+x*x,0)/arr.length)
const values={lean:[],opening:[],hand:[],elbow:[],angle:[],loose:[],bone:[],same:0}
function track(){
 return {head:[],hand:[],speed:[],swing:[]}
}
const old=track(),now=track()
for(const [i,run] of after.entries()){
 assert.equal(before[i].site,run.site)
 assert.equal(before[i].mount,run.mount)
 assert.equal(before[i].touch,run.touch)
 const a=before[i].frames,b=run.frames
 const dip=r=>r[87].lean-Math.min(...r.slice(51,70).map(f=>f.lean))
 values.opening.push(dip(a)-dip(b))
 values.lean.push(b[59].lean-a[59].lean)
 values.angle.push(b[59].lean)
 for(const [j,f] of b.entries()){
  const g=a[j]
  for(const key of ['tick','hash','duration','launch'])assert.equal(f[key],g[key])
  if(j>=90||j<59-Math.ceil(f.duration*.44*120)-1){
   assert.deepEqual(f,g)
   values.same++
  }
  for(const [k,arm] of f.arms.entries()){
   values.hand.push(1000*length(arm.hand,g.arms[k].hand))
   values.elbow.push(arm.elbow);values.loose.push(arm.loose);values.bone.push(arm.error)
  }
 }
 for(const [r,stats] of [[a,old],[b,now]]){
  for(let j=30;j<=90;j++){
   const second=fn=>length(fn(r[j-1]).map((x,i)=>x+fn(r[j+1])[i]),fn(r[j]).map(x=>2*x))*14400
   stats.head.push(second(f=>f.head))
   stats.speed.push(length(r[j].head,r[j-1].head)*120)
   for(let k=0;k<2;k++)stats.hand.push(second(f=>f.arms[k].hand))
   stats.swing.push(Math.abs(r[j].lean-r[j-1].lean)*120)
  }
 }
}
for(const [k,v] of Object.entries(values))console.log(k,Array.isArray(v)?span(v):v)
for(const k of Object.keys(old))console.log(k,'RMS',rms(old[k]),rms(now[k]),'peak',Math.max(...old[k]),Math.max(...now[k]))
assert(Math.min(...values.opening)>2.5&&Math.min(...values.lean)>2.5)
assert(Math.max(...values.bone)<1e-5&&Math.max(...values.loose)<1e-5)
assert(Math.max(...values.hand)<11&&Math.min(...values.elbow)>80)
assert(rms(now.swing)<.9*rms(old.swing))
for(const k of ['head','hand']){
 assert(rms(now[k])<rms(old[k]))
 assert(Math.max(...now[k])<1.01*Math.max(...old[k]))
}
