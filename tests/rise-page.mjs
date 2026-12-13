import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4219/kit/#riseRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#riseRide')
 await target.locator('#riseGo').click()
 await p.waitForFunction(()=>document.querySelector('#riseRide video').currentTime>.25)
 await target.locator('#riseGo').click()
 await target.locator('[data-frame="53"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#riseRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.riseBar output').first().innerText(),'Tick '+(747+frame))
 }
 await wait(53)
 await target.locator('#risePrev').click()
 await wait(52)
 await target.locator('#riseNext').click()
 await wait(53)
 await target.locator('#riseRev').selectOption('both')
 await target.locator('[data-frame="49"]').click()
 await wait(49)
 assert.equal(await target.locator('#priorRise').innerText(),'39.5°')
 assert.equal(await target.locator('#currentRise').innerText(),'51.7°')
 assert.match(await target.locator("#risePace").innerText(),/0[.]125 s from takeoff/)
 assert.equal(await target.locator('#riseCursor').getAttribute('transform'),'translate(427.0736842105263 0)')
 await p.evaluate(()=>document.querySelector('#riseRide').scrollIntoView())
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 await p.screenshot({path:'../rise-desktop929.jpg',quality:91})
 await target.locator('#riseRev').selectOption('past')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#riseView').selectOption('side')
 assert.ok(await crop.isHidden())
 await p.setViewportSize({width:375,height:800})
 await target.locator('#riseView').selectOption('follow')
 await target.locator('#riseRate').selectOption('1')
 await target.locator('#riseRev').selectOption('now')
 await target.locator('[data-frame="67"]').click()
 await wait(67)
 await p.evaluate(()=>document.querySelector('#riseRide').scrollIntoView())
 await p.screenshot({path:'../rise-mobile929.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.riseBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  for(const sel of ['#arenaRide929 video']){
   const v=p.locator(sel)
   await v.scrollIntoViewIfNeeded()
   const clip=await v.evaluate(async el=>{el.muted=true;await el.play();return [el.videoWidth,el.videoHeight,el.duration]})
   await p.waitForFunction(sel=>document.querySelector(sel).currentTime>.2,sel)
   await v.evaluate(el=>el.pause())
   assert.ok(clip[0]>=720&&clip[2]>3)
   console.log(sel,clip)
  }


  assert.deepEqual(errors,[])
 }
 console.log('Broadside and Follow, seek and step, transport, comparison, 375 px crop passed.',r)
}finally{await b.close()}
