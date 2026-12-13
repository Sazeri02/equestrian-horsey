import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const [name,width,height] of [['desktop',1280,1050],['phone',375,812]]){
  const page=await b.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const root=page.locator('#stadium'),video=root.locator('video').first()
  await page.goto(process.env.PAGE||'http://localhost:4203/kit/#stadium',{waitUntil:'domcontentloaded'})
  await page.evaluate(async()=>{await document.fonts.ready;document.querySelector('#stadium').scrollIntoView()})
  const press=q=>root.locator(q).click({timeout:4200})
  const ready=()=>page.waitForFunction(()=>{const v=document.querySelector('#stadium video');return v.readyState>=2&&!v.seeking},{},{timeout:8000})
  const at=()=>video.evaluate(v=>Math.floor(v.currentTime*24))
  await press('[data-ride="126"]');await ready()
  assert.equal(await at(),126)
  await press('#stadiumBack');await ready();assert.equal(await at(),125)
  await press('#stadiumNext');await ready();assert.equal(await at(),126)
  await page.evaluate(()=>document.querySelector('#stadium').scrollIntoView())
  await page.screenshot({path:'../stadium-'+name+'.jpg',quality:90})
  for(const mode of ['duo','old','new']){
   await press('[data-build="'+mode+'"]')
   assert.equal(await root.locator('.stadiumScreen').getAttribute('data-view'),mode)
   assert.equal(await at(),126)
   const [delta,ratio]=await video.evaluate(v=>{const rect=v.getBoundingClientRect(),p=v.parentElement.getBoundingClientRect();return [Math.round((rect.x-p.x)/p.width),rect.width/p.width]})
   assert.equal(delta,mode==='new'?-1:0);assert.ok(Math.abs(ratio-(mode==='duo'?1:2))<.01)
  }
  await root.locator('#stadiumSpeed').selectOption('.5')
  for(const cut of [0,96]){
   await press('[data-ride="'+cut+'"]')
   await page.waitForFunction(c=>{const v=document.querySelector('#stadium video');return !v.paused&&v.currentTime>c/24+.1&&v.currentTime<c/24+1.5},cut,{timeout:4800})
   await press('#stadiumPlay')
   assert.ok(await video.evaluate(v=>v.paused&&v.playbackRate===.5))
  }
  await root.locator('#stadiumTick').focus();await page.keyboard.press('End');await ready()
  assert.equal(await at(),143)
  await press('details:first-of-type summary')
  await root.locator('#stadiumStill').scrollIntoViewIfNeeded()
  for(const id of ['first','profile','board','corner','east','flags','rail','south','plan','night']){
   await root.locator('#stadiumPhoto').selectOption(id)
   for(const rev of ['912','913']){
    await press('[data-photo="'+rev+'"]')
    const url=await root.locator('#stadiumStill').evaluate(async img=>{await img.decode();return [img.src,img.naturalWidth,img.naturalHeight]})
    assert.ok(url[0].endsWith('stadium-'+rev+'-'+id+'.png'));assert.deepEqual(url.slice(1),[960,540])
   }
  }
  await press('#crowd summary')
  await root.locator('#railAt').scrollIntoViewIfNeeded()
  for(const t of [1341,1270]){
   await press('[data-reaction="'+t+'"]')
   const [url,w,h]=await root.locator('#railAt').evaluate(async img=>{await img.decode();return [img.src,img.naturalWidth,img.naturalHeight]})
   assert.ok(url.endsWith('reaction-'+t+'.jpg'));assert.deepEqual([w,h],[960,540])
  }
  if(!process.argv.includes('--silent')){
   const live=root.locator('video').last()
   await live.scrollIntoViewIfNeeded()
   await live.evaluate(async m=>{m.muted=true;await m.play()})
   await page.waitForFunction(()=>document.querySelectorAll('#stadium video')[1].currentTime>.45)
   const recorded=await live.evaluate(m=>{m.pause();return [m.duration,m.videoWidth,m.videoHeight]})
   assert.ok(recorded[0]>46)
   assert.deepEqual(recorded.slice(1),[960,540])
   assert.ok(Math.abs(recorded[0]-62.72)<.08)
   for(const mark of [26,48,57,8,16]){
    await press('[data-mark="'+mark+'"]')
    await page.waitForFunction(t=>{const r=document.getElementById('schoolFilm');return !r.seeking&&!r.paused&&r.currentTime>t+.04&&r.currentTime<t+1.1},mark,{timeout:9000})
    await live.evaluate(v=>v.pause())
   }
   console.log('Guided schooling recording and all five chapters passed',recorded)
  }
  assert.ok(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  assert.deepEqual(errors,[])
  console.log(name,'Native frames × 20, film modes × 3, half speed, frame steps, both camera bookmarks, range and fit passed.')
  await page.close()
 }
}finally{await b.close()}
