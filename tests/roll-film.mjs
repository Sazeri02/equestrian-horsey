// The same 120 Hz replay window in two renderer versions, sampled every tick.
// Each panel is produced by the WebGL game. Encoding at 30 fps gives 1/4 speed.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out='../departure927'
mkdirSync(out,{recursive:true})
try{
 const base=process.env.BASE||'http://localhost:5173/'
 for(const rev of [26,27]){
  const url=rev===26?(process.env.OLD||'http://localhost:5226/'):base
  const p=await browser.newPage({viewport:{width:832,height:468}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/push.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
  await p.goto(url+'push.html')
  await p.evaluate(async()=>{
   const {empty}=await import('/web/sim.ts')
   const {gameView}=await import('/web/scene.ts'),{gatherRide}=await import('/tests/gather-ride.ts')
   const canvas=document.querySelector('canvas')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const {PerspectiveCamera}=await import('/tests/film-camera.ts')
   const {V}=await import('/web/mesh.ts')
   const lens=new PerspectiveCamera(25,16/9,.02,1500)
   const xc=gatherRide(wasm,12,1,0,true,4).course
   const view=await gameView(canvas)
   view.prepare(xc,1,false)
   let run
   window.renderPush=(tick,cam,first)=>{
    if(first){
     run=gatherRide(wasm,12,1,0,true,4)
     view.reset();view.land.clear();run.seek(tick-28)
    }
    const s=run.s
    while(s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    if(tick!==s[0]||s[29]||view.actor.horse.geometry.index.count!==240000)throw Error('Unexpected replay or detail')
    view.draw(s,1/120,tick/120,cam,false,6.1,47,0,0,run.landingAt())
    if(cam===3){
     const root=view.actor.root
     root.updateMatrixWorld(true)
     const pt=(x,y,z)=>V(x,y+s[17],z).applyMatrix4(root.matrixWorld)
     lens.position.copy(pt(.21,1.08,4.09))
     lens.lookAt(pt(.29,.82,0))
     view.r.render(view.scene,lens)
    }
    return canvas.toDataURL('image/jpeg',.975).split(',')[1]
   }
  })
  for(const cam of [3,0]){
   for(let i=0;i<96;i++){
    const jpg=await p.evaluate(args=>window.renderPush(...args),[985+i,cam,!i])
    writeFileSync(out+'/'+rev+'-'+cam+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
   console.log(rev,cam,'96 frames from tick 985 to 1080')
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await browser.close()}
if(process.env.FRAMES_ONLY)process.exit(0)
const inputs=['26-3','27-3','26-0','27-0'].flatMap(k=>['-framerate','30','-i',out+'/'+k+'-%03d.jpg'])
const stack='[0:v][1:v]hstack[a];[2:v][3:v]hstack[b];[a][b]vstack'
execFileSync('ffmpeg',['-loglevel','error','-y',...inputs,'-filter_complex',stack,'-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-g','10','-movflags','+faststart',out+'/roll927.mp4'])
execFileSync('ffmpeg',['-loglevel','error','-y','-i',out+'/roll927.mp4','-vf','select=eq(n\\,44)','-frames:v','1','-q:v','1',out+'/roll927.jpg'])
