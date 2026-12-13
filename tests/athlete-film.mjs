import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const folder='../athlete-motion/'
for(const d of [folder,'../review','../footage'])mkdirSync(d,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await b.newPage({viewport:{width:800,height:450}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 await page.route('**/rider-study.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'rider-study.html')
 const spec=await page.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts')
  const {schooling}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts')
  const {empty}=await import('/web/sim.ts')
  const {V}=await import('/web/mesh.ts')
  const canvas=document.querySelector('canvas')
  const view=await gameView(canvas)
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const lens=new PerspectiveCamera(31,16/9,.02,1500)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rec=await (await fetch('/tests/traces/school.json')).json()
  rec.c=schooling
  const run=new Run(wasm,schooling,0,rec.help,0,0,rec)
  view.prepare(schooling,0,false)
  const angles=[[.22,1.91,3.82],[2.76,1.99,-3.25],[-3.33,2.08,2.78]]
  window.snap=(cam,tick)=>{
   if(tick<run.s[0]){run.seek(410);view.land.clear()}
   while(run.s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb)})
   const s=run.s
   const rider=view.actor
   rider.pose(s);view.land.update(s);rider.root.updateMatrixWorld(true)
   const point=(x,y,z)=>V(x,y+s[17]*.93,z).applyMatrix4(rider.root.matrixWorld)
   lens.position.copy(point(...angles[cam]))
   lens.lookAt(point(.12,1.654,0))
   view.r.render(view.scene,lens)
   return {tick:s[0],t:s[26],angle:cam,score:run.score,air:s[17],hand:rider.limbs[1].hand.position.toArray(),image:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
  return {angles,backend:view.backend,gpu:view.gpu,horse:view.actor.horse.geometry.index.count/3}
 })
 assert.equal(spec.horse,80000)
 const rows=[]
 for(let a=0;a<3;a++)for(let j=0;j<48;j++){
  const tick=555+5*j
  const {image,...frame}=await page.evaluate(([a,t])=>window.snap(a,t),[a,tick])
  assert.equal(frame.tick,tick)
  if(a>0)assert.deepEqual(frame.hand,rows[j].hand)
  writeFileSync(folder+String(rows.length).padStart(4,'0')+'.jpg',Buffer.from(image,'base64'))
  rows.push(frame)
  if(j%12===11)console.log(rows.length,'frames. Facing',a,'tick',tick)
 }
 assert.deepEqual(errors,[])
 writeFileSync('../review/athlete-motion.json',JSON.stringify({spec,rows},null,2))
}finally{await b.close()}
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',folder+'%04d.jpg','-frames:v','144','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','../footage/rider.mp4'])
