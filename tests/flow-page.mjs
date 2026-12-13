import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:960}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4207/kit/#flow',{waitUntil:'domcontentloaded'})
 const root=p.locator('#flow')
 const video=root.locator('#round917')
 await video.evaluate(v=>v.muted=true)
 const inspect=async version=>{
  await p.waitForFunction(id=>{
   const v=document.querySelector('#round917')
   return v.dataset.recording?.includes('live-stadium'+id)&&Math.abs(v.duration-(id===917?62.96:62.72))<.01&&v.readyState>=2&&!v.seeking&&v.currentTime>10
  },version,{timeout:15000})
  return video.evaluate(v=>[v.currentTime,v.duration,v.paused,v.videoWidth,v.videoHeight])
 }
 await root.locator('[data-point="10.7"]').click()
 await inspect(917)
 await p.waitForFunction(()=>!document.querySelector('#round917').paused)
 await video.evaluate(v=>v.pause())
 const result=await inspect(917)
 assert.equal(result[2],true);assert.deepEqual(result.slice(3),[960,540])
 console.log("First seek",result)
 assert.ok(Math.abs(result[1]-result[0]-35.3)<2)
 await p.evaluate(()=>document.querySelector('#flow').scrollIntoView())
 await p.screenshot({path:'../flow-desktop.jpg',quality:91})
 await root.locator('[data-build="0"]').click()
 const prior=await inspect(916)
 assert.equal(prior[2],true);assert.ok(Math.abs((prior[1]-prior[0])-(result[1]-result[0]))<.11)
 await root.locator('[data-point="0"]').click()
 await p.waitForFunction(()=>{const v=document.querySelector('#round917');return !v.paused&&!v.seeking&&Math.abs(v.duration-v.currentTime-46)<2})
 await root.locator('[data-build="1"]').click()
 await inspect(917)
 await p.waitForFunction(()=>!document.querySelector('#round917').paused)
 await video.evaluate(v=>v.pause())
 await p.setViewportSize({width:375,height:824})
 await p.evaluate(()=>document.querySelector('#flow').scrollIntoView())
 await p.screenshot({path:'../flow-phone.jpg',quality:92})
 await root.locator('details summary').click()
 assert.equal(await root.locator('.meter').count(),6)
 assert.ok(await p.evaluate(()=>document.querySelector('#flow').getBoundingClientRect().right<=innerWidth&&document.body.scrollWidth<=innerWidth+1))
 await root.locator('[data-point="41.8"]').click()
 await p.waitForFunction(()=>{const v=document.querySelector('#round917');return !v.paused&&!v.seeking&&Math.abs(v.duration-v.currentTime-4.2)<1.5})
 await video.evaluate(v=>v.pause())
 assert.deepEqual(errors,[])
 console.log('Switched live rides in play and pause, retained relative time. Approach, turn, finish, display at 1120 and 375 px and six timing bars passed.',{result,prior})
}finally{await b.close()}
