// Each difference spans two 120 Hz steps centred on a named simulation tick.
// Pose values are in the travelling frame, including the rider's side-to-side motion.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const read=id=>JSON.parse(readFileSync('../review/receive-'+id+'.json'))
const before=read('arm943'),after=read(process.env.VERSION||'arm944')
assert.equal(before.length,200)
assert.equal(after.length,before.length)
let count=0,arms=0,endpoint=0,segment=0,maxAngle=0
const records=[]
for(const [i,r] of after.entries()){
 const p=before[i]
 for(const key of ['low','end','id','start'])assert.equal(p[key],r[key])
 assert.equal(r.rows.length,120)
 for(const [j,v] of r.rows.entries()){
  const u=p.rows[j]
  for(const key of ['t','hash','mask','arc','air','yaw'])assert.equal(u[key],v[key])
  count++
  assert.deepEqual(u.hip,v.hip)
  assert.deepEqual(u.head,v.head)
  for(const [j,a] of v.arms.entries()){
   assert.deepEqual(a.bit,u.arms[j].bit)
   endpoint=Math.max(endpoint,a.error)
   segment=Math.max(segment,a.length)
   maxAngle=Math.max(maxAngle,a.angle)
   arms++
  }
 }
 function inspect(rows){
  const study={}
  for(const name of ['hip','head','shoulder','grip','elbow']){
   const d={side:0,up:0,ahead:0,all:0,lateralStep:0}
   for(let j=45;j<=101;j++){
    const v=rows[j][name],a=rows[j-1][name],b=rows[j+1][name]
    const delta=v.map((x,k)=>Math.abs(120*(b[k]-2*x+a[k])))
    d.side=Math.max(d.side,delta[2])
    d.up=Math.max(d.up,delta[1])
    d.ahead=Math.max(d.ahead,delta[0])
    d.all=Math.max(d.all,Math.hypot(...delta))
    d.lateralStep=Math.max(d.lateralStep,1000*Math.abs(v[2]-a[2]))
   }
   study[name]=d
  }
  for(const k of ['sag','leather']){
   let peak=0
   for(let j=1;j<rows.length;j++)for(let h=0;h<2;h++)peak=Math.max(peak,1000*Math.abs(rows[j].arms[h][k]-rows[j-1].arms[h][k]))
   study[k]=peak
  }
  return study
 }
 records.push({id:r.id,end:r.end,low:r.low,prior:inspect(p.rows),now:inspect(r.rows)})
}
console.log(count,'poses per build with matching simulation and shoe hashes.',arms,'arms.',records.length*4,'out-of-order seeks per build.')
console.log('Peak rein endpoint and arm segment error, mm',endpoint*1000,segment*1000,'Maximum elbow angle',maxAngle)
assert.ok(endpoint<1e-6&&segment<1e-6&&maxAngle<151)
const summaries=[]
for(const field of [false,true]){
 const list=records.filter(r=>['xc','return'].includes(r.id)===field&&!r.low)
 assert.equal(list.length,field?70:30)
 console.log(field?'Field':'Stadium',list.length,'landings per detail level')
 const peak=(key,k,prop)=>Math.max(...list.map(r=>prop?r[key][k][prop]:r[key][k]))
 for(const k of ['hip','head','shoulder','grip','elbow']){
  const pair=['prior','now'].map(key=>{
   const all=list.map(r=>r[key][k].all).sort((a,b)=>a-b)
   const mid=(all[all.length/2-1]+all[all.length/2])/2
   return [mid,...['all','ahead','up','side','lateralStep'].map(prop=>peak(key,k,prop))]
  })
  console.log(k,'median peak, max 3D, forward, vertical, lateral (m/s), max lateral travel (mm)',pair.map(row=>row.map(n=>n.toFixed(3)).join(' ')).join(' -> '))
  assert.ok(pair[1][4]<.50)
  if(k==='shoulder'||k==='elbow'){
   assert.ok(pair[1][1]<pair[0][1],k+' peak velocity change rose')
   assert.ok(pair[1][2]<.80*pair[0][2],k+' forward change was not reduced')
  }
  summaries.push({field,k,pair})
 }
 for(const k of ['sag','leather'])console.log(k,'max change over all 120 poses, mm',peak('prior',k).toFixed(3),'to',peak('now',k).toFixed(3))
}
for(const [id,t] of [['c',5752],['return',24877],['school',1678]]){
 const row=list=>list.find(r=>r.id===id&&!r.low&&r.end-64<t&&r.end+53>t).rows
 const sample=list=>{
  const data=row(list),j=data.findIndex(r=>r.t===t)
  const value=(i,k)=>data[j+i].head[k]
  return [1000*(value(0,2)-value(-1,2)),...Array.from({length:3},(_,k)=>120*(value(1,k)+value(-1,k)-2*value(0,k)))].map(n=>n.toFixed(3)).join(' ')
 }
 console.log(id,t,'head lateral mm and signed velocity change x/y/z',sample(before),'to',sample(after))
}
writeFileSync('../review/release944-summary.json',JSON.stringify({count,arms,endpoint,segment,maxAngle,summaries,records}))
