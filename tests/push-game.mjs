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
  assert.ok(await p.evaluate(async()=>!!await caches.match('./thalia.json')))
  await p.context().setOffline(true);await p.reload()
  await p.waitForSelector('.home')
  console.log('Offline pack contains Thalia. Reloaded with networking disabled.')
 }
 await click('archive');await click('push')
 await p.waitForSelector('#seek')
 const tick=async t=>{
  await p.waitForFunction(n=>document.querySelector('#seek')?.value===String(n),t)
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(0)))))
  assert.equal(await p.locator('#seek').inputValue(),String(t))
 }
 await tick(1050)
 assert.equal(await p.locator('#camname').innerText(),'Footwork')
 assert.equal(await p.locator('#speedplay').inputValue(),'0.25')
 const contact=()=>p.locator('#insight').innerText()
 assert.match(await contact(),/Left hind grounded/i)
 await p.screenshot({path:'../thalia928.jpg',quality:95})
 await click('attempt1');await tick(1050)
 assert.match(await contact(),/Hind feet clear/i)
 await p.screenshot({path:'../previous928.jpg',quality:94})
 await click('prev');await tick(1049)
 await click('attempt0');await tick(1049)
 assert.match(await contact(),/Left hind grounded/i)
 await click('next');await tick(1050)
 await click('play')
 await p.waitForFunction(()=>+document.querySelector('#seek').value>1057)
 for(const t of [1138,1096,1018,1056,1050]){
  await p.selectOption('#bookmark',String(t));await tick(t)
  if(t===1056)assert.match(await contact(),/Hind feet clear/i)
 }
 await p.setViewportSize({width:375,height:800})
 await tick(1050)
 await p.screenshot({path:'../thalia-phone928.jpg',quality:94})
 assert.ok(await p.locator('.ride-ui').evaluate(e=>e.scrollWidth<=innerWidth&&e.getBoundingClientRect().top>innerHeight*.45))
 await click('cam');await click('attempt1');await tick(1050)
 assert.equal(await p.locator('#camname').innerText(),'Follow')
 await click('back');await p.waitForSelector('[data-act=push]')
 assert.deepEqual(errors,[])
 console.log('Thalia switches at the same tick. Checked takeoff, contact, release, moments, camera, speed and narrow screen.')
}finally{await browser.close()}
