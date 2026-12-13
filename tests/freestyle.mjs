import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await browser.newPage({viewport:{width:1200,height:760}})
p.setDefaultTimeout(40000)
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
const click=k=>p.locator('[data-act="'+k+'"]').first().click({force:true})
try{
 await p.goto(process.env.BASE||'http://localhost:4173/')
 await p.waitForSelector('.home')
 await click('comp');await click('disc1')
 for(const [idx,count] of [[1,35],[2,44],[3,35]]){
  await click('quick'+idx)
  assert.match(await p.locator('main').innerText(),new RegExp(count+' MOVEMENTS','i'))
  console.log('Dressage sheet',idx,count,'movements')
  if(idx<3)await click('back')
 }
 await click('start');await p.waitForSelector('#hud')
 await p.keyboard.press('l');await p.keyboard.press('w');await p.keyboard.press('w')
 await p.waitForFunction(()=>document.querySelector('#clocktag')?.textContent?.includes('96 BPM'))
 await p.waitForTimeout(1450)
 await p.screenshot({path:'../freestyle.png'})
 await p.keyboard.press('Escape')
 await click('guide')
 assert.match(await p.locator('main').innerText(),/Right pirouette/)
 console.log('Entered on the centre line in trot, beat label, pause and extended guide passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
