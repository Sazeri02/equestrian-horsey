import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:890}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4332/kit/#tiersRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#tiersRide')
 const click=sel=>target.locator(sel).click()
 await click('#tiersGo')
 await p.waitForFunction(()=>document.querySelector('#tiersRide video').currentTime>.25)
 await click('#tiersGo')
 const at=async i=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#tiersRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*24)===i},i)
  const tick=i<60?1660+i*5:466+(i-60)*5
  assert.equal(await target.locator('output').innerText(),'Tick '+tick)
  const a=await target.evaluate(o=>['priorTiers','currentTiers'].map(id=>Number(o.querySelector('#'+id).innerText.replaceAll(',',''))))
  assert.ok(a[0]>100000&&a[1]<=a[0]&&a[1]>0)
 }
 await click('[data-frame="59"]');await at(59)
 await click('#tiersNext');await at(60)
 await click('#tiersPrev');await at(59)
 await click('[data-frame="0"]');await at(0)
 await click('#tiersPrev');await at(119)
 await click('#tiersNext');await at(0)
 await target.locator('#tiersView').selectOption('close')
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 const top=()=>target.evaluate(o=>o.scrollIntoView())
 await top()
 await p.screenshot({path:'../tiers-desktop932.jpg',quality:94})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#tiersRev').selectOption('now')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#tiersView').selectOption('side')
 assert.ok(await crop.isHidden())
 await target.locator('#tiersRate').selectOption('.5')
 await click('[data-frame="95"]');await at(95)
 await top()
 await p.screenshot({path:'../tiers-mobile932.jpg',quality:94})
 assert.ok(await target.evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 const media=await target.evaluate(async o=>{
  const v=o.querySelector('video'),live=o.querySelector('#arenaRide932 video')
  live.muted=true;await live.play();live.pause()
  return [v.videoWidth,v.videoHeight,v.duration,live.videoWidth,live.videoHeight]
 })
 assert.deepEqual(media,[1360,384,5,960,540])
 assert.deepEqual(errors,[])
 console.log('Play, reverse, camera cut, clip wrap, zoom, 375 px comparison passed',media)
}finally{await b.close()}
