import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}}),errors=[]
 p.setDefaultTimeout(65000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.calls=[]
  const gl=WebGL2RenderingContext.prototype,original=gl.fenceSync,link=gl.linkProgram,dispose=gl.deleteSync
  gl.fenceSync=function(...args){window.calls.push('fence');return original.apply(this,args)}
  gl.deleteSync=function(...args){window.calls.push('dispose');return dispose.apply(this,args)}
  gl.linkProgram=function(...args){window.calls.push('link');return link.apply(this,args)}
 })
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 const tally=name=>p.evaluate(name=>window.calls.filter(n=>n===name).length,name)
 await p.goto(process.env.BASE||'http://127.0.0.1:4366/game/')
 await p.waitForSelector('.home')
 await click('ride');await click('pair')
 await p.waitForTimeout(1700)
 assert.equal(await tally('fence'),0)
 console.log('Left the briefing before preparation. No fence created.')
 const before=await tally('link')
 await click('horse1')
 await p.waitForFunction(n=>window.calls.filter(x=>x==='link').length>n,before)
 assert.equal(await p.locator('#hud').count(),0)
 await click('pair')
 await click('horse2');await click('help0')
 await p.waitForFunction(()=>window.calls.filter(x=>x==='dispose').length>=2)
 await p.waitForTimeout(1300)
 assert.match(await p.locator('.sheet').innerText(),/Sienna/i)
 assert.equal(await p.locator('#clock').count(),0)
 console.log('Switched from a prepared Orion to Sienna. No ride clock on briefing.')
 await p.setViewportSize({width:800,height:510})
 await click('start')
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 await p.waitForSelector('[data-act=last]')
 const sheet=await p.locator('main').innerText()
 assert.match(sheet,/SIENNA/i)
 assert.match(sheet,/CLEAR ROUND/i)
 assert.equal(await tally('dispose'),await tally('fence'))
 console.log('Resized and queued three gait changes. Sienna cleared the first fence.',sheet.slice(0,90).replaceAll('\n',' '),'GPU fences released',await tally('dispose'))
 await click('home');await p.waitForSelector('.home')
 await p.waitForFunction(()=>!document.getElementById('behind').hidden)
 assert.deepEqual(errors,[])
 console.log('Returned to the home view with backdrop visible.')
}finally{await b.close()}
