// The same 120 Hz replay window in two simulation revisions, sampled every tick.
// Each panel is produced by the WebGL game. Encoding at 30 fps gives 1/4 speed.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out='../departure925'
mkdirSync(out,{recursive:true})
try{
 const base=process.env.BASE||'http://localhost:5173/'
 for(const rev of [10,11]){
  if(rev===10&&process.env.PREVIOUS_FRAMES){
   const {copyFileSync}=await import('node:fs')
   for(const cam of [3,0])for(let i=0;i<96;i++){
    const frame='/10-'+cam+'-'+String(i).padStart(3,'0')+'.jpg'
    copyFileSync(process.env.PREVIOUS_FRAMES+frame,out+frame)
   }
   console.log('Using original 0.9.24 capture, 192 frames')
   continue
  }
  const url=rev===10?(process.env.OLD||'http://localhost:5224/'):base
  const p=await browser.newPage({viewport:{width:832,height:468}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/push.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
  await p.goto(url+'push.html')
  await p.evaluate(async revision=>{
   const {empty}=await import('/web/sim.ts')
   const {gameView}=await import('/web/scene.ts'),{expertRide}=await import('/tests/expert-ride.ts')
   const canvas=document.querySelector('canvas')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const xc=expertRide(wasm,revision).course
   const view=await gameView(canvas)
   view.prepare(xc,0,false)
   let run
   window.renderPush=(tick,cam,first)=>{
    if(first){
     run=expertRide(wasm,revision)
     view.reset();view.land.clear();run.seek(tick-28)
    }
    const s=run.s
    while(s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    if(tick!==s[0]||s[29]||view.actor.horse.geometry.index.count!==240000)throw Error('Unexpected replay or detail')
    view.draw(s,1/120,tick/120,cam,false,6.1,47,0,0,run.landingAt())
    return canvas.toDataURL('image/jpeg',.975).split(',')[1]
   }
  },rev)
  for(const cam of [3,0]){
   for(let i=0;i<96;i++){
    const jpg=await p.evaluate(args=>window.renderPush(...args),[829+i,cam,!i])
    writeFileSync(out+'/'+rev+'-'+cam+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
   console.log(rev,cam,'96 frames from tick 829 to 924')
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await browser.close()}
const inputs=['10-3','11-3','10-0','11-0'].flatMap(k=>['-framerate','30','-i',out+'/'+k+'-%03d.jpg'])
const stack='[0:v][1:v]hstack[a];[2:v][3:v]hstack[b];[a][b]vstack'
execFileSync('ffmpeg',['-loglevel','error','-y',...inputs,'-filter_complex',stack,'-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-g','10','-movflags','+faststart',out+'/fold925.mp4'])
execFileSync('ffmpeg',['-loglevel','error','-y','-i',out+'/fold925.mp4','-vf','select=eq(n\\,57)','-frames:v','1','-q:v','1',out+'/fold925.jpg'])
