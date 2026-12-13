import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
const dir='../review/'
mkdirSync(dir,{recursive:true})
try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.cost)
 const report={}
 for(const low of [false,true]){
  const model=low?'compact':'full'
  const data=await p.evaluate(s=>window.cost(s),low)
  report[model]=data
  for(const key of ['pose','sim']){
   const samples=[...data[key]].sort((a,b)=>a-b)
   assert.equal(samples.length,80)
   assert.ok(samples.every(s=>Number.isFinite(s)&&s>=0))
   console.log(model,key,'ms per operation in batches p50 p95 p99',...[.5,.95,.99].map(p=>samples[Math.ceil(samples.length*p)-1].toFixed(4)))
  }
 }
 writeFileSync(dir+'cpu.json',JSON.stringify(report,null,2))
}finally{await b.close()}
