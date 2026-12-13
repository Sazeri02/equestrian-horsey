import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:890}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4343/kit/#leatherRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#leatherRide')
 const click=sel=>target.locator(sel).click()
 await click('#leatherGo')
 await p.waitForFunction(()=>document.querySelector('#leatherRide video').currentTime>.25)
 await click('#leatherGo')
 const at=async i=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#leatherRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*24)===i},i)
  const tick=656+i
  assert.equal(await target.locator('output').innerText(),'Tick '+tick)
  assert.match(await target.locator('#leatherDelta').innerText(),/Visible length/)
  const drops=await target.evaluate(o=>['priorLeather','currentLeather'].map(id=>parseFloat(o.querySelector('#'+id).innerText)))
  if(i===59)assert.deepEqual(drops,[25.4, 65.0])
  if(i===60)assert.deepEqual(drops,[25.4, 62.2])
  if(i===67){
   assert.deepEqual(drops,[25.4, 64.2])
   assert.match(await target.locator('#leatherStatus').innerText(),/left fore and right fore/)
  }
 }
 await click('[data-frame="60"]');await at(60)
 await click('#leatherPrev');await at(59)
 await click('#leatherNext');await at(60)
 await click('#leatherPrev');await at(59)
 await click('[data-frame="78"]');await at(78)
 await click('#leatherNext');await at(79)
 await click('[data-frame="0"]');await at(0)
 await click('#leatherPrev');await at(119)
 await click('#leatherNext');await at(0)
 await click('[data-frame="60"]');await at(60)
 await target.locator('#leatherView').selectOption('close')
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 const top=()=>target.evaluate(o=>o.scrollIntoView())
 await top()
 await p.screenshot({path:'../leather-desktop941.jpg',quality:94})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#leatherRev').selectOption('now')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#leatherView').selectOption('side')
 assert.ok(await crop.isHidden())
 await target.locator('#leatherRate').selectOption('.5')
 await click('[data-frame="67"]');await at(67)
 await top()
 await p.screenshot({path:'../leather-mobile941.jpg',quality:94})
 assert.ok(await target.evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 assert.ok(await target.locator('button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)))
 const media=await target.evaluate(async o=>{
  const v=o.querySelector('video'),live=o.querySelector('#arenaRide941 video')
  live.muted=true;await live.play();live.pause()
  return [v.videoWidth,v.videoHeight,v.duration,live.videoWidth,live.videoHeight]
 })
 assert.deepEqual(media,[1360,384,5,960,540])
 assert.deepEqual(errors,[])
 console.log('Play, reverse, both forefeet, clip wrap, zoom, 375 px comparison passed',media)
}finally{await b.close()}
