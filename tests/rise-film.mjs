// The same 120 Hz replay window in two game builds, sampled every tick.
// Each panel is produced by the WebGL game. Encoding at 30 fps gives 1/4 speed.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out='../departure929'
mkdirSync(out,{recursive:true})
try{
 const base=process.env.BASE||'http://localhost:5173/'
 for(const rev of [28,29]){
  if(rev===28&&process.env.REUSE){
   const {existsSync}=await import('node:fs')
   for(const cam of [0,3])for(let i=0;i<96;i++)assert.ok(existsSync(out+'/28-'+cam+'-'+String(i).padStart(3,'0')+'.jpg'))
   continue
  }
  const url=rev===28?(process.env.OLD||'http://localhost:5328/'):base
  const p=await browser.newPage({viewport:{width:832,height:468}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/push.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
  await p.goto(url+'push.html')
  await p.evaluate(async()=>{
   const {empty}=await import('/web/sim.ts')
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
   const canvas=document.querySelector('canvas')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const d=(await (await fetch('/rounds.json')).json())[2]
   if(d.id!=='balanced')throw Error('Practice line missing')
   d.c=schooling
   const view=await gameView(canvas)
   view.prepare(schooling,0,false)
   let run
   window.renderPush=(tick,cam,first)=>{
    if(first){
     run=new Run(wasm,schooling,0,d.help,0,0,d)
     view.reset();view.land.clear();run.seek(tick-28)
    }
    const s=run.s
    while(s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    if(tick!==s[0]||s[29]||view.actor.horse.geometry.index.count!==240000)throw Error('Unexpected replay or detail')
    view.draw(s,1/120,tick/120,cam,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared)
    return canvas.toDataURL('image/jpeg',.975).split(',')[1]
   }
  })
  for(const cam of [3,0]){
   for(let i=0;i<96;i++){
    const jpg=await p.evaluate(args=>window.renderPush(...args),[747+i,cam,!i])
    writeFileSync(out+'/'+rev+'-'+cam+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
   console.log(rev,cam,'96 frames from tick 747 to 842')
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
}finally{await browser.close()}
const inputs=['28-3','29-3','28-0','29-0'].flatMap(k=>['-framerate','30','-i',out+'/'+k+'-%03d.jpg'])
const stack='[0:v][1:v]hstack[a];[2:v][3:v]hstack[b];[a][b]vstack'
execFileSync('ffmpeg',['-loglevel','error','-y',...inputs,'-filter_complex',stack,'-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-g','10','-movflags','+faststart',out+'/rise929.mp4'])
execFileSync('ffmpeg',['-loglevel','error','-y','-i',out+'/rise929.mp4','-vf','select=eq(n\\,49)','-frames:v','1','-q:v','1',out+'/rise929.jpg'])
