import {inspectCoat} from './coat-view.mjs'
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const base=process.env.BASE||'http://localhost:3000/'
const page=await b.newPage({viewport:{width:1180,height:740}})
const errors=[]
page.setDefaultTimeout(50000)
page.on('pageerror',error=>{errors.push(error);console.log('ERROR',error.message)})
const click=async k=>page.locator('[data-act="'+k+'"]').first().click({force:true})
const capture=name=>page.screenshot({path:'../'+name+'.png'})
try{
 await page.goto(base)
 await page.waitForSelector('.home')
 if(await page.locator('a.kit').count()){
  const opened=page.waitForEvent('popup')
  await page.locator('a.kit').click({force:true})
  const k=await opened
  await k.waitForSelector('a.dl')
  await k.evaluate(()=>document.fonts.ready)
  await k.screenshot({path:'../kit-desktop.png'})
  const hashes=await (await k.request.get(new URL('./sha256.txt',k.url()).href)).text()
  for(const a of await k.locator('a.dl').all()){
   const wait=k.waitForEvent('download')
   await a.click()
   let file=await wait
   const sha=createHash('sha256').update(await readFile(await file.path())).digest('hex')
   assert.ok(hashes.includes(sha+'  '+file.suggestedFilename()))
   console.log('Downloaded',file.suggestedFilename(),'checksum OK')
  }
  await k.setViewportSize({width:375,height:740});await k.waitForTimeout(100)
  assert.equal(await k.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
  {
   await inspectCoat(k)
   const chartPage=k
   const choice=chartPage.locator('#beatChoice')
   assert.equal(await choice.locator('option').count(),7)
   for(let i=6;i>=0;i--){
    await choice.selectOption({index:i})
    assert.ok(await chartPage.locator('#bars rect').count()>4)
    assert.ok((await chartPage.locator('#beatAbout').innerText()).length>40)
   }
   assert.equal(await chartPage.locator('#beatLoad').innerText(),'All four feet off the ground')
   await chartPage.click('#beatForward')
   assert.equal(await chartPage.locator('#beatTick').innerText(),'Tick 716')
   assert.equal(await chartPage.locator('#beatLoad').innerText(),'Left fore')
   await chartPage.click('#beatForward')
   assert.equal(await chartPage.locator('#beatLoad').innerText(),'Left fore + Right fore')
   await chartPage.click('#beatBack')
   await chartPage.locator('#beatScrub').press('ArrowLeft')
   assert.equal(await chartPage.locator('#beatTick').innerText(),'Tick 715')
   const viewed=await chartPage.evaluate(async()=>{
    const time=document.getElementById('beatScrub'),img=document.getElementById('beatFrame')
    let count=0,previous=''
    for(let i=0;i<296;i++){
     time.value=i;time.dispatchEvent(new Event('input'))
     if(!img.alt.endsWith(document.getElementById('beatLoad').textContent))throw Error('Contact chart caption mismatch')
     if(img.src!==previous){
      for(let attempt=0;attempt<80&&(!img.complete||img.currentSrc!==img.src);attempt++){
       await new Promise(resolve=>setTimeout(resolve,12))
      }
      if(!img.complete||img.currentSrc!==img.src||!img.naturalWidth)throw Error('Failed to load '+img.src)
      await img.decode()
      if(img.naturalWidth!==800||img.naturalHeight!==450)throw Error('Invalid camera image')
      count++;previous=img.src
     }
    }
    time.value=195;time.dispatchEvent(new Event('input'))
    return count
   })
   assert.equal(viewed,76)
   console.log(viewed,'distinct side frames and 296 exact contact labels')
   console.log('Verified seven contact charts, landing sequence and single tick stepping')
  }
  if(await k.locator('#shoulderPick').count()){
 for(let i=0;i<12;i++){
  const [name]=await k.selectOption('#shoulderPick',{index:i})
  await k.waitForFunction(name=>Array.from(document.querySelectorAll('#shoulderStudy img')).filter(img=>img.complete&&img.naturalWidth===960&&img.src.endsWith('-'+name+'.jpg')).length===2,name)
  await k.locator('#shoulderSplit').evaluate((el,i)=>{el.value=i*9;el.dispatchEvent(new Event('input'))},i)
  assert.equal(await k.locator('#shoulderStudy').evaluate(n=>n.style.getPropertyValue('--split')),i*9+'%')
 }
   await k.click('#shoulderNext')
   assert.equal(await k.inputValue('#shoulderPick'),'695-0')
   await k.click('#shoulderPrev')
   assert.equal(await k.inputValue('#shoulderPick'),'695-0-compact')
   assert.equal(await k.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
   console.log('Twelve paired foreleg views, moving divider and arrow controls verified at 375 px')
  }
  if(await k.locator('#grovePick').count()){
 for(let i=0;i<8;i++){
  const [name]=await k.selectOption('#grovePick',{index:i})
  await k.waitForFunction(name=>Array.from(document.querySelectorAll('#groveStudy img')).filter(img=>img.complete&&img.naturalWidth===1280&&img.src.endsWith('-'+name+'.jpg')).length===2,name)
  await k.locator('#groveSplit').evaluate((el,i)=>{el.value=i*13;el.dispatchEvent(new Event('input'))},i)
  assert.equal(await k.locator('#groveStudy').evaluate(n=>n.style.getPropertyValue('--split')),i*13+'%')
 }
   await k.click('#groveNext')
   assert.equal(await k.inputValue('#grovePick'),'splash')
   await k.click('#grovePrev')
   assert.equal(await k.inputValue('#grovePick'),'compact-bank')
   assert.equal(await k.evaluate(()=>document.body.scrollWidth<=innerWidth),true)
   console.log('Eight paired landscape views, moving divider and arrow controls verified at 375 px')
  }
  if(await k.locator('#ridePick').count()){
   const notes=new Set()
   for(let i=0;i<12;i++){
    const [v]=await k.selectOption('#ridePick',{index:i})
    await k.waitForFunction(v=>Array.from(document.querySelectorAll('#riderPair img')).every(im=>im.complete&&im.naturalWidth===960&&im.src.endsWith(v+'.jpg')),v)
    const [a,b]=await k.locator('#riderPair a').evaluateAll(items=>items.map(el=>el.href))
    assert.equal(a.replace('athlete-091-','athlete-current-'),b)
    notes.add(await k.locator('#rideMeasure').innerText())
   }
   await k.click('#rideNext')
   assert.equal(await k.inputValue('#ridePick'),'side')
   await k.click('#ridePrev')
   assert.equal(await k.inputValue('#ridePick'),'compact')
   assert.equal(notes.size,12)
   console.log('Twelve matched rider pairs, twelve captions and wrapping arrow controls passed')
  }
  const pick=k.locator('#turnPick')
  if(await pick.count()){
   assert.equal(await pick.locator('option').count(),10)
   for(let i=0;i<10;i++){
    const [v]=await pick.selectOption({index:i})
    await k.waitForFunction(v=>Array.from(document.querySelectorAll('#turnPair img')).every(im=>im.complete&&im.naturalWidth===960&&im.src.endsWith(v+'.jpg')),v)
    const [a,b]=await k.locator('#turnPair a').evaluateAll(items=>items.map(el=>el.href))
    assert.equal(a.replace('turn-081-','turn-current-'),b)
   }
   console.log('All ten turning comparisons loaded at 375 pixels')
  }
  if(await k.locator('#pose').count()){
   for(const i of [0,4,6,9,11]){
    await k.locator('#pose').evaluate((el,i)=>{el.value=i;el.dispatchEvent(new Event('input'))},i)
    await k.waitForFunction(()=>Array.from(document.querySelectorAll('#sideBySide img')).every(im=>im.complete&&im.naturalWidth===960))
    const [left,right]=await k.locator('#sideBySide a').evaluateAll(a=>a.map(v=>v.href))
    assert.equal(left.replace('-07.jpg','-08.jpg'),right)
   }
   await k.click('#earlier')
   assert.match(await k.locator('#phase').innerText(),/725/)
   await k.click('#later')
   assert.match(await k.locator('#phase').innerText(),/750/)
   console.log('Both jump sequences synced on the mobile slider')
   if(await k.locator('#nightSeek').count()){
    for(const n of [0,1,2,3,4,5]){
     await k.locator('#nightSeek').evaluate((el,i)=>{el.value=i;el.dispatchEvent(new Event('input'))},n)
     await k.waitForFunction(()=>Array.from(document.querySelectorAll('#nightPair img')).every(im=>im.complete&&im.naturalWidth===960))
     const [a,b]=await k.locator('#nightPair a').evaluateAll(items=>items.map(el=>el.href))
     assert.equal(a.replace('night-6-','night-7-'),b)
    }
    console.log('All paired night captures loaded on mobile')
   }
  }
  for(const v of await k.locator('video').all()){
    await v.evaluate(async node=>{node.muted=true;await node.play()})
    await v.evaluate(node=>new Promise(resolve=>{function poll(){if(node.currentTime>.3){node.pause();resolve()}else requestAnimationFrame(poll)}poll()}))
    console.log('Clip playback',await v.evaluate(n=>[n.videoWidth,n.videoHeight,n.duration]))
  }
  await k.close();await page.bringToFront()
 }
 await click('ride');await click('help1');await click('start')
 await page.waitForSelector('#hud')
 for(const i of [1,2,3])await page.keyboard.press('w')
 await page.waitForFunction(()=>document.getElementById('fault')?.textContent==='4')
 await page.keyboard.press('Escape');await click('retire');await click('retired')
 const review=page.locator('[data-act^=inspect]')
 await review.waitFor();await capture('retirement')
 await review.click({force:true})
 await page.waitForSelector('#seek')
 await page.keyboard.press('Space')
 assert.equal(await page.locator('#speedplay').inputValue(),'0.5')
 await click('hud');await capture('hud-on');await click('hud');await capture('hud-off')
 console.log('First refusal and slow-motion coaching verified')
 await click('back');await click('home')
 await click('settings');await click('tab3')
 const exported=page.waitForEvent('download')
 await click('export')
 const file=await exported
 const data=JSON.parse(await readFile(await file.path(),'utf8'))
 assert.equal(data.rides[0].result.status,6)
 await page.locator('#file').setInputFiles(await file.path())
 await page.waitForSelector('[data-act="commit"]');await click('commit')
 await page.waitForTimeout(500)
 await page.reload();await page.waitForSelector('.home');await click('archive')
 await page.waitForSelector('[data-act="watch0"]')
 assert.match(await page.locator('main').innerText(),/Retired/)
 console.log('Retired attempt exported, reimported, reloaded from storage')
 await click('back');await click('train');await click('school4');await click('route1');await capture('split')
 await click('guide');await page.waitForSelector('[data-act="walk"]')
 await click('walk');await page.waitForSelector('#walk')
 await page.locator('#walk').evaluate(input=>{input.value=String(Math.round(+input.max*.88));input.dispatchEvent(new Event('input',{bubbles:true}))})
 await capture('inspection')
 await click('back');await click('back');await click('help0');await click('start')
 await page.waitForSelector('#hud')
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert.match(await page.locator('main').innerText(),/lost focus/)
 await page.evaluate(()=>document.querySelector('#arena').dispatchEvent(new Event('webglcontextlost',{cancelable:true})))
 await page.waitForSelector('[data-act="gl"]')
 console.log('Wide briefing, course inspection, blur pause and graphics restart screen passed')
 assert.equal(errors.length,0)
} catch(e){console.error(e);console.log((await page.locator('main').innerText()).slice(0,320));await capture('hub-error');process.exitCode=1}
finally{await b.close()}
