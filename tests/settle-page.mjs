import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:890}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4345/kit/#settleRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#settleRide')
 const click=sel=>target.locator(sel).click()
 await click('#settleGo')
 await p.waitForFunction(()=>document.querySelector('#settleRide video').currentTime>.25)
 await click('#settleGo')
 const at=async i=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#settleRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*24)===i},i)
  const tick=5660+i
  assert.equal(await target.locator('output').innerText(),'Tick '+tick)
  assert.match(await target.locator('#settleDelta').innerText(),/Sideways travel/)
  const offsets=await target.evaluate(o=>['priorSettle','currentSettle'].map(id=>parseFloat(o.querySelector('#'+id).innerText)))
  if(i===92)assert.match(await target.locator('#settleDelta').innerText(),/15[.]95 mm .*1[.]91 mm/)
  if(i===59)assert.deepEqual(offsets,[15.6, 15.6])
  if(i===60)assert.deepEqual(offsets,[16.1, 16.1])
  if(i===67){
   assert.deepEqual(offsets,[19.7, 19.7])
   assert.match(await target.locator('#settleStatus').innerText(),/left fore and right fore/)
  }
 }
 await click('[data-frame="60"]');await at(60)
 await click('#settlePrev');await at(59)
 await click('#settleNext');await at(60)
 await click('#settlePrev');await at(59)
 await click('[data-frame="91"]');await at(91)
 await click('#settleNext');await at(92)
 await click('[data-frame="0"]');await at(0)
 await click('#settlePrev');await at(119)
 await click('#settleNext');await at(0)
 await click('[data-frame="60"]');await at(60)
 await target.locator('#settleView').selectOption('close')
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 const top=()=>target.evaluate(o=>o.scrollIntoView())
 await top()
 await p.screenshot({path:'../settle-desktop942.jpg',quality:94})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#settleRev').selectOption('now')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#settleView').selectOption('side')
 assert.ok(await crop.isHidden())
 await target.locator('#settleRate').selectOption('.5')
 await click('[data-frame="67"]');await at(67)
 await top()
 await p.screenshot({path:'../settle-mobile942.jpg',quality:94})
 assert.ok(await target.evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 assert.ok(await target.locator('button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)))
 const media=await target.evaluate(async o=>{
  const v=o.querySelector('video'),live=o.querySelector('#arenaRide942 video')
  live.muted=true;await live.play();live.pause()
  return [v.videoWidth,v.videoHeight,v.duration,live.videoWidth,live.videoHeight]
 })
 assert.deepEqual(media,[1360,384,5,960,540])
 assert.deepEqual(errors,[])
 console.log('Play, reverse, both forefeet, clip wrap, zoom, 375 px comparison passed',media)
}finally{await b.close()}
