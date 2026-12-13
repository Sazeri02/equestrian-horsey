import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../reference'
mkdirSync(dir,{recursive:true})
const movie=!!process.env.MOVIE
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:864,height:486}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
try{
 await p.route('**/motion.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5197/')+'motion.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts')
  const {schooling}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts')
  const {empty,nearest}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rec=await (await fetch('/tests/traces/school.json')).json()
  rec.c=schooling
  const run=new Run(wasm,schooling,0,rec.help,0,0,rec)
  view.prepare(schooling,0,false)
  let j=0
  window.snap=(cam,tick)=>{
   if(tick<=run.s[0]){run.seek(0);view.land.clear();view.reset();j=0}
   while(run.s[0]<tick&&!run.finished){
    run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)})
    j=nearest(run.path,run.s[1],run.s[2],j)
   }
   const s=run.s,last=rec.events.findLast(e=>e.type===12&&e.tick<=tick)
   view.land.guide?.(cam===0?run.path:undefined,j)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE    124    ELENA','NEXT    '+s[24])
   view.draw(s,1/30,tick/120,cam,false,6.1,47,0,0,run.landingAt?.()??Infinity)
   const actor=view.actor
   return {tick:s[0],time:s[26],score:run.score,height:s[17],turn:s[32],yaw:s[3],cam,tail:actor.tail.ends[0].toArray(),fold:actor.torso.rotation.z,shoes:Array.from(s.slice(48,64)),image:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 })
 const out=[]
 const sample=async(cam,t)=>{
  const {image,...frame}=await p.evaluate(a=>window.snap(...a),[cam,t])
  assert.equal(t,frame.tick)
  assert.equal(frame.score,0)
  const name=movie?String(out.length).padStart(4,'0'):cam+'-'+t
  writeFileSync(dir+'/'+name+'.jpg',Buffer.from(image,'base64'));out.push(frame)
  if(!movie||out.length%30===0)console.log(name,cam,t,frame.turn.toFixed(3),frame.fold.toFixed(2))
 }
 if(movie){
  for(const [cam,start,count] of [[0,420,120],[3,540,75],[0,1512,147]]){
   for(let i=0;i<count;i++)await sample(cam,start+i*4)
  }
 }else{
  for(const t of [433,601,682,741,1690,1730,1770,1810,1890,1930,1970,2010])await sample(0,t)
  for(const t of [602,667,686,700,719,733,761,790])await sample(3,t)
 }
 assert.deepEqual(errors,[])
 writeFileSync(dir+'/samples.json',JSON.stringify(out,null,2))
}finally{await b.close()}
if(movie)execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','30','-i',dir+'/%04d.jpg','-frames:v','342','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',dir+'/ride.mp4'])
