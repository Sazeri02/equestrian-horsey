// Require actual 24 kHz samples from the game after an offline reload.
// Separately block the WAV and verify the procedural fallback in a fresh browser context.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const base=process.env.BASE||'http://localhost:53918/?graphics=gl'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const offline of [true,false]){
  const context=await browser.newContext({viewport:{width:840,height:580},serviceWorkers:offline?'allow':'block'})
  const page=await context.newPage()
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const click=id=>page.locator('[data-act="'+id+'"]').first().click()
  await page.addInitScript(()=>{
   window.played=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.sampleRate===24000)window.played.push(this.buffer.length)
    return start.apply(this,args)
   }
  })
  if(!offline)await page.route('**/sound/stride.wav',r=>r.abort())
  await page.goto(base)
  if(offline){
   await click('settings');await click('tab3');await click('offline')
   await page.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('verified'))
   await context.setOffline(true)
   await page.reload()
   const bytes=await page.evaluate(async()=>(await (await fetch('./sound/stride.wav')).arrayBuffer()).byteLength)
   assert.equal(bytes,514604)
   const scans=await page.evaluate(async()=>{
    const manifest=await (await fetch('./manifest.json')).json()
    return Promise.all(manifest.filter(f=>f.id.startsWith('footing/')).map(async f=>{
     const img=new Image()
     img.src='./'+f.id
     await img.decode()
     return [img.width,img.height]
    }))
   })
   assert.deepEqual(scans,Array(4).fill([1024,1024]))
   console.log('Decoded four 1K footing maps offline')
   const lights=await page.evaluate(async()=>{
    const manifest=await (await fetch('./manifest.json')).json()
    return Promise.all(manifest.filter(f=>f.id.startsWith('light/')).map(async f=>{
     const bytes=await (await fetch('./'+f.id)).arrayBuffer()
     const hash=await crypto.subtle.digest('SHA-256',bytes)
     return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')===f.sha256
    }))
   })
   assert.deepEqual(lights,[true,true])
   console.log('Both offline HDR hashes match')
  }
  await click('ride');await click('help0');await click('start');await page.waitForSelector('#hud')
  for(let i=0;i<3;i++)await page.keyboard.press('w')
  // The breath windows occupy 11520 frames. The synthesized version is 9120.
  await page.waitForFunction(n=>played.includes(n),offline?11520:9120)
  const played=await page.evaluate(()=>window.played)
  assert.ok(played.some(n=>n>5600&&n<9000))
  assert(!played.includes(offline?9120:11520))
  assert.deepEqual(errors,[])
  console.log(offline?'Offline after reload':'Missing WAV',played.slice(0,18))
  await context.close()
 }
}finally{await browser.close()}
