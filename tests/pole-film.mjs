import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir=process.env.MIX||'../mix',probe=process.argv.includes('--probe')
mkdirSync(dir+'/frames',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:864,height:486}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/pole.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'pole.html')
 await p.evaluate(async()=>{
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {gameView}=await import('/web/scene.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/contact.json')).json();data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data),view=await gameView(canvas)
  view.prepare(schooling,0,false);view.reset()
  const lens=new PerspectiveCamera(44,16/9,.03,1500)
  const s=run.s
  window.take=tick=>{
   while(s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   const seconds=tick/120
   view.actor.pose(s,seconds,0,run.landingAt());view.land.update(s,0,run.landingAt(),run.shoesAt(),run.rails)
   view.land.board((Math.floor(s[26]*100)/100).toFixed(2),String(run.score.toFixed(1)),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   const phase=Math.min(1,Math.max(0,(tick-1200)/144)),ease=phase*phase*(3-2*phase)
   lens.position.set(-25.6,2.12-ease*.94,-8.42)
   lens.lookAt(-30,1.73-.94*ease,-(3.61+(s[2]-3.61)*(.5-.4*ease)))
   view.r.render(view.scene,lens)
   const rail=view.scene.children.find(o=>o.position.x===-30&&o.position.z===-3&&o.children.length>=3)
   return {jpg:canvas.toDataURL('image/jpeg',.966).split(',')[1],tick:s[0],height:rail?.children.at(-1)?.position.y,score:s[27],source:s[66],backend:view.backend}
  }
 })
 const frames=[]
 const ticks=probe?[1040,1193,1250,1271,1293,1321,1332,1343,1390]:Array.from({length:108},(_,i)=>966+i*4)
 for(let i=0;i<ticks.length;i++){
  const tick=ticks[i]
  const {jpg,...row}=await p.evaluate(t=>window.take(t),tick)
  assert.equal(row.tick,tick);frames.push(row)
  writeFileSync(dir+(probe?'/check-'+tick:'/frames/'+String(i).padStart(3,'0'))+'.jpg',Buffer.from(jpg,'base64'))
  if(probe||i%15===0)console.log(row)
 }
 assert.deepEqual(errors,[])
 if(!probe){
  writeFileSync(dir+'/pole-film.json',JSON.stringify(frames))
  execFileSync('ffmpeg',['-v','error','-y','-framerate','30','-i',dir+'/frames/%03d.jpg','-ss','0.45','-i',dir+'/contact.wav','-t','3.6','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','144k','-movflags','+faststart',dir+'/pole.mp4'])
 }
}finally{await browser.close()}
