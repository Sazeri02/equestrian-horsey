// Export the actual WASM support masks, pose, phase and anchor errors.
// The trace is numeric and can be inspected independently of the viewer.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
mkdirSync('../review',{recursive:true})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const clips=[]
 for(const [id,first,last] of [['school',0,5768],['contact',1000,1700],['test',3700,4500],['c',2400,3300],['xc',21000,21600],['change',0,550]]){
  const report=await p.evaluate(async({id,first,last})=>{
   const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling,ring,dressage,xc}=await import('/content/courses.ts')
   const c=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
   const rec=await (await fetch('/tests/traces/'+(id==='change'?'school':id)+'.json')).json()
   if(id==='change'){
    rec.steps=rec.steps.filter(step=>step.tick<300)
    rec.steps.push({tick:300,input:[0,0,0,0,0,16,0,0]},{tick:301,input:[0,0,0,0,0,0,0,0]})
   }
   rec.c=c
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const run=new Run(wasm,c,0,rec.help,0,0,rec)
   const rows=[],anchors=[],labels=['LH','LF','RH','RF']
   run.seek(Math.max(0,first-200))
   while(run.s[0]<last){
    const s=run.s,prev=s[15]
    let eventMask=0
    run.step(empty(),e=>{if(e.type===1)eventMask|=1<<e.limb})
    const on=s[15]&~prev,off=prev&~s[15]
    if(run.finished&&s[0]<last)throw Error(id+' ended at '+s[0])
    const row=[s[0],s[1],s[2],s[3],s[4],s[6],s[7],s[8],s[9],s[10],s[15],on,off,eventMask,s[17],s[19]]
    for(let i=0;i<4;i++){
     const [x,y,z,r]=s.slice(48+4*i,52+4*i),a=Math.sin(s[3]),h=Math.cos(s[3])
     const point=[s[1]+x*a+z*h,s[33]+y,-s[2]-x*h+z*a]
     const loaded=!!(s[15]&(1<<i))
     if(!loaded)anchors[i]=null
     else if(!anchors[i])anchors[i]=point
     const drift=loaded?Math.hypot(...point.map((v,k)=>v-anchors[i][k]))*1000:0
     row.push(...point,r,drift)
    }
    if(s[0]>=first)rows.push(row)
   }
   const fields=['tick','u','v','yaw','speed','gait','phase','lead','stride','Hz','support','down','release','beat','lift','flight',...labels.flatMap(l=>['X','Y','Z','flex','drift_mm'].map(k=>l+'_'+k))]
   return {fields,rows}
  },{id,first,last})
  const {fields,rows}=report
  assert.equal(rows.length,last-Math.max(first,1)+1)
  const drifts=[],gaits=new Set(),leads=new Set()
  let contacts=0,releases=0,beats=0
  rows.forEach((row,i)=>{
   const [tick,,,,speed,gait,phase,lead,stride,rate,support,down,release,beat]=row
   assert.ok(row.every(Number.isFinite)&&row.length===fields.length,id+' invalid values at '+tick)
   assert.ok(phase>=0&&phase<1&&Math.abs(lead)===1)
   assert.ok(rate?Math.abs(stride*rate-speed)<.00001:stride===0,id+' stride mismatch at '+tick)
   gaits.add(gait);leads.add(lead)
   if(i){
    assert.equal(tick,rows[i-1][0]+1)
    assert.equal(support,(rows[i-1][10]&~release)|down)
   }
   assert.equal(beat&~down,0,id+' hoof sound without a corresponding support at '+tick)
   if(gait)assert.equal(beat,down,id+' omitted hoofbeat at '+tick)
   for(let j=0;j<4;j++){
    if(support&1<<j)drifts.push(row[20+5*j])
    if(down&1<<j)contacts++
    if(release&1<<j)releases++
    if(beat&1<<j)beats++
   }
  })
  drifts.sort((a,b)=>a-b)
  assert.ok(drifts.length&&drifts.at(-1)<20,id+' support drift over 20 mm')
  const csv=fields.join(',')+'\n'+rows.map(row=>row.join(',')).join('\n')+'\n'
  const compressed=gzipSync(csv,{level:9})
  assert.equal(gunzipSync(compressed).toString(),csv)
  writeFileSync('../review/stride-'+id+'.csv.gz',compressed)
  console.log(id,rows.length,'gaits',Array.from(gaits),'leads',Array.from(leads),'touchdowns / releases / beats',contacts,releases,beats,'support samples',drifts.length,'mm p50 p95 p99 max',[.5,.95,.99,1].map(q=>+drifts[Math.ceil(q*drifts.length)-1].toFixed(5)))
  if(id==='change'){
   const change=rows.find(r=>r[7]===-1)
   assert.ok(change&&change[0]>=300&&change[6]<.02)
   assert.ok(rows.slice(change[0]-1).every(r=>r[7]===-1))
   const steps=rows.filter(r=>r[0]>change[0]+60&&r[11]).map(r=>r[11])
   assert.ok(steps.join(',').includes('4,9,2'),'Expected RH, LH + RF, LF')
   console.log('Change of lead at',change[0],'following contact masks',steps)
  }
  const timelines={school:[['First vertical',500,695],['From halt to canter',1,155]],contact:[['Second effort',1150,1306]],c:[['Course C',2610,2790]],test:[['Dressage trot',3980,4150]],xc:[['Water complex',21200,21330]],change:[['Change of lead',201,352]]}
  for(const [name,start,selected] of timelines[id]){
   const clip=rows.filter(r=>r[0]>=start&&r[0]<start+296).map(r=>[r[10],Math.round(r[4]*100),r[7],Math.round(r[6]*1000),Math.round(r[14]*1000),r[5],Math.round(r[8]*100)])
   assert.equal(clip.length,296)
   clips.push({name,start,selected,clip})
  }
  if(id==='school'){
   const excerpt=rows.filter(r=>r[0]>=500&&r[0]<=795).map(r=>[r[0],r[10],r[11],r[12],+r[4].toFixed(2),r[7],+r[6].toFixed(3),+r[14].toFixed(3)])
   console.log('First effort (tick, support, on, off, speed, lead, phase, lift)',excerpt.filter(r=>r[2]||r[3]).map(r=>r.join(' ')).join('\n'))

  }
 }
 writeFileSync('../review/contact-timeline.json',JSON.stringify(clips))
}finally{await b.close()}
