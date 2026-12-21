// Render the same saved input under stadium lamps and daylight. The
// Cinematic path should reconstruct the same light after a camera cut.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const gpu=process.env.GPU==='1'
const out=process.env.OUT||'../lighting-ride'
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await browser.newPage({viewport:{width:704,height:396}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'ride.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async gpu=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,tracks}=await import('/content/circuit.ts'),{schooling:source,dressage}=await import('/content/courses.ts')
  const schooling=tracks.find(t=>t.id===source.id)
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if((view.backend==='WebGPU')!==gpu)throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rides=await (await fetch('/rounds.json')).json()
  const data=rides.find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const arena=new Run(wasm,schooling,0,data.help,0,0,data)
  const test=rides.find(r=>r.id==='salute')
  test.c=dressage('test','Halt at X')
  const court=new Run(wasm,test.c,0,test.help,0,0,test)
  let run=arena
  window.setup=(site,night)=>{
   const start=performance.now()
   run=site===10?court:arena
   view.prepare(site===10?test.c:visit(schooling,site,0,night||site>=5,night),0,false,true,true)
   const stats=view.scene.children.find(o=>o.userData.gallerySeats).userData.bounce
   if(site!==10&&!view.scene.userData.glass?.faces)throw Error('Missing stadium reflection geometry')
   return {...stats,glass:view.scene.userData.glass,ms:Math.round(performance.now()-start)}
  }
  window.draw=async(tick,cam)=>{
   await new Promise(requestAnimationFrame)
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS',run===court?'HALT AT X':'NEXT   '+s[24])
   view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt())
   return canvas.toDataURL().split(',')[1]
  }
 },gpu)
 for(const id of (process.env.SITES||'0,night,5,8,10').split(',')){
  const info=await p.evaluate(id=>window.setup(id==='night'?0:Number(id),id==='night'),id)
  console.log({gpu,id,...info})
  assert.ok(info.hits>0&&info.paths>info.hits&&info.occupied>0)
  let first
  for(const [tick,cam] of [[748,0],[808,5],[748,0]]){
   const img=await p.evaluate(args=>window.draw(...args),[tick,cam])
   assert.deepEqual(errors,[])
   assert.ok(img.length>15000)
   if(cam===0&&first)assert.ok(img===first,'Follow frame did not reproduce after camera change')
   else writeFileSync(out+'/'+(gpu?'gpu':'gl')+'-'+id+'-'+cam+'.png',Buffer.from(img,'base64'))
   first??=img
  }
 }
}finally{await browser.close()}
