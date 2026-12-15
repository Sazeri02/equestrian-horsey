import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
const out=process.env.OUT||'../athens-night'
mkdirSync(out,{recursive:true})
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1240,height:740}})
p.setDefaultTimeout(180000)
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
const act=a=>p.locator('[data-act="'+a+'"]').first().click({timeout:150000})
const shot=n=>p.screenshot({path:out+'/'+n+'.jpg',quality:88})
try{
 await p.goto(process.env.BASE||'http://localhost:5330/?graphics=gl')
 await p.waitForSelector('[data-act=circuit]',{timeout:150000})
 await shot('home')
 await act('circuit')
 assert.equal(await p.inputValue('#athensLight'),'0')
 await p.selectOption('#athensLight','1')
 await p.selectOption('#mount','5')
 await shot('settings')
 await act('city7')
 assert.equal(await p.locator('#athensLight').count(),0)
 await act('city0')
 assert.equal(await p.inputValue('#athensLight'),'1')
 await p.setViewportSize({width:375,height:790})
 await p.locator('#athensLight').scrollIntoViewIfNeeded()
 assert.ok(await p.locator('.tour').evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 await shot('phone')
 await p.setViewportSize({width:1240,height:740})
 await p.selectOption('#surface','1')
 await act('enterGP')
 assert.match(await p.locator('.sheet').innerText(),/Floodlights/i)
 await act('back')
 assert.equal(await p.inputValue('#athensLight'),'1')
 await p.selectOption('#surface','0')
 await act('enterGP')
 assert.match(await p.locator('h2').innerText(),/Attica Marathon/i)
 const plans=new Set()
 for(let i=0;i<4;i++){
  const stage=p.locator('[data-stage="'+i+'"]')
  await stage.click()
  assert.equal(await stage.getAttribute('aria-pressed'),'true')
  plans.add(await p.locator('#course').evaluate(e=>e.toDataURL()))
  await shot(i?'stage'+i:'brief')
 }
 assert.equal(plans.size,4)
 await p.setViewportSize({width:390,height:844})
 await p.locator('[data-stage="2"]').click()
 assert.ok(await p.locator('.maptabs').evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 await p.locator('.keyline').scrollIntoViewIfNeeded()
 await shot('study')
 await p.setViewportSize({width:1240,height:740})
 await act('start')
 await p.waitForSelector('#hud',{timeout:90000})
 assert.equal(await p.locator('[data-held=long]').count(),1)
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 // A timer can expire before a software-rendered ride has started.
 // Check actual forward travel and fail if the game pauses itself.
 await p.waitForFunction(()=>document.querySelector('[data-act=continue]')||
  parseFloat(document.getElementById('pace')?.textContent||'0')>=2)
 assert.equal(await p.locator('[data-act=continue]').count(),0,'Ride was interrupted')
 assert.match(await p.locator('#hud').innerText(),/canter/i)
 await shot('ride')
 console.log((await p.locator('body').innerText()).slice(-220))
 await p.keyboard.press('Escape')
 await p.waitForSelector('[data-act=continue]')
 await shot('paused')
 await act('retire');await act('retired')
 // The retirement sheet appears before the asynchronous IndexedDB
 // write completes. Wait for the write to commit before navigating away.
 await p.locator('[data-act=last]').waitFor()
 const saved=await p.evaluate(async()=>{
  const db=await new Promise((resolve,reject)=>{
   const q=indexedDB.open('stride_athens')
   q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
  })
  try{
   return await new Promise((resolve,reject)=>{
    const q=db.transaction('progress').objectStore('progress').get('now')
    q.onsuccess=()=>resolve(q.result?.rides?.[0]?.c?.circuit)
    q.onerror=()=>reject(q.error)
   })
  }finally{db.close()}
 })
 assert.deepEqual(saved,{site:0,mount:5,sand:false,floodlights:true})
 await p.reload();await act('archive');await p.locator('[data-act=watch0]').waitFor({timeout:150000})
 assert.match(await p.locator('[data-act=watch0]').innerText(),/VESPER/i)
 await act('watch0');await p.waitForSelector('#camname',{timeout:150000});await shot('replay')
 console.log('Athens night replay restored')
 assert.deepEqual(errors,[])
}finally{await b.close()}
