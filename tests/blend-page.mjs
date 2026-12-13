import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1280,height:880}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://127.0.0.1:4376/kit/#blendRide',{waitUntil:'domcontentloaded'})
 const r=p.locator('#blendRide')
 const click=k=>r.locator('[data-view="'+k+'"]').click()
 const image=r.locator('.film img')
 const check=async part=>{
  await image.evaluate(i=>i.decode())
  assert.ok((await image.getAttribute('src')).endsWith(part+'.jpg'))
  assert.equal(await image.evaluate(i=>i.naturalWidth),1280)
  assert.ok(await r.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 for(const [width,height] of [[1280,880],[375,850]]){
  await p.setViewportSize({width,height})
  await click('balanced')
  for(const id of ['balanced','deep']){
   await click(id)
   for(const v of ['prior','now']){
    await click(v)
    for(let i=0;i<6;i++){
     await r.locator('input').evaluate((x,i)=>{x.value=i;x.dispatchEvent(new Event('input'))},i)
     await check(v+'-'+id+i)
    }
   }
  }
  await click('balanced');await click('prior')
  await r.locator('input').press('Home')
  await r.locator('input').press('ArrowRight')
  await check('prior-balanced1')
  assert.match(await r.locator('output').innerText(),/17.54/)
  await click('now');await check('now-balanced1')
  assert.match(await r.locator('output').innerText(),/0.00/)
  await click('wide');await click('detail')
  await r.evaluate(el=>el.scrollIntoView())
  await p.screenshot({path:'../blend-'+(width===375?'mobile':'desktop')+'951.jpg',quality:95})
  console.log(width,'px takeoff comparison passed')
 }
 const dims=await r.locator('video').evaluate(async v=>{v.muted=true;await v.play();v.pause();return [v.videoWidth,v.videoHeight]})
 assert.deepEqual(dims,[960,540])
 assert.deepEqual(errors,[])
 console.log('All 24 pictures, both approaches, both versions, keyboard stepping and live film passed')
}finally{await b.close()}
