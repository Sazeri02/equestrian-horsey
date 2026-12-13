// Compare recordings made by tests/receive.mjs on both Vite servers.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
const read=key=>JSON.parse(readFileSync('../review/receive-'+key+'.json'))
const prior=read('flex939'),current=read('flex940')
assert.equal(prior.length,200)
assert.equal(current.length,prior.length)
const report=[]
let count=0
for(const [i,c] of current.entries()){
 const p=prior[i]
 assert.equal(p.end,c.end)
 assert.equal(p.low,c.low)
 assert.equal(p.id,c.id)
 assert.equal(p.rows.length,c.rows.length)
 const summary={id:c.id,low:c.low,end:c.end}
 for(const [j,r] of c.rows.entries()){
  for(const k of ['t','arc','mask','height','speed','pitch','duration','incoming'])assert.equal(r[k],p.rows[j][k])
  assert.ok(r.reach<.58201&&Number.isFinite(r.angle))
  const h=p.rows[j].hip
  assert.equal(r.hip[0],h[0]);assert.equal(r.hip[2],h[2])
  assert.ok(r.hip[1]>=h[1]&&r.hip[1]-h[1]<.009001)
  if(Math.abs(r.t-c.end)>4)assert.equal(r.hip[1],h[1])
  assert.ok(Math.abs(r.upper-.304)<1e-6&&Math.abs(r.lower-.284)<1e-6)
  count++
 }
 for(const [key,clip] of [['prior',p],['current',c]]){
  const rows=clip.rows,at=rows.findIndex(r=>r.t===c.end),data={angle:rows[at].angle}
  for(const k of ['hip','head','grip','elbow']){
   let peak=0,step=0,atTick
   for(let j=at-20;j<=at+36;j++){
    const x=n=>rows[j-n][k][0]
    const longitudinal=Math.abs(x(0)-2*x(1)+x(2))*120
    if(longitudinal>peak){peak=longitudinal;atTick=rows[j].t}
    step=Math.max(step,120*Math.hypot(...rows[j][k].map((v,m)=>v-2*rows[j-1][k][m]+rows[j-2][k][m])))
   }
   data[k]={peak,atTick,step}
  }
  summary[key]=data
 }
 report.push(summary)
}
console.log(current.length,'windows',count,'samples',current.length*4,'reverse and random seeks per build')
for(const field of [false,true]){
 const d=report.filter(r=>field===['xc','return'].includes(r.id)&&!r.low)
 for(const k of ['hip','head','grip','elbow']){
  const stats=name=>{
   const values=d.map(r=>r[name][k].peak).sort((a,b)=>a-b)
   return [values[Math.floor((d.length-1)/2)],values.at(-1),Math.max(...d.map(r=>r[name][k].step))].map(x=>x.toFixed(3)).join(' / ')
  }
  console.log(field?'XC':'ring',d.length,k,'median peak, worst peak, worst 3D step',stats('prior'),'→',stats('current'))
 }
}
const hill=report.find(r=>r.id==='xc'&&r.end===45794)
console.log('Downhill',hill.prior.head,hill.current.head)
writeFileSync(process.env.REPORT||'../review/flex940-summary.json',JSON.stringify(report,null,2))
for(const {rows,end} of [prior[0],current[0]]){
 const at=rows.findIndex(r=>r.t===end)
 const delta=rows.slice(at-20,at+37).map((r,i)=>Math.abs(r.head[0]-rows[at-21+i].head[0]))
 console.log('First landing peak longitudinal head travel per tick (mm)',Math.max(...delta)*1000)
}
for(const field of [false,true]){
 const set=report.filter(r=>['xc','return'].includes(r.id)===field)
 for(const key of ['step','peak']){
  const worst=version=>Math.max(...set.map(r=>r[version].head[key]))
  assert.ok(worst('current')<worst('prior'))
 }
}
