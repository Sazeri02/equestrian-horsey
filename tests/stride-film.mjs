// The same 120 Hz replay window in two simulation revisions, sampled every tick.
// Each panel is produced by the WebGL game. Encoding at 30 fps gives 1/4 speed.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out='../departure923'
mkdirSync(out,{recursive:true})
try{
 const base=process.env.BASE||'http://localhost:5173/'
 for(const rev of [8,9]){
  const p=await browser.newPage({viewport:{width:832,height:468}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/push.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
  await p.goto(base+'push.html')
  await p.evaluate(async revision=>{
   const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {gameView}=await import('/web/scene.ts'),{xc}=await import('/content/courses.ts')
   const canvas=document.querySelector('canvas')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const data=await (await fetch('/tests/traces/xc.json')).json();data.c=xc;data.version=revision
   const view=await gameView(canvas)
   view.prepare(xc,0,false)
   let run
   window.renderPush=(tick,cam,first)=>{
    if(first){
     run=new Run(wasm,xc,0,data.help,0,0,data)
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
    const jpg=await p.evaluate(args=>window.renderPush(...args),[39902+i,cam,!i])
    writeFileSync(out+'/'+rev+'-'+cam+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
   console.log(rev,cam,'96 frames from tick 39902 to 39997')
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await browser.close()}
const inputs=['8-3','9-3','8-0','9-0'].flatMap(k=>['-framerate','30','-i',out+'/'+k+'-%03d.jpg'])
const stack='[0:v][1:v]hstack[a];[2:v][3:v]hstack[b];[a][b]vstack'
execFileSync('ffmpeg',['-loglevel','error','-y',...inputs,'-filter_complex',stack,'-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-g','10','-movflags','+faststart',out+'/stride923.mp4'])
execFileSync('ffmpeg',['-loglevel','error','-y','-i',out+'/stride923.mp4','-vf','select=eq(n\\,44)','-frames:v','1','-q:v','1',out+'/stride923.jpg'])
