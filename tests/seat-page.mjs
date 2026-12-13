import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4206/kit/#seat',{waitUntil:'domcontentloaded'})
 const target=p.locator('#seat')
 await target.locator('#seatGo').click()
 await p.waitForFunction(()=>document.querySelector('#seat video').currentTime>.25)
 await target.locator('#seatGo').click()
 await target.locator('[data-frame="38"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#seat video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.seatBar output').first().innerText(),'Tick '+(564+frame*4))
 }
 await wait(38)
 await target.locator('#seatPrev').click()
 await wait(37)
 await target.locator('#seatNext').click()
 await wait(38)
 await target.locator('#seatRev').selectOption('both')
 await target.locator('[data-frame="34"]').click()
 await wait(34)
 assert.equal(await target.locator('#pastAngle').innerText(),'35.1°')
 assert.equal(await target.locator('#nowAngle').innerText(),'46.5°')
 assert.equal(await target.locator('#seatCursor').getAttribute('transform'),'translate(408 0)')
 await p.evaluate(()=>document.querySelector('#seat').scrollIntoView())
 await p.screenshot({path:'../seat-desktop.jpg',quality:91})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#seatView').selectOption('follow')
 await target.locator('#seatRate').selectOption('1')
 await target.locator('#seatRev').selectOption('now')
 await target.locator('[data-frame="46"]').click()
 await wait(46)
 await p.evaluate(()=>document.querySelector('#seat').scrollIntoView())
 await p.screenshot({path:'../seat-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.seatBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  await target.locator('#sideSeat summary').click()
  for(const sel of ['#sideSeat video','#leftLead video','video[src$="live916.mp4"]']){
   const v=p.locator(sel)
   await v.scrollIntoViewIfNeeded()
   const clip=await v.evaluate(async el=>{el.muted=true;await el.play();return [el.videoWidth,el.videoHeight,el.duration]})
   await p.waitForFunction(sel=>document.querySelector(sel).currentTime>.2,sel)
   await v.evaluate(el=>el.pause())
   assert.ok(clip[0]>=720&&clip[2]>3)
   console.log(sel,clip)
  }
  const charts=p.locator('#leftLead details')
  await charts.locator('summary').click()
  assert.equal(await charts.locator('svg').count(),3)
  const samples=await charts.locator('svg').evaluateAll(list=>list.map(e=>e.querySelectorAll('rect').length))
  assert.ok(samples.every(c=>c>15))
  assert.ok(await charts.evaluate(el=>el.getBoundingClientRect().right<=innerWidth+1))
  console.log('Riding interval counts',samples)
  assert.deepEqual(errors,[])
 }
 console.log('Trackside and Follow, seek and step, transport, comparison, 375 px crop passed.',r)
}finally{await b.close()}
