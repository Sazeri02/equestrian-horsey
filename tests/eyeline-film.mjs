// A frame-stepped replay at quarter speed. Capture one frame per simulation
// tick with the in-game camera and scene, without interpolation or retiming
// within the shot. This film is for pose inspection only.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const folder=(process.env.OUT||'../eyeline')+'/'
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:640,height:360}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/visor.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'visor.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(d=>d.id==='balanced')
  data.version=14;data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  view.prepare(schooling,0,false,false,true)
  run.seek(430);view.reset();run.restoreFooting(view.land.footing.stepAt)
  window.nextShot=(at)=>{
   if(at){run.seek(at);view.reset()}
   const s=run.s
   view.draw(s,1/30,s[0]/120,8,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(s))
   const tick=s[0],jpg=canvas.toDataURL('image/jpeg',.97).split(',')[1]
   run.step(new Float32Array(9))
   return {tick,jpg}
  }
 })
 let peak
 for(let i=0;i<33;i++){
  const {tick,jpg}=await p.evaluate(()=>window.nextShot())
  assert.equal(tick,i+430)
  if(tick===441)peak=jpg
  if(i%10===0)console.log('Close-up',tick)
  writeFileSync(folder+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
 }
 const back=await p.evaluate(()=>window.nextShot(441))
 assert.equal(back.tick,441)
 assert.ok(peak===back.jpg,'Reverse seek changed the image')
 assert.deepEqual(errors,[])
}finally{await b.close()}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',folder+'%03d.jpg','-frames:v','33','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart',folder+'eyeline.mp4'])
console.log('33 consecutive poses, 430–462, 30 fps, quarter speed')
