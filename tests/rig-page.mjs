import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1120,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:3000/kit/#rigRide')
 const panel=p.locator('#rigRide'),photo=panel.locator('img')
 for(const mode of ['balanced','performance','cinematic']){
  await panel.locator('[data-rig='+mode+']').click()
  for(let i=0;i<10;i++){
   await panel.locator('input').focus()
   await p.keyboard.press(i?'ArrowRight':'Home')
   await photo.evaluate(img=>img.decode())
   assert.ok((await photo.getAttribute('src')).includes('/'+mode+'-'))
   assert.equal(await photo.evaluate(img=>img.naturalWidth),1280)
  }
 }
 await p.setViewportSize({width:375,height:790})
 await panel.scrollIntoViewIfNeeded()
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await panel.locator('video').evaluate(async v=>{v.muted=true;await v.play()})
 await p.waitForFunction(()=>document.querySelector('#rigRide video').currentTime>.45)
 assert.deepEqual(errors,[])
 console.log('Three presets, 30 captures, keyboard, recording and 375 px rig comparison passed')
}finally{await b.close()}
