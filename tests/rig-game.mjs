import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:800,height:480}})
 p.setDefaultTimeout(70000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())})
 const click=id=>p.locator('[data-act="'+id+'"]').first().click()
 const choose=async n=>{
  await click('settings');await click('tab2')
  await p.selectOption('select[data-pref=quality]',String(n))
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('athens-04')).quality),n)
  await click('back')
 }
 await p.goto(process.env.BASE||'http://localhost:3000/game/')
 await choose(3);await click('ride');await click('help0');await click('start')
 await p.waitForSelector('#hud');await p.waitForFunction(()=>!document.getElementById('preparing'))
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 // A software renderer may trip the game's three-second display hold.
 // Treat that as a real pause, report it, and verify the recovery path.
 const runningOrHeld=async()=>p.waitForFunction(()=>document.querySelector('[data-act=continue]')||
  document.querySelector('#clock')?.textContent&&document.querySelector('#clock').textContent!=='0:00.00')
 await runningOrHeld()
 console.log('Cinematic',await p.locator('#clock').count()?await p.innerText('#clock'):'held')
 for(const n of [1,2,3]){
  if(await p.locator('[data-act=continue]').count()){
   assert.match(await p.innerText('body'),/Display interrupted/)
   console.log('Slow display held the clock. Changing preset from pause.')
  }else await p.keyboard.press('Escape')
  await p.waitForSelector('[data-act=continue]')
  await choose(n);await click('continue')
  await p.waitForSelector('#hud')
  await p.waitForFunction(()=>!document.getElementById('preparing')&&document.querySelector('#clock')?.textContent)
  if(n===1){
   const before=await p.innerText('#clock')
   await p.waitForFunction(t=>document.querySelector('#clock')?.textContent&&document.querySelector('#clock').textContent!==t,before)
  }
  console.log('Resumed',n,await p.innerText('#clock'))
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
