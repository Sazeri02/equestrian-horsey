import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.BASE||'http://localhost:5173/')
 const click=name=>p.locator('[data-act="'+name+'"]').first().click()
 if(process.argv.includes('--offline')){
  await click('settings');await click('tab3')
  await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('MB'))
  await click('offline')
  await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('verified')&&!!navigator.serviceWorker.controller)
  assert.ok(await p.evaluate(async()=>!!await caches.match('./orion.json')))
  await p.context().setOffline(true);await p.reload()
  await p.waitForSelector('.home')
  console.log('Offline pack contains Orion. Reloaded with networking disabled.')
 }
 await click('archive');await click('orion')
 await p.waitForSelector('#seek')
 const tick=async t=>{
  await p.waitForFunction(n=>document.querySelector('#seek')?.value===String(n),t)
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(0)))))
  assert.equal(await p.locator('#seek').inputValue(),String(t))
 }
 await tick(1029)
 assert.equal(await p.locator('#camname').innerText(),'Footwork')
 assert.equal(await p.locator('#speedplay').inputValue(),'0.25')
 await p.screenshot({path:'../orion928.jpg',quality:94})
 await click('next');await tick(1030)
 assert.match(await p.locator('#moment').innerText(),/Release/)
 await click('prev');await tick(1029)
 await click('cam')
 assert.equal(await p.locator('#camname').innerText(),'Grandstand')
 await click('cam')
 assert.equal(await p.locator('#camname').innerText(),'Follow')
 for(let j=0;j<6;j++)await click('cam')
 assert.equal(await p.locator('#camname').innerText(),'Footwork')
 await click('play')
 await p.waitForFunction(()=>+document.querySelector('#seek').value>1033)
 for(const t of [1073,985,1024,1029]){
  await p.selectOption('#bookmark',String(t));await tick(t)
 }
 await p.setViewportSize({width:375,height:800})
 await tick(1029)
 await p.screenshot({path:'../orion-phone928.jpg',quality:92})
 assert.ok(await p.locator('.ride-ui').evaluate(e=>e.scrollWidth<=innerWidth&&e.getBoundingClientRect().top>innerHeight*.45))
 await click('back')
 await p.waitForSelector('[data-act=orion]')
 assert.deepEqual(errors,[])
 console.log('Footwork opens paused, supports stepping and time jumps, cycles eight replay cameras, fits 375 px and exits to Replays.')
}finally{await browser.close()}
