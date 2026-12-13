import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1130,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4366/kit/#entryRide',{waitUntil:'domcontentloaded'})
 const section=p.locator('#entryRide')
 for(const [w,h,name] of [[1130,900,'desktop'],[375,810,'mobile']]){
  await p.setViewportSize({width:w,height:h})
  for(const immediate of [true,false]){
   await section.locator('button').nth(Number(immediate)).click()
   assert.deepEqual(await section.locator('.timing span').allTextContents(),immediate?['6.272 s','6.617 s']:['3.832 s','0.564 s'])
   assert.match(await section.locator('output').innerText(),immediate?/0.345 s more/:/3.268 s less/)
   assert.equal(await section.locator('button[aria-pressed=true]').count(),1)
   await section.locator('summary').click()
   assert.deepEqual(await section.locator('tbody tr').last().locator('td').allTextContents(),immediate?['0.9.49','4059','626','1932']:['0.9.49','5','21','538'])
   assert.ok(await section.evaluate(o=>o.scrollWidth<=o.clientWidth+1))
   await section.locator('summary').click()
  }
  await section.evaluate(o=>o.scrollIntoView())
  await p.screenshot({path:'../entry-'+name+'949.jpg',quality:92})
  console.log(w,'px timing display passed')
 }
 const clip=section.locator('video')
 await clip.evaluate(async v=>{v.muted=true;await v.play()})
 await p.waitForFunction(()=>document.querySelector('#entryRide video').currentTime>.24)
 assert.deepEqual(await clip.evaluate(v=>{v.pause();return [v.videoWidth,v.videoHeight]}),[960,540])
 assert.deepEqual(errors,[])
 console.log('Schooling recording plays at 960 × 540')
}finally{await b.close()}
