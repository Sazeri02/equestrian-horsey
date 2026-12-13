import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4209/kit/#poll',{waitUntil:'domcontentloaded'})
 const target=p.locator('#poll')
 await target.locator('#pollGo').click()
 await p.waitForFunction(()=>document.querySelector('#poll video').currentTime>.25)
 await target.locator('#pollGo').click()
 await target.locator('[data-frame="38"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#poll video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.pollBar output').first().innerText(),'Tick '+(564+frame*4))
 }
 await wait(38)
 await target.locator('#pollPrev').click()
 await wait(37)
 await target.locator('#pollNext').click()
 await wait(38)
 await target.locator('#pollRev').selectOption('both')
 await target.locator('[data-frame="21"]').click()
 await wait(21)
 assert.equal(await target.locator('#pastFace').innerText(),'59.1°')
 assert.equal(await target.locator('#nowFace').innerText(),'14.8°')
 assert.equal(await target.locator('#pollCursor').getAttribute('transform'),'translate(252 0)')
 await p.evaluate(()=>document.querySelector('#poll').scrollIntoView())
 await p.screenshot({path:'../poll-desktop.jpg',quality:91})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#pollView').selectOption('follow')
 await target.locator('#pollRate').selectOption('1')
 await target.locator('#pollRev').selectOption('now')
 await target.locator('[data-frame="46"]').click()
 await wait(46)
 await p.evaluate(()=>document.querySelector('#poll').scrollIntoView())
 await p.screenshot({path:'../poll-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.pollBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  await target.locator('#sidePoll summary').click()
  await p.locator("#sound919 details summary").click()
  for(const sel of ['#sidePoll video','#sound919 video[src$="live-stadium919.mp4"]','#sound919 video[src$="live919.mp4"]']){
   const v=p.locator(sel)
   await v.scrollIntoViewIfNeeded()
   const clip=await v.evaluate(async el=>{el.muted=true;await el.play();return [el.videoWidth,el.videoHeight,el.duration]})
   await p.waitForFunction(sel=>document.querySelector(sel).currentTime>.2,sel)
   await v.evaluate(el=>el.pause())
   assert.ok(clip[0]>=720&&clip[2]>3)
   console.log(sel,clip)
  }
  const sound=p.locator('#sound919 audio')
  assert.equal(await sound.count(),4)
  for(const [i,seconds] of [58.72,6.15,10.77,3.88].entries()){
   const a=sound.nth(i)
   const n=await a.evaluate(async el=>{el.muted=true;await el.play();return el.duration})
   assert.ok(Math.abs(n-seconds)<.1)
   assert.equal(await p.locator('#sound919 audio').evaluateAll(list=>list.filter(el=>!el.paused).length),1)
  }
  assert.equal(await p.locator('#sound919').evaluate(s=>s.scrollWidth<=innerWidth),true)
  console.log('Four recordings play individually')
  assert.deepEqual(errors,[])
 }
 console.log('Trackside and Follow, seek and step, transport, comparison, 375 px crop passed.',r)
}finally{await b.close()}
