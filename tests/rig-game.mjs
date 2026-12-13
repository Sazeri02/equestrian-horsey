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
 await p.waitForFunction(()=>document.querySelector('#clock')?.textContent.startsWith('0:0')&&!document.querySelector('#clock').textContent.startsWith('0:00'))
 for(const n of [1,2,3]){
  await p.keyboard.press('Escape')
  await p.waitForSelector('[data-act=continue]')
  await choose(n);await click('continue')
  await p.waitForSelector('#hud')
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  console.log('Resumed',n,await p.innerText('#clock'))
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
