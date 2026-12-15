import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
const out=process.env.OUT||'../circuit-ui'
mkdirSync(out,{recursive:true})
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1240,height:740}})
p.setDefaultTimeout(90000)
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
const act=a=>p.locator('[data-act="'+a+'"]').first().click({timeout:60000})
const shot=n=>p.screenshot({path:out+'/'+n+'.jpg',quality:88})
try{
 await p.goto(process.env.BASE||'http://localhost:5330/?graphics=gl')
 await p.waitForSelector('[data-act=circuit]',{timeout:60000})
 await shot('home')
 await act('circuit')
 const titles=new Set()
 for(let i=0;i<10;i++){
  await act('city'+i)
  const names=await p.locator('#track option').allTextContents()
  assert.equal(names.length,10)
  assert.ok(names[0].startsWith('Masters · ')&&names[1].startsWith('Jump-off · '))
  assert.match(await p.locator('#courseInfo').innerText(),/(18|19|20) efforts/i)
  titles.add(names[0]);titles.add(names[1])
 }
 assert.equal(titles.size,20)
 await act('city5')
 const portraits=p.locator('.stable button')
 assert.equal(await portraits.count(),6)
 await p.locator('.stable img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())))
 const builds=new Set()
 for(let i=0;i<6;i++){
  await portraits.nth(i).click()
  assert.equal(await p.inputValue('#mount'),String(i))
  assert.equal(await p.locator('.stable [aria-pressed=true]').count(),1)
  assert.equal(await portraits.nth(i).getAttribute('aria-pressed'),'true')
  builds.add(await p.locator('#build').innerText())
 }
 assert.equal(builds.size,6)
 await p.selectOption('#mount','3')
 assert.equal(await portraits.nth(3).getAttribute('aria-pressed'),'true')
 await p.selectOption('#track','1')
 assert.match(await p.locator('#courseInfo').innerText(),/9 efforts/i)
 await p.selectOption('#surface','0')
 await shot('config')
 await p.setViewportSize({width:390,height:844})
 await portraits.nth(2).focus()
 await p.keyboard.press('Enter')
 assert.equal(await p.inputValue('#mount'),'2')
 await portraits.nth(3).click()
 await p.locator('#mount').scrollIntoViewIfNeeded()
 assert.ok(await p.locator('.tour').evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 await shot('phone')
 await p.setViewportSize({width:1240,height:740})
 await act('enterGP')
 console.log(await p.locator('h2').innerText())
 assert.match(await p.locator('.sheet').innerText(),/Selene/i)
 assert.match(await p.locator('h2').innerText(),/Vault sprint/i)
 await act('back')
 assert.equal(await p.inputValue('#surface'),'0')
 await act('city6')
 assert.equal(await p.inputValue('#mount'),'3')
 await portraits.nth(5).click()
 await p.selectOption('#track','0')
 await act('enterGP')
 assert.match(await p.locator('h2').innerText(),/Riviera Masters/i)
 await shot('brief')
 await act('start')
 await p.waitForSelector('#hud',{timeout:90000})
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
 assert.deepEqual(saved,{site:6,mount:5,sand:true})
 await p.reload();await act('archive');await p.locator('[data-act=watch0]').waitFor({timeout:60000})
 assert.match(await p.locator('[data-act=watch0]').innerText(),/VESPER/i)
 await act('watch0');await p.waitForSelector('#camname',{timeout:60000});await shot('replay')
 console.log('Monaco replay restored')
 assert.deepEqual(errors,[])
}finally{await b.close()}
