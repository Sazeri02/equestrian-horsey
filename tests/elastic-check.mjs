import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync('../review/elastic-'+name+'.json'))
const old=read('prior'),now=read('final')
assert.equal(old.length,200)
assert.equal(now.length,old.length)
const report=[]
let length=0,error=0,glide=0,samples=0
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
for(const [n,c] of now.entries()){
 const p=old[n]
 assert.deepEqual([c.id,c.end,c.low],[p.id,p.end,p.low])
 assert.equal(c.rows.length,113)
 for(const [j,r] of c.rows.entries()){
  assert.equal(r.t,p.rows[j].t)
  assert.equal(r.mask,p.rows[j].mask)
  for(const [side,a] of r.arms.entries()){
   assert.deepEqual(a.bit,p.rows[j].arms[side].bit)
   assert.ok(a.angle>0&&a.angle<164)
   error=Math.max(error,a.error)
   length=Math.max(length,a.length)
   glide=Math.max(glide,a.shift)
   samples++
  }
 }
 const data={id:c.id,tick:c.end,low:c.low}
 for(const [key,clip] of [['prior',p],['now',c]]){
  const peaks={angle:0,armStep:0,gripStep:0,leatherStep:0,extended:0,median:0,angleStep:0}
  const angles=[]
  for(let j=1;j<clip.rows.length;j++){
   for(const [i,a] of clip.rows[j].arms.entries()){
    const b=clip.rows[j-1].arms[i]
    peaks.angle=Math.max(peaks.angle,a.angle)
    peaks.angleStep=Math.max(peaks.angleStep,Math.abs(a.angle-b.angle))
    peaks.gripStep=Math.max(peaks.gripStep,dist(a.grip,b.grip))
    peaks.armStep=Math.max(peaks.armStep,dist(a.elbow,b.elbow))
    peaks.leatherStep=Math.max(peaks.leatherStep,Math.abs(a.leather-b.leather))
    if(a.angle>160)peaks.extended++
    angles.push(a.angle)
   }
  }
  peaks.median=angles.sort((a,b)=>a-b)[Math.floor(angles.length/2)]
  data[key]=peaks
 }
 report.push(data)
}
console.log('Windows',now.length,'pose samples',samples/2,'arms',samples,'seeks per build',now.length*4)
console.log('Maximum arm segment length error, leather endpoint error, shoulder slide (m)',length,error,glide)
for(const field of [false,true]){
 const group=report.filter(r=>!r.low&&['return','xc'].includes(r.id)===field)
 console.log(field?'Field':'Ring',group.length,'windows per detail level')
 for(const k of ['angle','extended','gripStep','armStep','leatherStep','angleStep']){
  const show=key=>{
   const a=group.map(r=>r[key][k]).sort((x,y)=>x-y)
   if(k==='extended')return a.reduce((n,v)=>n+v,0)
   return [a[group.length/2-1],a.at(-1)].map(v=>+v.toFixed(5)).join(' / ')
  }
  console.log(k,show('prior'),'→',show('now'))
 }
}
writeFileSync(process.env.REPORT||'../review/measures935.json',JSON.stringify(report,null,2))
assert.ok(length<1e-6&&error<1e-6&&glide<=.02400001)
assert.ok(report[0].now.angle<150&&report[0].prior.angle>160)
for(const r of report){
 const label=r.id+' landing '+r.tick+(r.low?' performance':' full')
 assert.ok(r.now.extended===0&&r.now.angle<150,'Elbow too straight at '+label)
 assert.ok(r.now.angleStep<5.2,'Abrupt elbow movement at '+label)
 assert.ok(r.now.gripStep<.047&&r.now.armStep<.044,'Arm skipped at '+label)
 assert.ok(r.now.leatherStep<.014,'Rein length changed too quickly at '+label)
}
