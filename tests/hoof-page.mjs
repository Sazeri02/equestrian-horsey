import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1280,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4382/kit/#hoofRide',{waitUntil:'domcontentloaded'})
 const r=p.locator('#hoofRide'),player=r.locator('audio'),photo=r.locator('img').first()
 await r.scrollIntoViewIfNeeded()
 for(const [width,height] of [[1280,880],[375,850]]){
  await p.setViewportSize({width,height})
  for(const angle of ['halt','face','side','compact']){
   await r.locator('[data-scene="'+angle+'"]').click()
   for(const build of ['old','new']){
    await r.locator('[data-take="'+build+'"]').click()
    await photo.evaluate(i=>i.decode())
    assert.ok((await photo.getAttribute('src')).endsWith(build+'-'+angle+'.jpg'))
    assert.equal(await photo.evaluate(i=>i.naturalWidth),960)
   }
  }
  for(const gait of ['walk','trot','canter','gallop']){
   await r.locator('[data-pace="'+gait+'"]').click()
   await player.evaluate(async a=>{a.currentTime=1.5;await a.play()})
   for(const build of ['old','new']){
    await r.locator('[data-take="'+build+'"]').click()
    await p.waitForFunction(([build,gait])=>{
     const a=document.querySelector('#hoofRide audio')
     return a.readyState>=2&&!a.paused&&a.currentTime>1.5&&a.currentSrc.endsWith(build+'-'+gait+'.wav')
    },[build,gait])
    assert.equal(await player.evaluate(a=>a.duration),6)
   }
   await player.evaluate(a=>a.pause())
  }
  assert.ok(await r.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await r.locator('[data-scene=face]').click()
  await r.evaluate(el=>el.scrollIntoView())
  await p.screenshot({path:'../hoof-'+(width===375?'mobile':'desktop')+'953.jpg',quality:95})
  console.log(width,'px listening comparison passed')
 }
 const dims=await r.locator('video').evaluate(async v=>{v.muted=true;await v.play();v.pause();return [v.videoWidth,v.videoHeight]})
 assert.deepEqual(dims,[960,540])
 assert.deepEqual(errors,[])
 console.log('Four pairs of browser captures, four gaits, both versions, retained playback and live film passed')
}finally{await b.close()}
