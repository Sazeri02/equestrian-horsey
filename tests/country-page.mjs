import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1120,height:860}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.PAGE||'http://localhost:4201/kit/#timber',{waitUntil:'domcontentloaded'})
 const area=p.locator('#timber')
 await area.locator('[data-at="3"]').click()
 await p.waitForFunction(()=>document.querySelector('#timber video').currentTime>3.15)
 const dimensions=await area.locator('video').evaluate(v=>{v.pause();return [v.videoWidth,v.videoHeight,v.duration]})
 assert.deepEqual(dimensions,[864,486,6])
 await area.locator('#woodSpeed').selectOption('.5')
 await area.locator('[data-at="0"]').click()
 await p.waitForFunction(()=>{const v=document.querySelector('#timber video');return v.currentTime>.1&&v.currentTime<1&&v.playbackRate===.5})
 await area.locator('video').evaluate(v=>v.pause())
 const keys=['bank','follow','landing','brush','timber','ditch','line','narrow','water','compact']
 for(const key of keys){
  await area.locator('#woodView').selectOption(key)
  await area.locator('.woodClip').scrollIntoViewIfNeeded()
  const pictures=await area.locator('img').evaluateAll(images=>Promise.all(images.map(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight,img.src.split('/').pop()]})))
  assert.deepEqual(pictures,['911','910'].map(id=>[1120,630,'field-'+id+'-'+key+'.jpg']))
 }
 const sample=async (size,name)=>{
  await p.setViewportSize(size)
  await area.locator('[data-cut="50"]').click()
  const clip=area.locator('.woodClip')
  await clip.scrollIntoViewIfNeeded()
  const box=await clip.boundingBox()
  await p.mouse.move(box.x+.4*box.width,box.y+24)
  await p.mouse.down()
  await p.mouse.move(box.x+.62*box.width,box.y+33,{steps:3})
  await p.mouse.up()
  assert.equal(await area.locator('#woodSplit').inputValue(),'62')
  await area.locator('#woodSplit').press('ArrowLeft')
  assert.equal(await area.locator('#woodSplit').inputValue(),'61')
  await area.locator('[data-cut="50"]').click()
  await area.locator('summary').evaluate(el=>el.scrollIntoView({block:'start'}))
  await p.screenshot({path:'../timber-'+name+'.jpg',quality:92})
  assert.ok(await area.evaluate(o=>o.scrollWidth<=innerWidth))
 }
 await area.locator('#woodNext').click()
 assert.equal(await area.locator('#woodView').inputValue(),'bank')
 await sample({width:1120,height:860},'desktop')
 await area.locator('#woodView').selectOption('line')
 await area.locator('#woodPrev').click()
 assert.equal(await area.locator('#woodView').inputValue(),'ditch')
 await sample({width:375,height:768},'phone')
 await area.locator('[data-cut="0"]').click()
 assert.equal(await area.locator('#woodSplit').inputValue(),'0')
 assert.deepEqual(errors,[])
 console.log('10 views, 20 decoded images, two playback markers, speed, slider, drag and keyboard passed at 1120 and 375 px.',dimensions)
}finally{await b.close()}
