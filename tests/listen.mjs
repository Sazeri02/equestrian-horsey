import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1220,height:760}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7500)
 await p.goto(process.env.PAGE||'http://localhost:4199/kit/#listen')
 const track=p.locator('#listen .tracklist button'),tags=p.locator('#mixTags button')
 for(let j=0;j<4;j++){
  if(j)await track.nth(j).click()
  assert.equal(await track.nth(j).getAttribute('aria-pressed'),'true')
  await p.waitForFunction(()=>document.getElementById('mixAudio').duration===6)
  assert.equal(await p.locator('#listen .wave svg rect').count(),240)
  if(!j)await p.locator('#listen').screenshot({path:'../listen99.jpg',quality:93})
  const label=await tags.first().innerText()
  await tags.first().click()
  await p.waitForFunction(()=>document.querySelector('#mixPlay').innerText==='Pause')
  await p.waitForTimeout(180)
  const actual=await p.locator('#mixAudio').evaluate(n=>n.currentTime)
  const start=Number(label.split(' · ')[1].split(' ')[0])-.48
  assert.ok(actual>=start-.01&&actual<start+1)
  await p.locator('#mixPlay').click()
  await p.waitForFunction(()=>document.querySelector('#mixAudio').paused)
  console.log(await track.nth(j).innerText(),label,actual)
 }
 await p.setViewportSize({width:375,height:820})
 await track.first().click();await p.waitForFunction(()=>document.getElementById('mixAudio').duration===6)
 await p.locator('#mixSeek').press('End')
 assert.ok(await p.evaluate(()=>document.querySelector('#mixAudio').currentTime===6))
 await p.locator('#mixPlay').click()
 await p.waitForFunction(()=>document.querySelector('#mixAudio').currentTime<1&&!document.querySelector('#mixAudio').paused)
 await track.nth(1).click()
 await p.waitForFunction(()=>!document.querySelector('#mixAudio').paused&&document.querySelector('#mixAudio').currentTime>.15)
 await p.locator('#listen').screenshot({path:'../listen99-phone.jpg',quality:91})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('Four six-second stems, event seeks, restart, switch in playback, 375 px OK')
}finally{await b.close()}
