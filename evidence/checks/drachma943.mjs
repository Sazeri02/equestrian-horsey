// Drive the static build using only the game interface. Save unmodified
// screenshots and two HUD states of a paused frame from that same ride.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const path='../lantern943/ride/'
mkdirSync(path,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:960,height:540}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
const key=k=>p.keyboard.press(k)
const save=name=>p.screenshot({path:path+name+'.png'})
try{
 await p.goto(process.env.BASE||'http://127.0.0.1:4347/game/')
 await p.waitForSelector('.home')
 for(const id of ['comp','disc0','quick3','help0','warm'])await click(id)
 await p.waitForSelector('#hud')
 await p.waitForFunction(()=>!document.getElementById('preparing'))
 console.log('Canvas',await p.locator('#arena').evaluate(c=>[c.width,c.height]))
 for(const k of ['w','w','w','x'])await key(k)
 for(const [t,id] of [[2,'first'],[19,'approach'],[21,'fourth'],[27,'bend']]){
  await p.waitForFunction(t=>parseFloat(document.querySelector('#clock')?.textContent.split(':')[1])>=t,t,{timeout:80000})
  await save(id)
  console.log(id,await p.locator('#clock').innerText(),await p.locator('#next').innerText())
 }
 await p.waitForSelector('[data-act="last"]',{timeout:160000})
 await save('sheet')
 const score=await p.locator('main').innerText()
 console.log(score.slice(0,285))
 assert.match(score,/CLEAR ROUND/)
 await click('last')
 await p.waitForSelector('#seek')
 await key('ArrowRight')
 await key('c');await key('c')
 assert.equal(await p.locator('#camname').innerText(),'Portrait')
 const list=await p.locator('#bookmark option').evaluateAll(es=>es.map(o=>[o.value,o.textContent]))
 console.log('Moments',list.slice(0,10))
 const fourth=list.find(([v,t])=>/Takeoff.*4\b/i.test(t))
 const tick=fourth?Number(fourth[0])+94:2834
 const seek=async t=>{
  await p.locator('#seek').evaluate((el,i)=>{el.value=String(i);el.dispatchEvent(new Event('input',{bubbles:true}))},t)
  await p.waitForFunction(t=>Number(document.querySelector('#seek').value)===t,t)
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
 }
 await seek(tick)
 await save('portrait')
 await key('u')
 await p.waitForSelector('#hud')
 await save('hud')
 await key('u')
 await p.waitForSelector('#hud',{state:'hidden'})
 await save('reverse')
 assert.equal(Number(await p.locator('#seek').inputValue()),tick)
 console.log('Portrait HUD off, on and off again at tick',tick)
 assert.deepEqual(errors,[])
}catch(e){
 await save('problem')
 throw e
}finally{await b.close()}
