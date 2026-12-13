// Run against the static game in a new disposable Chromium profile.
// Usage from source root: BASE=http://localhost:8008/ node evidence/checks/quota945.mjs
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const base=process.env.BASE||'http://localhost:3000/game/'
const origin=new URL(base).origin
const options={executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']}
const disk=process.argv.includes('--disk')
const browser=disk?null:await chromium.launch(options)
const ctx=disk?await chromium.launchPersistentContext('',options):await browser.newContext()
const errors=[]
try{
 const p=await ctx.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 const cd=await ctx.newCDPSession(p)
 const click=a=>p.locator('[data-act="'+a+'"]').first().click()
 const enter=async()=>{
  await p.goto(base)
  await click('settings')
  await click('tab3')
  await p.getByText('Local storage ready',{exact:true}).waitFor()
 }
 const exportSave=async()=>{
  const dl=p.waitForEvent('download')
  await click('export')
  return JSON.parse(readFileSync(await (await dl).path(),'utf8'))
 }
 const original=JSON.parse(readFileSync('tests/traces/legacy-rides.json','utf8'))
 const upload=async rides=>{
  await p.locator('#file').setInputFiles({name:'rides.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...original,rides}))})
  await click('commit')
 }
 const archived=async()=>p.evaluate(()=>new Promise((resolve,reject)=>{
  const q=indexedDB.open('stride_athens',2)
  q.onsuccess=()=>{
   const s=q.result.transaction('progress').objectStore('progress').get('now')
   s.onsuccess=()=>{q.result.close();resolve(s.result?.rides?.length)}
   s.onerror=()=>reject(s.error)
  }
  q.onerror=()=>reject(q.error)
 }))
 await enter()
 await upload(original.rides.slice(0,1))
 assert.equal(await archived(),1)
 await cd.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:1024})
 const {overrideActive,quota,usage}=await cd.send('Storage.getUsageAndQuota',{origin})
 console.log(ctx.browser().version(),'test quota bytes',quota,'usage',usage,'override',overrideActive)
 assert.ok(overrideActive&&usage>quota)
 // Allow the prior storage estimate to expire before trying a larger save.
 await p.waitForTimeout(35000)
 await enter()
 await p.evaluate(()=>{window.notices=[]; new MutationObserver(()=>{const n=document.querySelector(".notice");if(n)window.notices.push(n.textContent)}).observe(document.body,{childList:true})})
 const requested=Array.from({length:16},(_,i)=>original.rides[i%4])
 await upload(requested)
 await p.waitForTimeout(900)
 console.log("saved",await archived(),"notifications",await p.evaluate(()=>[...new Set(window.notices)]))
 await p.waitForFunction(()=>window.notices.some(v=>/Storage unavailable.*Export it/.test(v)),null,{timeout:6500})
 const rescue=await exportSave()
 const proof=d=>d.rides.map(r=>[r.id,r.ticks,r.version,r.steps,r.result])
 assert.deepEqual(proof(rescue),proof({rides:requested}),'Complete archive must remain exportable after write failure')
 assert.equal(await archived(),1)
 await cd.send('Storage.overrideQuotaForOrigin',{origin})
 await enter()
 assert.equal((await exportSave()).rides.length,1,'Last committed save survived the rejected write')
 await upload(rescue.rides)
 assert.equal(await archived(),16)
 await enter()
 assert.deepEqual(proof(await exportSave()),proof({rides:requested}))
 assert.deepEqual(errors,[])
 console.log('Exported 16 entries covering four rides after quota failure. Prior save survived reload. Reimport after restoring quota matched steps, ticks, versions and results.')
}finally{await ctx.close();await browser?.close()}
