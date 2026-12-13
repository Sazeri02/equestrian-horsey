import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const folder='../touch952/angles/'
mkdirSync(folder,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:1120,height:760}})
 p.setDefaultTimeout(60000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const click=k=>p.locator('[data-act="'+k+'"]').first().click()
 const mark=p.locator('#bookmark'),speed=p.locator('#speedplay'),seek=p.locator('#seek')
 await p.goto(process.env.BASE||'http://127.0.0.1:4379/game/')
 await click('archive');await click('compare')
 await p.waitForSelector('#lesson')
 await speed.selectOption('0.05')
 for(const [i,word] of ['Landing','Landing','Refusal'].entries()){
  await click('attempt'+i)
  const tick=[875,878,784][i],start=i===2?777:tick-4
  assert.equal(await mark.locator('option').filter({hasText:'Before landing'}).count(),i===2?0:1)
  await mark.selectOption({label:i===2?'Before lift':'Before landing'})
  assert.equal(await seek.inputValue(),String(start))
  assert.equal(await speed.inputValue(),'0.05')
  await click('play')
  await p.waitForFunction(t=>Number(document.querySelector('#seek').value)>=t,tick+2)
  await click('play')
  const t=Number(await seek.inputValue())
  assert.ok(t>=tick+2&&t<tick+32)
  await p.waitForTimeout(250)
  assert.equal(Number(await seek.inputValue()),t)
  await click('prev');assert.equal(Number(await seek.inputValue()),t-1)
  await click('next');assert.equal(Number(await seek.inputValue()),t)
  await mark.selectOption({label:i===2?'Decision':'Landing'})
  assert.equal(await seek.inputValue(),String(tick))
  assert.match(await p.locator('#moment').innerText(),new RegExp(word,'i'))
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  await p.screenshot({path:folder+'decision'+i+'.jpg',quality:96})
  console.log(i,word,'at bookmarked tick, 0.05× paused at',t,'and stepped in both directions')
 }
 await click('attempt0')
 for(const [width,height] of [[375,790],[844,390]]){
  await p.setViewportSize({width,height})
  await mark.selectOption('871')
  await p.waitForTimeout(350)
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('.ride-ui').scrollWidth<=innerWidth))
  assert.equal(await speed.inputValue(),'0.05')
 }
 await speed.selectOption('1')
 await click('back')
 await click('demo1')
 assert.equal(await speed.inputValue(),'0.25')
 const event=mark.locator('option').filter({hasText:'Landing'}).first()
 assert.equal(await event.getAttribute('value'),'719')
 await mark.selectOption('719')
 assert.equal(await seek.inputValue(),'719')
 assert.deepEqual(errors,[])
 console.log('Portrait and landscape fit. Next replay retained its own default speed.')
}finally{await b.close()}
