import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4230/kit/#extensionRide',{waitUntil:'domcontentloaded'})
 const target=p.locator('#extensionRide')
 await target.locator('#extensionGo').click()
 await p.waitForFunction(()=>document.querySelector('#extensionRide video').currentTime>.25)
 await target.locator('#extensionGo').click()
 await target.locator('[data-frame="58"]').click()
 const wait=async frame=>{
  await p.waitForFunction(i=>{const v=document.querySelector('#extensionRide video');return v.paused&&!v.seeking&&v.readyState>=2&&Math.floor(v.currentTime*30)===i},frame)
  assert.equal(await target.locator('.extensionBar output').first().innerText(),'Tick '+(362+frame))
 }
 await wait(58)
 await target.locator('#extensionPrev').click()
 await wait(57)
 await target.locator('#extensionNext').click()
 await wait(58)
 await target.locator('#extensionRev').selectOption('both')
 await target.locator('[data-frame="63"]').click()
 await wait(63)
 assert.equal(await target.locator('#priorExtension').innerText(),'153.4 mm')
 assert.equal(await target.locator('#currentExtension').innerText(),'0.0 mm')
 assert.match(await target.locator("#extensionPace").innerText(),/0[.]000 s from takeoff/)
 assert.equal(await target.locator('#extensionCursor').getAttribute('transform'),'translate('+(63*828/95)+' 0)')
 await p.evaluate(()=>document.querySelector('#extensionRide').scrollIntoView())
 const crop=target.locator('.detailCrop')
 assert.equal(await crop.evaluate(c=>c.width),640)
 assert.ok(await crop.evaluate(c=>c.getContext('2d').getImageData(145,78,1,1).data[3]===255))
 await p.screenshot({path:'../extension-desktop931.jpg',quality:91})
 await target.locator('#extensionRev').selectOption('past')
 assert.equal(await crop.evaluate(c=>c.width),320)
 await target.locator('#extensionView').selectOption('side')
 assert.ok(await crop.isHidden())
 await p.setViewportSize({width:375,height:800})
 await target.locator('#extensionView').selectOption('side')
 await target.locator('#extensionRate').selectOption('1')
 await target.locator('#extensionRev').selectOption('now')
 await target.locator('[data-frame="84"]').click()
 await wait(84)
 await p.evaluate(()=>document.querySelector('#extensionRide').scrollIntoView())
 await p.screenshot({path:'../extension-mobile931.jpg',quality:91})
 const r=await target.evaluate(o=>{
  const b=o.querySelector('.extensionBox').getBoundingClientRect(),v=o.querySelector('video'),c=v.getBoundingClientRect()
  return [v.videoWidth,v.videoHeight,c.width/b.width,c.height/b.height,(b.x-c.x)/b.width,(b.y-c.y)/b.height,v.playbackRate]
 })
 assert.deepEqual(r,[1664,468,2,1,1,0,1]);assert.deepEqual(errors,[])
 assert.ok(await target.evaluate(o=>o.scrollWidth<=innerWidth))
 if(!process.argv.includes('--silent')){
  for(const sel of ['#arenaRide931 video']){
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
 console.log('Broadside and hind feet, seek and step, transport, comparison, 375 px crop passed.',r)
}finally{await b.close()}
