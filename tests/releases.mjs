import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e.message))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.releases)
 mkdirSync('../review',{recursive:true})
 for(const version of [6,7,8,9]){
  const rows=[]
  for(const id of ['school','contact','c','xc','return'])rows.push(...await p.evaluate(([id,v])=>window.releases(id,v),[id,version]))
  assert.equal(rows.length,100)
  writeFileSync('../review/releases-'+version+'.json',JSON.stringify(rows,null,2))
  for(const k of ['first','peak']){
   rows.sort((a,b)=>a[k]-b[k])
   console.log('Revision',version,k,'degrees p50 p95 p99 max',...[49,94,98,99].map(i=>rows[i][k].toFixed(3)),rows[99].id,rows[99].tick)
  }
  const sample=rows.find(r=>r.id==='c'&&r.tick===2786)
  if(version>=7){
   assert.ok(sample.first<3,'Left hind still jumps at night takeoff')
   for(const r of rows){
    assert.ok(r.first<8,'Hind rotation at release '+r.id+' '+r.tick)
    assert.ok(r.peak<10,'Hind rotation after release '+r.id+' '+r.at)
   }
  }
  else assert.ok(sample.first>16,'Missing reference discontinuity')
 }
}finally{await b.close()}
