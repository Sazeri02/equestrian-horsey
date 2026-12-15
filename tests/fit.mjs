import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.error(e.message))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/fit.html')
 await p.waitForFunction(()=>typeof window.measure==='function')
 const results=[]
 for(const [key,low] of [['school',false],['school',true],['contact',false],['test',false],['c',false],['xc',false]]){
  const row=await p.evaluate(([key,low])=>window.measure(key,low),[key,low])
  const s=row.summary,apex=row.poses.find(r=>r.tick===675)
  console.log(key,low?'Performance':'Full','ticks',row.count,'gaps mm',Math.min(...row.contacts).toFixed(5),Math.max(...row.contacts).toFixed(5),'knee angle range',s.knee.min.toFixed(2),s.knee.max.toFixed(2),'apex',apex?.knee.toFixed(2),apex?.hipAbove.toFixed(2),'max cloth step',s.clothMotion.max.toFixed(4),'rewinds',row.rewinds)
  assert.equal(row.contacts.length,18)
  if(!process.argv.includes('--before')){
   assert.ok(row.contacts.every(g=>Math.abs(g)<.01))
   assert.ok(s.leatherEnd.max<.01)
   assert.ok(s.shank.max<.69&&s.shank.min>-.18)
   assert.ok(row.scalars>3000)
   assert.ok(row.rewinds>=3)
   if(apex)assert.ok(apex.knee>82&&apex.knee<128)
  }
  results.push(row)
  if(process.argv.includes('--quick'))break
 }
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/fit-'+(process.argv.includes('--before')?'091':'current')+'.json',JSON.stringify(results,null,2))
}finally{await browser.close()}
