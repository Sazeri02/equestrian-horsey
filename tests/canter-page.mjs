import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4210/kit/#canter',{waitUntil:'domcontentloaded'})
 const target=p.locator('#canter')
 await target.locator('#canterGo').click()
 await p.waitForFunction(()=>document.querySelector('#canter video').currentTime>.25)
 await target.locator('#canterGo').click()
 await target.locator('[data-frame="32"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#canter video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.canterBar output').first().innerText(),'Tick '+(344+frame*4))
 }
 await wait(32)
 await target.locator('#canterPrev').click()
 await wait(31)
 await target.locator('#canterNext').click()
 await wait(32)
 await target.locator('#canterRev').selectOption('both')
 await target.locator('[data-frame="24"]').click()
 await wait(24)
 assert.equal(await target.locator('#oldPollY').innerText(),'200.7 cm')
 assert.equal(await target.locator('#newPollY').innerText(),'191.2 cm')
 assert.equal(await target.locator('#canterCursor').getAttribute('transform'),'translate(288 0)')
 await p.evaluate(()=>document.querySelector('#canter').scrollIntoView())
 await p.screenshot({path:'../canter-desktop.jpg',quality:91})
 await p.setViewportSize({width:375,height:800})
 await target.locator('#canterView').selectOption('follow')
 await target.locator('#canterRate').selectOption('1')
 await target.locator('#canterRev').selectOption('now')
 await target.locator('[data-frame="64"]').click()
 await wait(64)
 await p.evaluate(()=>document.querySelector('#canter').scrollIntoView())
 await p.screenshot({path:'../canter-phone.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.canterBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,936,2,2,1,1,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  await target.locator('#sideCanter summary').click()
  await p.locator("#sound920 details summary").click()
  for(const sel of ['#sideCanter video','#sound920 video[src$="live-stadium920.mp4"]','#sound920 video[src$="live920.mp4"]']){
   const v=p.locator(sel)
   await v.scrollIntoViewIfNeeded()
   const clip=await v.evaluate(async el=>{el.muted=true;await el.play();return [el.videoWidth,el.videoHeight,el.duration]})
   await p.waitForFunction(sel=>document.querySelector(sel).currentTime>.2,sel)
   await v.evaluate(el=>el.pause())
   assert.ok(clip[0]>=720&&clip[2]>3)
   console.log(sel,clip)
  }
  assert.equal(await p.locator('#sound920').evaluate(s=>s.scrollWidth<=innerWidth),true)

  assert.deepEqual(errors,[])
 }
 console.log('Trackside and Follow, seek and step, transport, comparison, 375 px crop passed.',r)
}finally{await b.close()}
