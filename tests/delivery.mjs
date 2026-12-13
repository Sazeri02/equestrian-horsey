import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const base=process.env.BASE||'http://localhost:3000/game/'
const profile={viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1.25}
const errors=[]
let ctx=await b.newContext(profile)
async function load(ctx){
 let p=await ctx.newPage()
 p.setDefaultTimeout(35000)
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('request',req=>{if(new URL(req.url()).origin!==new URL(base).origin)errors.push(req.url())})
 await p.goto(base)
 await p.locator('.home').waitFor()
 return p
}
try{
 await ctx.addInitScript(()=>{Object.defineProperty(navigator,'gpu',{value:undefined})})
 let p=await load(ctx)
 let click=a=>p.locator('[data-act="'+a+'"]').first().click()
 let capture=name=>p.screenshot({path:'../'+name+'.png'})
 let fits=async()=>assert.ok(await p.evaluate(()=>Array.from(document.querySelectorAll('.actions button,.mainnav button')).every(t=>t.getBoundingClientRect().bottom<=innerHeight+1&&t.getBoundingClientRect().right<=innerWidth+1)))
 await capture('phone');await fits()
 await click('ride');await fits();await capture('phone-brief')
 console.log('nested site loaded with no WebGPU, narrow home and briefing fit')
 await click('back');await click('settings');await click('tab3')
 await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('MB'))
 console.log('Pack size',await p.locator('#pack').innerText())
 await click('offline')
 await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('verified'))
 assert.ok(await p.evaluate(async()=>{const cache=await caches.open((await caches.keys())[0]);return cache.delete('./ride-v4.wasm')}))
 await click('offline')
 await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('verified'))
 assert.ok(await p.evaluate(async()=>!!(await caches.match('./ride-v4.wasm'))))
 console.log('Recovered evicted replay module and rechecked the pack')
 await p.locator('#file').setInputFiles('tests/traces/legacy-rides.json');await click('commit');await p.waitForTimeout(400)
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 console.log('worker ready',await p.evaluate(async()=>[await caches.keys(),(await (await caches.open((await caches.keys())[0])).keys()).length]))
 await ctx.setOffline(true);await p.reload();await p.locator('.home').waitFor()
 console.log('offline reload succeeded')
 await click('archive');await click('watch0')
 await p.waitForSelector('#seek');await p.keyboard.press('ArrowRight')
 console.log('Legacy v4 replay loaded offline',await p.locator('#replayclock').innerText())
 await click('back')
 assert.match(await p.locator('[data-act="watch1"]').innerText(),/46[.]10/)
 await click('watch1');await p.waitForSelector('#seek')
 assert.equal(await p.locator('#seek').getAttribute('max'),'5768')
 for(const tick of [5767,646,675,5767]){
  await p.locator('#seek').evaluate((el,t)=>{el.value=String(t);el.dispatchEvent(new Event('input',{bubbles:true}))},tick)
  await p.waitForFunction(t=>document.getElementById('seek').value===String(t),tick)
  await p.keyboard.press('ArrowRight')
  await p.waitForFunction(t=>document.getElementById('seek').value===String(t+1),tick)
 }
 assert.match(await p.locator('#replayclock').innerText(),/48[.]07/)
 console.log('Legacy v5 eight-effort round loaded, rewound across takeoff and completed offline',await p.locator('#replayclock').innerText())
 await click('back');await click('watch2');await p.waitForSelector('#seek')
 assert.equal(await p.locator('#seek').getAttribute('max'),'8063')
 for(const tick of [2785,2786,2785]){
  await p.locator('#seek').evaluate((el,t)=>{el.value=String(t);el.dispatchEvent(new Event('input',{bubbles:true}))},tick)
  await p.keyboard.press('ArrowRight')
  await p.waitForFunction(t=>document.getElementById('seek').value===String(t+1),tick)
 }
 console.log('Legacy v6 night round played across the previous takeoff offline',await p.locator('#replayclock').innerText())
 await click('back');await click('watch3');await p.waitForSelector('#seek')
 assert.equal(await p.locator('#seek').getAttribute('max'),'5768')
 // A replay starts with its scoreboard hidden. Show the HUD to compare
 // the four-fault boundary on both passes and clear it on rewind.
 await click('hud')
 await p.locator('#fault').waitFor({state:'attached'})
 for(const tick of [722,1305,715,1305]){
  await p.locator('#seek').evaluate((el,t)=>{el.value=String(t);el.dispatchEvent(new Event('input',{bubbles:true}))},tick)
  assert.equal(await p.locator('#fault').textContent(),'0')
  await p.keyboard.press('ArrowRight')
  await p.waitForFunction(t=>document.getElementById('seek').value===String(t+1),tick)
  assert.equal(await p.locator('#fault').textContent(),tick===1305?'4':'0')
 }
 console.log('Legacy v7 schooling rail contact replayed offline and reversed to first landing',await p.locator('#replayclock').innerText())
 await click('back');await click('demo1');await p.waitForSelector('#seek')
 await p.keyboard.press('ArrowRight')
 console.log('saved demo works offline',await p.locator('#replayclock').innerText())
 await p.setViewportSize({width:844,height:390});await click('back');await click('back')
 await p.waitForTimeout(500);await capture('landscape');await fits()
 await ctx.close()
 ctx=await b.newContext({viewport:{width:1024,height:640}})
 await ctx.addInitScript(()=>{
   Object.defineProperty(navigator,'gpu',{value:{requestAdapter:()=>Promise.reject(Error('test adapter refused'))}})
   Object.defineProperty(window,'indexedDB',{get:()=>{throw new Error('test storage unavailable')}})
 })
 p=await load(ctx);assert.match(await p.locator('footer').innerText(),/SESSION ONLY/)
 await click('ride');await click('help0');await click('start');await p.locator('.hud').waitFor()
 await p.keyboard.press('c');await p.keyboard.press('Escape');await p.locator('[data-act="continue"]').waitFor()
 await click('settings');await click('tab1');await click('bind-up');await p.keyboard.press('z')
 assert.equal(await p.locator('[data-act="bind-up"]').innerText(),'Z')
 assert.equal(await p.locator('[data-act="bind-latL"]').innerText(),'W')
 console.log('adapter failure and storage denied fallback, key conflict resolved')
 assert.deepEqual(errors,[])
}finally{await b.close()}
