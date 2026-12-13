// From the source root, serve dist on port 8008 or pass a static game URL as BASE.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
  const pad={connected:true,id:'Standard mapping fixture',index:0,buttons:Array.from({length:17},()=>({value:0,pressed:false})),axes:[0,0,0,0]}
  let polls=0
  navigator.getGamepads=()=>{polls++;return [pad.connected?pad:null]}
  window.change=async (connected,key=-1)=>{
   const count=polls
   pad.connected=connected
   pad.buttons.forEach((button,i)=>{button.pressed=i===key;button.value=+(i===key)})
   while(polls===count)await new Promise(requestAnimationFrame)
  }
 })
 const change=(connected,key)=>page.evaluate(([connected,key])=>window.change(connected,key),[connected,key])
 const click=k=>page.locator('[data-act="'+k+'"]').first().click()
 const elapsed=()=>page.locator('.stats').innerText()
 const pause=async()=>{
  await change(false)
  await page.locator('[data-act="continue"]').waitFor()
  assert.match(await page.locator('main').innerText(),/Controller disconnected/i)
  const stats=await elapsed()
  await page.waitForTimeout(1200)
  assert.equal(await elapsed(),stats)
  console.log('Disconnect held for 1.2 s',stats.replaceAll('\n',' '))
 }
 await page.goto(process.env.BASE||'http://localhost:8008/')
 await page.waitForSelector('.home')
 await click('ride');await click('help0');await click('start')
 await page.waitForSelector('#hud')
 for(let i=0;i<3;i++){await change(true,12);await change(true)}
 // A slow presentation can skip a whole displayed second.
 const mark=t=>page.waitForFunction(t=>{
  const clock=document.querySelector('#clock')?.textContent
  return clock?.startsWith('0:')&&Number(clock.slice(2))>=t
 },t)
 await mark(1)
 await pause()
 await change(true);await change(true,9);await change(true)
 await page.waitForSelector('#hud')
 await mark(3)
 await pause()
 await page.keyboard.press('Enter')
 await page.waitForSelector('#hud',{timeout:6000})
 await page.waitForSelector('[data-act=last]')
 const result=await page.locator('main').innerText()
 assert.match(result,/clear round/i)
 assert.match(result,/0:06\.50/)
 assert.deepEqual(errors,[])
 console.log('Three D-pad gait changes, Start to resume after reconnect, Enter to finish without a controller. Clear in 6.50 s.',browser.version())
}finally{await browser.close()}
