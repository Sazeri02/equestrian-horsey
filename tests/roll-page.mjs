import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4217/kit/#rollRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#rollRide')
 await target.locator('#rollGo').click()
 await p.waitForFunction(()=>document.querySelector('#rollRide video').currentTime>.25)
 await target.locator('#rollGo').click()
 await target.locator('[data-frame="45"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#rollRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.rollBar output').first().innerText(),'Tick '+(985+frame))
 }
 await wait(45)
 await target.locator('#rollPrev').click()
 await wait(44)
 await target.locator('#rollNext').click()
 await wait(45)
 await target.locator('#rollRev').selectOption('both')
 await target.locator('[data-frame="44"]').click()
 await wait(44)
 assert.equal(await target.locator('#priorRoll').innerText(),'212.2 mm')
 assert.equal(await target.locator('#currentRoll').innerText(),'130.6 mm')
 assert.match(await target.locator("#rollPace").innerText(),/0.0 mm.*75.6 mm/)
 assert.equal(await target.locator('#rollCursor').getAttribute('transform'),'translate(383.4947368421053 0)')
 await p.evaluate(()=>document.querySelector('#rollRide').scrollIntoView())
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 await p.screenshot({path:'../roll-desktop.jpg',quality:91})
 await target.locator('#rollRev').selectOption('past')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#rollView').selectOption('side')
 assert.ok(await crop.isHidden())
 await p.setViewportSize({width:375,height:800})
 await target.locator('#rollView').selectOption('follow')
 await target.locator('#rollRate').selectOption('1')
 await target.locator('#rollRev').selectOption('now')
 await target.locator('[data-frame="67"]').click()
 await wait(67)
 await p.evaluate(()=>document.querySelector('#rollRide').scrollIntoView())
 await p.screenshot({path:'../roll-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.rollBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  for(const sel of ['#fieldRide927 video']){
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
