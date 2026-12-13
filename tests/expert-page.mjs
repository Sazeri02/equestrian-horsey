import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4214/kit/#expertRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#expertRide')
 await target.locator('#expertGo').click()
 await p.waitForFunction(()=>document.querySelector('#expertRide video').currentTime>.25)
 await target.locator('#expertGo').click()
 await target.locator('[data-frame="50"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#expertRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.expertBar output').first().innerText(),'Tick '+(829+frame))
 }
 await wait(50)
 await target.locator('#expertPrev').click()
 await wait(49)
 await target.locator('#expertNext').click()
 await wait(50)
 await target.locator('#expertRev').selectOption('both')
 await target.locator('[data-frame="44"]').click()
 await wait(44)
 assert.equal(await target.locator('#earlyGap').innerText(),'110.9 mm')
 assert.equal(await target.locator('#lateGap').innerText(),'0.0 mm')
 assert.match(await target.locator("#tempoNow").innerText(),/5.09 m.*5.16 m/)
 assert.equal(await target.locator('#expertCursor').getAttribute('transform'),'translate(383.4947368421053 0)')
 await p.evaluate(()=>document.querySelector('#expertRide').scrollIntoView())
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 await p.screenshot({path:'../expert-desktop.jpg',quality:91})
 await target.locator('#expertRev').selectOption('past')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#expertView').selectOption('side')
 assert.ok(await crop.isHidden())
 await p.setViewportSize({width:375,height:800})
 await target.locator('#expertView').selectOption('follow')
 await target.locator('#expertRate').selectOption('1')
 await target.locator('#expertRev').selectOption('now')
 await target.locator('[data-frame="67"]').click()
 await wait(67)
 await p.evaluate(()=>document.querySelector('#expertRide').scrollIntoView())
 await p.screenshot({path:'../expert-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.expertBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  for(const sel of ['#fieldRide924 video']){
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
