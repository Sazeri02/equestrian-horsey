import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1200,height:750}})
let err=[]
page.on('pageerror',e=>{err.push(e);console.log('ERROR',e)})
page.on('console',e=>{if(['error','warning'].includes(e.type()))console.log(e.text().slice(0,230))})
page.setDefaultTimeout(Number(process.env.TIMEOUT||45000))
const screenshot=async name=>{await page.screenshot({path:(process.env.OUT||'..')+'/'+name+'.png',timeout:Number(process.env.TIMEOUT||50000)});console.log(name,Date.now(),(await page.locator('main').innerText()).slice(0,300))}
const click=async a=>page.locator('[data-act="'+a+'"]').first().click({force:true})
try {
// Observe the real 640 by 218 arena texture and HUD on the production
// bundle. Neither the official clock nor any simulation input is replaced.
await page.addInitScript(()=>{
 const draw=CanvasRenderingContext2D.prototype.fillText
 const log=window.compareClocks={board:[],hud:[]}
 CanvasRenderingContext2D.prototype.fillText=function(label,x,y,...args){
  if(this.canvas.width===640&&this.canvas.height===218&&x===22&&y===132){
    log.board.push(label)
    queueMicrotask(()=>{const t=document.getElementById('clock');if(t)log.hud.push([label,t.textContent])})
  }
  return draw.call(this,label,x,y,...args)
 }
 const changes=new MutationObserver(list=>{
  for(const m of list)if(m.target.id==='clock'&&m.target.textContent)log.last=m.target.textContent
 })
 changes.observe(document,{subtree:true,childList:true})
})
console.log('start',Date.now())
await page.goto(process.env.BASE||'http://localhost:5173/')
await page.locator('.home').waitFor()
await screenshot('opening')
await click('ride');await screenshot('brief')
await click('help0')
await click('start')
await page.locator('.hud').waitFor()
await page.keyboard.press('w');await page.keyboard.press('w');await page.keyboard.press('w')
console.log('three taps')
await page.waitForTimeout(620)
console.log('approach',await page.locator('main').innerText())
await page.keyboard.press('Escape')
await screenshot('paused')
await click('continue')
await page.locator('[data-act="last"]').waitFor()
await screenshot('finish');assert.match(await page.locator('main').innerText(),/CLEAR ROUND/)
const times=await page.evaluate(()=>window.compareClocks)
assert.ok(times.hud.length>=5,'Need more in-ride timestamps')
for(const [board,hud] of times.hud)assert.equal(board,hud,'Board clock differs from HUD')
assert.equal(times.board.at(-1),'0:06.50','Arena texture at the finish')
assert.equal(times.last,times.board.at(-1),'Last HUD update, before removal')
assert.ok((await page.locator('main').innerText()).includes('TIME\n'+times.last),'Results and HUD clocks differ')
console.log('All',times.hud.length,'sampled board updates agree with HUD. Final texture, HUD and sheet',times.last)
await click('last')
await page.waitForSelector('#seek');await screenshot('repeat')
await click('back');await click('home')
await click('comp');await click('disc1');await click('quick0');await click('start');await page.locator('.hud').waitFor()
await screenshot('dressage')
await page.keyboard.press('Escape');await click('leave');await click('home')
await click('train');await click('school3');await click('start');await page.locator('.hud').waitFor()
await screenshot('country')
await page.keyboard.press('Escape');await click('leave');await click('home')
await click('comp');await click('disc0');await click('quick3');await click('start');await page.locator('.hud').waitFor()
await screenshot('night')
assert.equal(err.length,0)
} catch(e){console.log(e);await screenshot('failure');process.exitCode=1}finally{await browser.close()}
