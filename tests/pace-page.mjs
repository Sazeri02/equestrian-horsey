import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const [name,width,height] of [['desktop',1280,990],['phone',375,812]]){
  const page=await b.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const root=page.locator('#pace'),video=root.locator('video')
  await page.goto(process.env.PAGE||'http://localhost:4202/kit/#pace',{waitUntil:'domcontentloaded'})
  await page.evaluate(async()=>{await document.fonts.ready;document.querySelector('#pace').scrollIntoView()})
  const press=q=>root.locator(q).click({timeout:4200})
  const ready=()=>page.waitForFunction(()=>{const v=document.querySelector('#pace video');return v.readyState>=2&&!v.seeking},{},{timeout:8000})
  const at=()=>video.evaluate(v=>Math.floor(v.currentTime*24))
  await press('[data-ride="99"]');await ready()
  assert.equal(await at(),99)
  await press('#paceBack');await ready();assert.equal(await at(),98)
  await press('#paceNext');await ready();assert.equal(await at(),99)
  await page.evaluate(()=>document.querySelector('#pace').scrollIntoView())
  await page.screenshot({path:'../pace-'+name+'.jpg',quality:90})
  for(const mode of ['duo','old','new']){
   await press('[data-build="'+mode+'"]')
   assert.equal(await root.locator('.paceScreen').getAttribute('data-view'),mode)
   assert.equal(await at(),99)
   const [delta,ratio]=await video.evaluate(v=>{const rect=v.getBoundingClientRect(),p=v.parentElement.getBoundingClientRect();return [Math.round((rect.x-p.x)/p.width),rect.width/p.width]})
   assert.equal(delta,mode==='new'?-1:0);assert.ok(Math.abs(ratio-(mode==='duo'?1:2))<.01)
  }
  await root.locator('#paceSpeed').selectOption('.5')
  for(const cut of [0,60]){
   await press('[data-ride="'+cut+'"]')
   await page.waitForFunction(c=>{const v=document.querySelector('#pace video');return !v.paused&&v.currentTime>c/24+.1&&v.currentTime<c/24+1.5},cut,{timeout:4800})
   await press('#pacePlay')
   assert.ok(await video.evaluate(v=>v.paused&&v.playbackRate===.5))
  }
  await root.locator('#paceTick').focus();await page.keyboard.press('End');await ready()
  assert.equal(await at(),119)
  await press('summary')
  await root.locator('#paceStill').scrollIntoViewIfNeeded()
  for(const id of ['run','flight','side','turn','bridle','test','night','bank','water']){
   await root.locator('#pacePhoto').selectOption(id)
   for(const rev of ['911','912']){
    await press('[data-photo="'+rev+'"]')
    const url=await root.locator('#paceStill').evaluate(async img=>{await img.decode();return [img.src,img.naturalWidth,img.naturalHeight]})
    assert.ok(url[0].endsWith('pace-'+rev+'-'+id+'.png'));assert.deepEqual(url.slice(1),[680,384])
   }
  }
  assert.ok(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  assert.deepEqual(errors,[])
  console.log(name,'Native frames × 18, film modes × 3, half speed, frame steps, both camera bookmarks, range and fit passed.')
  await page.close()
 }
}finally{await b.close()}
