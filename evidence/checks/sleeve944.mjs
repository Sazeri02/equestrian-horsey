// Reproduce the approach with the packaged replay UI and no state injection.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const path='../release944/replay/'
mkdirSync(path,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1100,height:688}})
 const errors=[]
 p.setDefaultTimeout(65000)
 p.on('pageerror',e=>errors.push(e.message))
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 await p.goto(process.env.BASE||'http://localhost:4350/game/')
 await p.waitForSelector('.home')
 await click('archive')
 await click('demo0')
 await p.waitForSelector('#seek')
 await p.keyboard.press('ArrowRight')
 for(let j=0;j<2;j++)await p.keyboard.press('c')
 assert.equal(await p.locator('#camname').innerText(),'Portrait')
 await p.evaluate(()=>document.fonts.ready)
 console.log('Chromium',b.version(),'SwiftShader, Auto, game canvas',await p.locator('#arena').evaluate(c=>[c.width,c.height]))
 const present=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
 for(const [tick,label] of [[656,'release'],[688,'flight'],[716,'first'],[723,'both'],[656,'repeat']]){
  await p.locator('#seek').evaluate((el,t)=>{el.value=String(t);el.dispatchEvent(new Event('input',{bubbles:true}))},tick)
  await present()
  for(const state of ['off','on']){
   if(state==='on')await p.keyboard.press('u')
   await p.waitForSelector('#hud',{state:state==='on'?'visible':'hidden'})
   await present()
   await p.screenshot({path:path+label+'-'+state+'.png'})
   assert.equal(await p.locator('#seek').inputValue(),String(tick))
  }
  console.log(tick,label,await p.locator('#moment').innerText(),await p.locator('#fault').innerText())
  await p.keyboard.press('u')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
