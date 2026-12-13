// Production UI only. Cycle the riding and replay lists independently.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 mkdirSync('../sight939',{recursive:true})
 const p=await b.newPage({viewport:{width:1080,height:720}})
 p.setDefaultTimeout(65000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const click=id=>p.locator('[data-act="'+id+'"]').first().click()
 const capture=id=>p.screenshot({path:'../sight939/controls-'+id+'.jpg',quality:94})
 const seek=async t=>{
  await p.locator('#seek').evaluate((el,t)=>{el.value=String(t);el.dispatchEvent(new Event('input',{bubbles:true}))},t)
  await p.waitForFunction(t=>document.querySelector('#seek').value===String(t),t)
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
 }
 await p.goto(process.env.BASE||'http://localhost:4340/game/')
 await click('ride');await click('help0');await click('start')
 await p.waitForSelector('#hud')
 await p.waitForFunction(()=>!document.getElementById('preparing'))
 for(let i=0;i<6;i++)await p.keyboard.press('c')
 await p.keyboard.press('Escape')
 await p.waitForSelector('[data-act=continue]')
 assert.match(await p.locator('main').innerText(),/Grandstand/i)
 console.log('Grandstand selected with six C presses while riding')
 await p.reload()
 await click('archive');await click('demo1')
 await p.waitForSelector('#seek')
 await p.keyboard.press('Space')
 for(const name of ['Overhead','Portrait','Footwork','Grandstand']){
  await click('cam')
  assert.equal(await p.locator('#camname').innerText(),name)
 }
 await seek(716);await capture('desktop')
 await p.keyboard.press('ArrowRight')
 await p.waitForFunction(()=>document.querySelector('#seek').value==='717')
 await p.keyboard.press('ArrowLeft')
 await p.waitForFunction(()=>document.querySelector('#seek').value==='716')
 for(const [width,height] of [[375,790],[844,390]]){
  await p.setViewportSize({width,height})
  await seek(723)
  await capture(width)
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('.ride-ui').scrollWidth<=innerWidth))
 }
 await click('cam')
 assert.equal(await p.locator('#camname').innerText(),'Follow')
 assert.deepEqual(errors,[])
 console.log('Replayed both fore supports, stepped both ways, resized twice and returned to Follow')
}finally{await b.close()}
