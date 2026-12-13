// Compare actual ribbon vertices in 120-tick windows around 100 landings.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const read=v=>JSON.parse(readFileSync('../review/leather-'+v+'.json'))
const prior=read(940),now=read(941)
assert.equal(prior.length,200)
assert.equal(now.length,prior.length)
const report=[]
let arms=0,error=0,guide=0,arm=0
for(const [i,trial] of now.entries()){
 const before=prior[i]
 const {id,end,low,rows}=trial
 for(const k of ['id','end','low','start'])assert.equal(trial[k],before[k])
 assert.equal(rows.length,120)
 for(const [n,r] of rows.entries()){
  const p=before.rows[n]
  for(const k of ['t','mask','arc','k','speed','col','air'])assert.equal(r[k],p[k])
  for(const [j,a] of r.arms.entries()){
   const b=p.arms[j]
   for(const k of ['grip','bit','elbow','angle'])assert.deepEqual(a[k],b[k])
   arms++
   error=Math.max(error,a.error)
   guide=Math.max(guide,Math.abs(a.bow-b.bow))
   arm=Math.max(arm,a.length)
   if(r.t>=end+35)assert.equal(a.sag,b.sag)
  }
 }
 const peaks=(list,start)=>{
  const stats={sag:0,leather:0}
  for(let n=start+1;n<list.length;n++)for(const j of [0,1]){
   const a=list[n].arms[j],b=list[n-1].arms[j]
   for(const k of ['sag','leather']){
    const change=Math.abs(a[k]-b[k])*1000
    if(change>stats[k]){stats[k]=change;stats[k+'Tick']=list[n].t}
   }
  }
  return stats
 }
 report.push({id,end,low,prior:peaks(before.rows,7),now:peaks(rows,7),widePrior:peaks(before.rows,0),wideNow:peaks(rows,0)})
}
console.log(arms,'arms and',now.length*4,'out-of-order seeks per build. Same grips, elbows, bits and contact masks.')
console.log('Maximum errors (mm), lateral guide, endpoint and arm segment',guide*1000,error*1000,arm*1000)
assert.ok(guide<1e-6&&error<1e-6&&arm<1e-6)
for(const field of [false,true]){
 const group=report.filter(r=>!r.low&&['xc','return'].includes(r.id)===field)
 console.log(field?'Field':'Ring',group.length,'landings per level, median peak and maximum in mm')
 for(const key of ['sag','leather']){
  for(const [old,current] of [['prior','now'],['widePrior','wideNow']]){
   const vals=[old,current].map(label=>group.map(r=>r[label][key]).sort((a,b)=>a-b))
   console.log(key,old,...vals.map(x=>[x[x.length/2-1],x.at(-1)].map(v=>v.toFixed(3)).join(' / ')))
   assert.ok(vals[1].at(-1)<vals[0].at(-1))
  }
 }
}
for(const row of report){
 assert.ok(row.wideNow.sag<10.2)
 assert.ok(row.wideNow.leather<14&&row.now.leather<12)
}
writeFileSync('../review/leather941-summary.json',JSON.stringify(report,null,2))
