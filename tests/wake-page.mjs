import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:890}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4339/kit/#wakeRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#wakeRide')
 const click=sel=>target.locator(sel).click()
 await click('#wakeGo')
 await p.waitForFunction(()=>document.querySelector('#wakeRide video').currentTime>.25)
 await click('#wakeGo')
 const at=async i=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#wakeRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*24)===i},i)
  const tick=656+i
  assert.equal(await target.locator('output').innerText(),'Tick '+tick)
  assert.match(await target.locator('#wakeDelta').innerText(),/Centre tip/)
  const angles=await target.evaluate(o=>['priorWake','currentWake'].map(id=>parseFloat(o.querySelector('#'+id).innerText)))
  if(i===59)assert.deepEqual(angles,[4.4, 9.8])
  if(i===60)assert.deepEqual(angles,[4.4, 10.0])
  if(i===67){
   assert.deepEqual(angles,[5.1, 10.8])
   assert.match(await target.locator('#wakeStatus').innerText(),/left fore and right fore/)
  }
 }
 await click('[data-frame="60"]');await at(60)
 await click('#wakePrev');await at(59)
 await click('#wakeNext');await at(60)
 await click('#wakePrev');await at(59)
 await click('[data-frame="0"]');await at(0)
 await click('#wakePrev');await at(119)
 await click('#wakeNext');await at(0)
 await target.locator('#wakeView').selectOption('follow')
 await click('[data-frame="79"]');await at(79)
 assert.equal(await target.locator('.wakeBox video').evaluate(v=>v.offsetTop),-await target.locator('.wakeBox').evaluate(v=>v.clientHeight))
 await target.locator('#wakeView').selectOption('close')
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 const top=()=>target.evaluate(o=>o.scrollIntoView())
 await top()
 await p.screenshot({path:'../wake-desktop938.jpg',quality:94})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#wakeRev').selectOption('now')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#wakeView').selectOption('side')
 assert.ok(await crop.isHidden())
 await target.locator('#wakeRate').selectOption('.5')
 await click('[data-frame="67"]');await at(67)
 await top()
 await p.screenshot({path:'../wake-mobile938.jpg',quality:94})
 assert.ok(await target.evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 assert.ok(await target.locator('button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)))
 const media=await target.evaluate(async o=>{
  const v=o.querySelector('video'),live=o.querySelector('#arenaRide938 video')
  live.muted=true;await live.play();live.pause()
  return [v.videoWidth,v.videoHeight,v.duration,live.videoWidth,live.videoHeight]
 })
 assert.deepEqual(media,[1360,768,5,960,540])
 assert.deepEqual(errors,[])
 console.log('Play, reverse, both forefeet, clip wrap, zoom, 375 px comparison passed',media)
}finally{await b.close()}
