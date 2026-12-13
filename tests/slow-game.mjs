import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const folder='../blend951/angles/'
mkdirSync(folder,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:1120,height:760}})
 p.setDefaultTimeout(60000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const click=k=>p.locator('[data-act="'+k+'"]').first().click()
 const mark=p.locator('#bookmark'),speed=p.locator('#speedplay'),seek=p.locator('#seek')
 await p.goto(process.env.BASE||'http://127.0.0.1:4376/game/')
 await click('archive');await click('compare')
 await p.waitForSelector('#lesson')
 await speed.selectOption('0.05')
 for(const [i,word] of ['Takeoff','Takeoff','Refusal'].entries()){
  await click('attempt'+i)
  await mark.selectOption('777')
  assert.equal(await seek.inputValue(),'777')
  assert.equal(await speed.inputValue(),'0.05')
  await click('play')
  await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>=786)
  await click('play')
  const t=Number(await seek.inputValue())
  assert.ok(t>=786&&t<813)
  await p.waitForTimeout(250)
  assert.equal(Number(await seek.inputValue()),t)
  await click('prev');assert.equal(Number(await seek.inputValue()),t-1)
  await click('next');assert.equal(Number(await seek.inputValue()),t)
  await mark.selectOption('784')
  assert.match(await p.locator('#moment').innerText(),new RegExp(word,'i'))
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  await p.screenshot({path:folder+'decision'+i+'.jpg',quality:96})
  console.log(i,word,'at decision, 0.05× paused at',t,'and stepped in both directions')
 }
 for(const [width,height] of [[375,790],[844,390]]){
  await p.setViewportSize({width,height})
  await mark.selectOption('777')
  await p.waitForTimeout(350)
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('.ride-ui').scrollWidth<=innerWidth))
  assert.equal(await speed.inputValue(),'0.05')
 }
 await speed.selectOption('1')
 await click('back')
 await click('demo1')
 assert.equal(await speed.inputValue(),'0.25')
 assert.deepEqual(errors,[])
 console.log('Portrait and landscape fit. Next replay retained its own default speed.')
}finally{await b.close()}
