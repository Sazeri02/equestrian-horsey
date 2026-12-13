import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:890}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4336/kit/#drawRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#drawRide')
 const click=sel=>target.locator(sel).click()
 await click('#drawGo')
 await p.waitForFunction(()=>document.querySelector('#drawRide video').currentTime>.25)
 await click('#drawGo')
 const at=async i=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#drawRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*24)===i},i)
  const tick=i<40?605+i*5:i<80?4030+(i-40)*5:21255+(i-80)*5
  assert.equal(await target.locator('output').innerText(),'Tick '+tick)
  const counts=await target.evaluate(o=>['priorDraw','currentDraw'].map(id=>Number(o.querySelector('#'+id).innerText.replaceAll(',',''))))
  if(i===59)assert.deepEqual(counts,[144989, 122689])
  if(i===60)assert.deepEqual(counts,[144597, 122197])
  if(i===105){
   assert.deepEqual(counts,[190175, 160075])
   assert.match(await target.locator('#drawStatus').innerText(),/Cross-country/)
  }
 }
 await click('[data-frame="60"]');await at(60)
 await click('#drawPrev');await at(59)
 await click('#drawNext');await at(60)
 await click('#drawPrev');await at(59)
 await click('[data-frame="0"]');await at(0)
 await click('#drawPrev');await at(119)
 await click('#drawNext');await at(0)
 await target.locator('#drawView').selectOption('close')
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 const top=()=>target.evaluate(o=>o.scrollIntoView())
 await top()
 await p.screenshot({path:'../draw-desktop936.jpg',quality:94})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#drawRev').selectOption('now')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#drawView').selectOption('side')
 assert.ok(await crop.isHidden())
 await target.locator('#drawRate').selectOption('.5')
 await click('[data-frame="105"]');await at(105)
 await target.locator('#drawView').selectOption('close')
 await top()
 await p.screenshot({path:'../draw-mobile936.jpg',quality:94})
 assert.ok(await target.evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 assert.ok(await target.locator('button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1)))
 const media=await target.evaluate(async o=>{
  const v=o.querySelector('video'),live=o.querySelector('#arenaRide936 video')
  live.muted=true;await live.play();live.pause()
  return [v.videoWidth,v.videoHeight,v.duration,live.videoWidth,live.videoHeight]
 })
 assert.deepEqual(media,[1360,384,5,960,540])
 assert.deepEqual(errors,[])
 console.log('Play, reverse, water entry, clip wrap, zoom, 375 px comparison passed',media)
}finally{await b.close()}
