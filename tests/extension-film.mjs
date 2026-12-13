// The same 120 Hz replay window in two game builds, sampled every tick.
// Each panel is produced by the WebGL game. Encoding at 30 fps gives 1/4 speed.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out='../departure931'
mkdirSync(out,{recursive:true})
try{
 const base=process.env.BASE||'http://localhost:5173/'
 for(const rev of [14,15]){
  const url=base
  const p=await browser.newPage({viewport:{width:832,height:468}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/push.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
  await p.goto(url+'push.html')
  await p.evaluate(async revision=>{
   const {empty}=await import('/web/sim.ts')
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{ring}=await import('/content/courses.ts')
   const canvas=document.querySelector('canvas')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const d=(await (await fetch('/extension.json')).json())
   if(d.ticks!==585)throw Error('Practice line missing')
   d.c=ring[0];d.version=revision
   const view=await gameView(canvas)
   view.prepare(ring[0],1,false)
   let run
   window.renderPush=(tick,cam,first)=>{
    if(first){
     run=new Run(wasm,ring[0],1,0,0,0,d)
     view.reset();view.land.clear();run.seek(tick-28)
    }
    const s=run.s
    while(s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    if(tick!==s[0]||s[29]||view.actor.horse.geometry.index.count!==240000)throw Error('Unexpected replay or detail')
    view.draw(s,1/120,tick/120,cam,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared)
    return canvas.toDataURL('image/jpeg',.975).split(',')[1]
   }
  },rev)
  for(const cam of [3]){
   for(let i=0;i<96;i++){
    const jpg=await p.evaluate(args=>window.renderPush(...args),[362+i,cam,!i])
    writeFileSync(out+'/'+rev+'-'+cam+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
   console.log(rev,cam,'96 frames from tick 362 to 457')
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await browser.close()}
const inputs=['14-3','15-3'].flatMap(k=>['-framerate','30','-i',out+'/'+k+'-%03d.jpg'])
const stack='[0:v][1:v]hstack'
execFileSync('ffmpeg',['-loglevel','error','-y',...inputs,'-filter_complex',stack,'-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-g','10','-movflags','+faststart',out+'/extension931.mp4'])
execFileSync('ffmpeg',['-loglevel','error','-y','-i',out+'/extension931.mp4','-vf','select=eq(n\\,63)','-frames:v','1','-q:v','1',out+'/extension931.jpg'])
