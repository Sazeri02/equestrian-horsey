import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4204/kit/#landing',{waitUntil:'domcontentloaded'})
 const target=p.locator('#landing')
 await target.locator('#landingGo').click()
 await p.waitForFunction(()=>document.querySelector('#landing video').currentTime>.25)
 await target.locator('#landingGo').click()
 await target.locator('[data-frame="36"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#landing video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.landingBar output').first().innerText(),'Tick '+(564+frame*4))
 }
 await wait(36)
 await target.locator('#landingPrev').click()
 await wait(35)
 await target.locator('#landingNext').click()
 await wait(36)
 await target.locator('#landingRev').selectOption('both')
 await target.locator('[data-frame="38"]').click()
 await wait(38)
 assert.equal(await target.locator('#oldHeight').innerText(),'0.39 m')
 assert.equal(await target.locator('#newHeight').innerText(),'1.13 m')
 assert.equal(await target.locator('#readAt').getAttribute('transform'),'translate(456 0)')
 await p.evaluate(()=>document.querySelector('#landing').scrollIntoView())
 await p.screenshot({path:'../landing-desktop.jpg',quality:91})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#landingView').selectOption('follow')
 await target.locator('#landingRate').selectOption('1')
 await target.locator('#landingRev').selectOption('now')
 await target.locator('[data-frame="43"]').click()
 await wait(43)
 await p.evaluate(()=>document.querySelector('#landing').scrollIntoView())
 await p.screenshot({path:'../landing-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.landingBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  await target.locator('#liveSide summary').click()
  for(const sel of ['#liveSide video','#leftLead video','video[src$="live914.mp4"]']){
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
