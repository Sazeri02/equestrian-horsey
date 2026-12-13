import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 p.setDefaultTimeout(75000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.BASE||'http://localhost:5173/')
 const click=name=>p.locator('[data-act="'+name+'"]').first().click()
 if(process.argv.includes('--offline')){
  await click('settings');await click('tab3')
  await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('MB'))
  await click('offline')
  await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('verified')&&!!navigator.serviceWorker.controller)
  assert.ok(await p.evaluate(async()=>!!await caches.match('./rounds.json')))
  await p.context().setOffline(true);await p.reload()
  await p.waitForSelector('.home')
  console.log('Offline pack contains the first vertical. Reloaded with networking disabled.')
 }
 await click('archive');await click('rise')
 await p.waitForSelector('#seek')
 const tick=async t=>{
  await p.waitForFunction(n=>document.querySelector('#seek')?.value===String(n),t)
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(0)))))
  assert.equal(await p.locator('#seek').inputValue(),String(t))
 }
 const lean=async()=>parseFloat((await p.locator('#insight').innerText()).split('·')[1])
 await tick(796)
 assert.equal(await p.locator('#camname').innerText(),'Portrait')
 assert.equal(await p.locator('#speedplay').inputValue(),'0.25')
 const now=await lean()
 console.log('Current',now)
 await p.screenshot({path:'../rise929.jpg',quality:95})
 await click('attempt1');await tick(796)
 console.log('Earlier',await lean())
 assert.ok(now>await lean()+10)
 await p.screenshot({path:'../early929.jpg',quality:95})
 await click('prev');await tick(795);await click('attempt0');await tick(795)
 await click('next');await tick(796);assert.equal(await lean(),now)
 await click('play')
 await p.waitForFunction(()=>+document.querySelector('#seek').value>803)
 for(const t of [828,875,747,781,800,796]){
  await p.selectOption('#bookmark',String(t));await tick(t)
  if(t===828||t===875||t===747){
   const a=await lean();await click('attempt1');await tick(t)
   assert.equal(await lean(),a);await click('attempt0');await tick(t)
  }
 }
 await p.setViewportSize({width:375,height:800})
 await tick(796)
 await p.screenshot({path:'../rise-phone929.jpg',quality:94})
 assert.ok(await p.locator('.ride-ui').evaluate(e=>e.scrollWidth<=innerWidth&&e.getBoundingClientRect().top>innerHeight*.45))
 await click('cam');await click('attempt1');await tick(796)
 assert.equal(await p.locator('#camname').innerText(),'Footwork')
 await click('back');await p.waitForSelector('[data-act=rise]')
 assert.deepEqual(errors,[])
 console.log('Rider comparison, measurements, backward and forward steps, matching crest, approach and landing, camera, speed and narrow screen passed.')
}finally{await browser.close()}
