// Additional D fixture. Verify the production scoreboard texture on both
// sides of the ten-second rollover, the fallen pole and the finish.
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'

const browser=await chromium.launch({
 executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']
})
try {
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const failures=[]
 page.on('pageerror',error=>failures.push(error.message))
 await page.addInitScript(()=>{
  const fill=CanvasRenderingContext2D.prototype.fillText
  window.arenaReadout={}
  CanvasRenderingContext2D.prototype.fillText=function(label,x,y,...args){
   if(this.canvas.width===640&&this.canvas.height===218&&y===132){
    if(x===22)window.arenaReadout.clock=label
    if(x===430)window.arenaReadout.fault=label
   }
   return fill.call(this,label,x,y,...args)
  }
 })
 const base=process.env.BASE||'http://localhost:5173/'
 const data=await (await page.request.get(new URL('rounds.json',base).href)).json()
 await page.goto(base)
 const click=id=>page.locator('[data-act="'+id+'"]').first().click({force:true})
 // Use a fresh browser profile and the public save importer for a longer ride.
 const path='tests/traces/legacy-rides.json'
 await click('settings')
 await click('tab3')
 await page.locator('#file').setInputFiles(path)
 await click('commit')
 await click('back')
 await page.locator('.home').waitFor()
 data[2]=JSON.parse(readFileSync(path,'utf8')).rides[2]
 await click('archive')
 for(const i of [0,1,2]){
  await click(i===2?'watch2':'demo'+i)
  await page.locator('#seek').waitFor()
  await click('hud')
  const rec=data[i],start=rec.events.find(e=>e.type===2).value
  const finish=rec.events.find(e=>e.type===9)
  const ticks=i===2?[7413,7414,7415,7416,7417,7418,7416,7415,7414,8063,7415,8063]:[235,236,237,238,239,240,241,242,243,244,245,246,247,248,355,356,1305,1306,1434,1435,1436,1437,5767,5768,5767,1436,1435,1306,1305,235,5768]
  const readings=await page.evaluate(ticks=>{
   const bar=document.querySelector('#seek')
   return ticks.map(t=>{
    bar.value=String(t)
    bar.dispatchEvent(new Event('input',{bubbles:true}))
    return {tick:+bar.value,board:{...window.arenaReadout},clock:document.querySelector('#clock').textContent,fault:document.querySelector('#fault').textContent}
   })
  },ticks)
  for(const [n,{tick,board,clock,fault}] of readings.entries()){
   assert.equal(tick,ticks[n])
   const elapsed=tick===finish.tick?finish.elapsed:Math.max(0,(tick-start)/120)
   const rounded=Number(elapsed.toFixed(2))
   const expected=Math.floor(rounded/60)+':'+(rounded%60).toFixed(2).padStart(5,'0')
   assert.equal(clock,expected,'HUD time at tick '+tick)
   assert.equal(fault,i===1&&tick>=1306?'4':'0','HUD faults at tick '+tick)
   assert.deepEqual(board,{clock,fault},'Board vs HUD at tick '+tick)
  }
  if(i===2){
   assert.deepEqual(readings.slice(1,5).map(r=>r.clock),['0:59.99','1:00.00','1:00.00','1:00.01'])
   assert.equal(readings.at(-1).clock,'1:05.39')
   console.log('Night ride',readings.length,'seeks across a minute and the finish',readings.map(r=>r.clock))
  }else console.log('Schooling ride',i,'verified',readings.length,'seeks, 10 s boundary',readings.slice(18,22).map(r=>r.clock),'finish',readings.at(-1).board)
  await click('back')
 }
 assert.deepEqual(failures,[])
} finally {await browser.close()}
