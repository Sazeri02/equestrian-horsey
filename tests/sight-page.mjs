import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:890}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4340/kit/#sightRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#sightRide')
 const click=sel=>target.locator(sel).click()
 await click('#sightGo')
 await p.waitForFunction(()=>document.querySelector('#sightRide video').currentTime>.25)
 await click('#sightGo')
 const at=async i=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#sightRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*24)===i},i)
  const tick=626+i
  assert.equal(await target.locator('output').innerText(),'Tick '+tick)
  assert.match(await target.locator('#sightDelta').innerText(),/Fore shoes/)
  const gaps=await target.evaluate(o=>['priorSight','currentSight'].map(id=>parseFloat(o.querySelector('#'+id).innerText)))
  if(i===89)assert.deepEqual(gaps,[16.7, 28.8])
  if(i===90)assert.deepEqual(gaps,[16.9, 29.0])
  if(i===97){
   assert.deepEqual(gaps,[17.6, 29.2])
   assert.match(await target.locator('#sightStatus').innerText(),/left fore and right fore/)
  }
 }
 await click('[data-frame="90"]');await at(90)
 await click('#sightPrev');await at(89)
 await click('#sightNext');await at(90)
 await click('#sightPrev');await at(89)
 await click('[data-frame="0"]');await at(0)
 await click('#sightPrev');await at(119)
 await click('#sightNext');await at(0)
 await click('[data-frame="90"]');await at(90)
 await target.locator('#sightView').selectOption('close')
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 const top=()=>target.evaluate(o=>o.scrollIntoView())
 await top()
 await p.screenshot({path:'../sight-desktop939.jpg',quality:94})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#sightRev').selectOption('now')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#sightView').selectOption('side')
 assert.ok(await crop.isHidden())
 await target.locator('#sightRate').selectOption('.5')
 await click('[data-frame="97"]');await at(97)
 await top()
 await p.screenshot({path:'../sight-mobile939.jpg',quality:94})
 assert.ok(await target.evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 assert.ok(await target.locator('button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)))
 const media=await target.evaluate(async o=>{
  const v=o.querySelector('video'),live=o.querySelector('#arenaRide939 video')
  live.muted=true;await live.play();live.pause()
  return [v.videoWidth,v.videoHeight,v.duration,live.videoWidth,live.videoHeight]
 })
 assert.deepEqual(media,[1360,384,5,960,540])
 assert.deepEqual(errors,[])
 console.log('Play, reverse, both forefeet, clip wrap, zoom, 375 px comparison passed',media)
}finally{await b.close()}
