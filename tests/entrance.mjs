import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1160,height:700}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e)})
 await p.goto(process.env.BASE||'http://localhost:5173/')
 const click=async k=>p.locator('[data-act="'+k+'"]').first().click()
 await click('ride');await click('help0');await click('warm');await p.waitForSelector('#hud')
 await p.screenshot({path:'../entrance.png'});console.log(await p.locator('main').innerText())
 await p.keyboard.press('w');await p.keyboard.press('w')
 await p.locator('[data-act="last"]').waitFor({timeout:33000});assert.match(await p.locator('main').innerText(),/CLEAR ROUND/)
 assert.equal(errors.length,0)
 console.log('Warm-up to finish passed.')
}finally{await b.close()}
