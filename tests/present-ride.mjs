// Check the composited screenshot. Reading back the canvas alone
// misses a blank browser surface even with a working GPU context.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const out=process.env.OUT||'../present'
mkdirSync(out,{recursive:true})
// Count submissions separately from browser callbacks on a Vite dev server.
// Leave packaged builds untouched when timing is disabled.
const timed=process.env.TIMING==='1'
const gpu=process.env.GL!=='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:720,height:405}})
 p.setDefaultTimeout(160000)
 const errors=[]
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url().slice(0,140))})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{
  if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,230))
 })
 if(timed)await p.route('**/web/main.ts*',async route=>{
   const res=await route.fetch()
   const js=await res.text()
   const inject=js.replace(/lastDisplay = performance.now\(\);\s+if \(view.software/,'lastDisplay = performance.now(); if(live&&window.samples)window.samples.push([lastDisplay,pose[0],view.scale,view.backend]); if (view.software')
   if(js===inject)throw Error('Draw instrumentation unavailable')
   await route.fulfill({response:res,body:inject})
 })
 const mode=gpu?'gpu':'gl'
 await p.goto((process.env.BASE||'http://localhost:5330/')+'?graphics='+mode)
 await p.locator('.home').waitFor()
 assert.equal(await p.locator('#arena').evaluate(c=>!!c.getContext('webgpu')),gpu)
 const click=key=>p.locator('[data-act="'+key+'"]').first().click({force:true})
 const night=process.argv.includes('--night')
 if(night){
  await click('circuit')
  await p.locator('#athensLight').selectOption('1')
  const track=await p.locator('#track option').allInnerTexts()
  const i=track.findIndex(x=>x.includes('Schooling'))
  assert(i>0)
  await p.locator('#track').selectOption(String(i))
  await click('enterGP')
  assert.match(await p.locator('main').innerText(),/Floodlights/i)
 }else await click('ride')
 await click('help0');await click('start')
 await p.locator('#hud').waitFor()
 await p.waitForFunction(()=>!document.getElementById('preparing')&&document.getElementById('hud'))
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
 const shot=await p.screenshot({path:out+'/approach.png'})
 const coverage=await p.evaluate(async ([src,night])=>{
  const img=new Image()
  img.src='data:image/png;base64,'+src
  await img.decode()
  const c=document.createElement('canvas')
  c.width=144;c.height=81
  const ctx=c.getContext('2d')
  ctx.drawImage(img,0,0,c.width,c.height)
  const px=ctx.getImageData(0,24,144,34).data
  let turf=0,bay=0,navy=0
  for(let i=0;i<px.length;i+=4){
   const r=px[i],g=px[i+1],b=px[i+2]
   if(g>75&&g>1.4*b&&g>r*.86&&r>1.3*b)turf++
   const x=(i/4)%144
   // Under the banks the bay is dark. Require both the rump
   // below the saddle and the jacket between the shoulders.
   const y=Math.floor(i/576)+24
   if(night){
    if(x>=66&&x<78&&y>=45&&y<58&&r>35&&r>1.115*g&&r>1.23*b)bay++
    if(x>=68&&x<76&&y>=34&&y<41&&b>40&&b>1.45*r&&b>1.12*g)navy++
   }else if(x>63&&x<81&&r>50&&r>1.3*g&&r>1.36*b)bay++
  }
  return {turf,bay,navy}
 },[shot.toString('base64'),night])
 console.log(mode,coverage)
 assert.ok(coverage.turf>1700&&(night?coverage.bay>48&&coverage.navy>16:coverage.bay>20),'No grass or horse on the composited surface')
 if(timed)await p.evaluate(()=>{
   let t=performance.now()
   window.times=[];window.samples=[]
   const count=()=>{
    const a=performance.now()
    window.times.push(a-t);t=a
    if(document.getElementById('hud'))requestAnimationFrame(count)
   }
   requestAnimationFrame(count)
 })
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 await p.waitForSelector('[data-act=last],[data-act=continue]')
 if(timed){
  const times=await p.evaluate(()=>window.times)
  const elapsed=times.reduce((a,b)=>a+b,0)
  const samples=await p.evaluate(()=>window.samples)
  assert(samples.length>1)
  console.log(JSON.stringify({samples,submitted:samples.length*1000/elapsed}))
  const frames=times.length, sorted=[...times].sort((a,b)=>a-b)
  console.log(JSON.stringify({elapsed,frames,hz:frames*1000/elapsed,median:sorted[Math.floor(frames*.5)],p95:sorted[Math.floor(frames*.95)]}))
 }
 const result=await p.locator('main').innerText()
 console.log(result.slice(0,210),errors.slice(0,4))
 await p.screenshot({path:out+'/sheet.png'})
 assert.match(result,/CLEAR ROUND/)
 assert.deepEqual(errors,[])
}finally{await b.close()}
