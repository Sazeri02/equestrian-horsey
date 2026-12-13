import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1160,height:740}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:3000/kit/#strainRide')
 const panel=p.locator('#strainRide'),photo=panel.locator('img')
 for(const v of ['prior','current']){
  await panel.locator('[data-skin='+v+']').click()
  for(let i=0;i<18;i++){
   await panel.locator('select').selectOption({index:i})
   await photo.evaluate(img=>img.decode())
   assert((await photo.getAttribute('src')).includes('/'+v+'-'))
   assert.equal(await photo.evaluate(img=>img.naturalWidth),960)
  }
 }
 await p.setViewportSize({width:375,height:760})
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 for(const v of await panel.locator('video').all()){
  await v.evaluate(async e=>{e.muted=true;await e.play()})
  await p.waitForFunction(e=>e.currentTime>.4,await v.elementHandle())
  console.log(await v.evaluate(e=>{e.pause();return [e.videoWidth,e.videoHeight,e.duration]}))
 }
 assert.deepEqual(errors,[])
 console.log('36 horse images, live round and 375 px layout passed')
}finally{await b.close()}
