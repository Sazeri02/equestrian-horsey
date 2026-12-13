import {chromium} from 'playwright'
import assert from 'node:assert/strict'
// Delay delivery of a real animation callback after the first 3D frame
// and, separately, while riding. No changes to inputs, game data or time.
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1080,height:600}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const raf=window.requestAnimationFrame.bind(window)
  window.stalled=0;window.cycle=0
  window.requestAnimationFrame=fn=>raf(now=>{
   if(document.querySelector('#hud')&&++window.cycle===2&&!window.stalled||window.stallAgain){
    window.stallAgain=false;window.stalled++
    const time=performance.now()
    setTimeout(()=>{window.lag=performance.now()-time;fn(performance.now())},3350)
   }else fn(now)
  })
 })
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 await p.goto(process.env.BASE||'http://localhost:4173/')
 await p.waitForSelector('.home')
 await click('ride');await click('help0');await click('start')
 await p.waitForSelector('#hud')
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 await p.waitForFunction(()=>window.lag>=3200,{},{polling:100})
 await p.waitForTimeout(250)
 const paused=()=>p.locator('[data-act="continue"]').count()
 console.log('At startup',await p.evaluate(()=>window.lag),'ms, pause count',await paused(),(await p.locator('main').innerText()).slice(0,160).replaceAll('\n',' '))
 if(process.argv.includes('--before')){assert.equal(await paused(),1);returnBefore()}
 else{
  assert.equal(await paused(),0)
  await p.waitForFunction(()=>document.querySelector('#clock')?.textContent>='0:00.55',null,{polling:80})
  const before=await p.evaluate(()=>{window.stallAgain=true;return document.getElementById('clock').textContent})
  await p.waitForSelector('[data-act="continue"]')
  const panel=await p.locator('main').innerText()
  assert.ok(panel.includes('Display interrupted')&&panel.includes(before),panel)
  console.log('During ride delay',await p.evaluate(()=>window.lag),'ms. Clock held at',before)
  await click('continue')
  await p.waitForFunction(()=>document.querySelector('main').innerText.toUpperCase().includes('CLEAR ROUND'))
  assert.match(await p.locator('main').innerText(),/0:06.50/)
  console.log('Three queued gait changes, recovery and clear finish at 0:06.50 verified')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
function returnBefore(){console.log('Previous failure reproduced')}
