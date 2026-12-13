import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4200/kit/#reach',{waitUntil:'domcontentloaded'})
 const target=p.locator('#reach')
 await target.locator('#reachGo').click()
 await p.waitForFunction(()=>document.querySelector('#reach video').currentTime>.25)
 await target.locator('#reachGo').click()
 await target.locator('[data-frame="36"]').click()
 const wait=async frame=>{
  await p.waitForTimeout(500);console.log(frame,await p.locator("#reach video").evaluate(v=>[v.currentTime,v.paused,v.seeking,v.readyState,v.duration,v.seekable.length,v.seekable.length&&v.seekable.end(0),v.buffered.length&&v.buffered.end(0),v.error?.message]))
  await p.waitForFunction(i=>{const v=document.querySelector('#reach video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('output').innerText(),'Tick '+(564+frame*4))
 }
 await wait(36)
 await target.locator('#reachPrev').click()
 await wait(35)
 await target.locator('#reachNext').click()
 await wait(36)
 await target.locator('#reachRev').selectOption('both')
 await target.locator('[data-frame="38"]').click()
 await wait(38)
 await p.evaluate(()=>document.querySelector('#reach').scrollIntoView())
 await p.screenshot({path:'../reach-desktop.jpg',quality:91})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#reachView').selectOption('follow')
 await target.locator('#reachRate').selectOption('1')
 await target.locator('#reachRev').selectOption('now')
 await target.locator('[data-frame="43"]').click()
 await wait(43)
 await p.evaluate(()=>document.querySelector('#reach').scrollIntoView())
 await p.screenshot({path:'../reach-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.reachBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 console.log('Trackside and Follow, seek and step, transport, comparison, 375 px crop passed.',r)
}finally{await b.close()}
