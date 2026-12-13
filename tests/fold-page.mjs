import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4215/kit/#foldRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#foldRide')
 await target.locator('#foldGo').click()
 await p.waitForFunction(()=>document.querySelector('#foldRide video').currentTime>.25)
 await target.locator('#foldGo').click()
 await target.locator('[data-frame="50"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#foldRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.foldBar output').first().innerText(),'Tick '+(829+frame))
 }
 await wait(50)
 await target.locator('#foldPrev').click()
 await wait(49)
 await target.locator('#foldNext').click()
 await wait(50)
 await target.locator('#foldRev').selectOption('both')
 await target.locator('[data-frame="57"]').click()
 await wait(57)
 assert.equal(await target.locator('#oldKnee').innerText(),'136.3°')
 assert.equal(await target.locator('#newKnee').innerText(),'95.0°')
 assert.match(await target.locator("#inclination").innerText(),/28.2°.*35.4°/)
 assert.equal(await target.locator('#foldCursor').getAttribute('transform'),'translate(496.8 0)')
 await p.evaluate(()=>document.querySelector('#foldRide').scrollIntoView())
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 await p.screenshot({path:'../fold-desktop.jpg',quality:91})
 await target.locator('#foldRev').selectOption('past')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#foldView').selectOption('side')
 assert.ok(await crop.isHidden())
 await p.setViewportSize({width:375,height:800})
 await target.locator('#foldView').selectOption('follow')
 await target.locator('#foldRate').selectOption('1')
 await target.locator('#foldRev').selectOption('now')
 await target.locator('[data-frame="67"]').click()
 await wait(67)
 await p.evaluate(()=>document.querySelector('#foldRide').scrollIntoView())
 await p.screenshot({path:'../fold-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.foldBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  for(const sel of ['#fieldRide925 video']){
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
 console.log('Trackside and Follow, seek and step, transport, comparison, 375 px crop passed.',r)
}finally{await b.close()}
