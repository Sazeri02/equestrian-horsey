// Serve 0.9.42 and the current source with Vite. Use the same revision
// 15 recording on both pages, independently restoring the hoofprints.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root='../review/lantern943'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],runs=[]
try{
 for(const [name,url] of [['prior',process.env.BEFORE||'http://localhost:5362/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+name
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/lantern-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'lantern-film.html')
  const still=await page.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {ring}=await import('/content/courses.ts')
   const {V}=await import('/web/mesh.ts')
   const {PerspectiveCamera}=await import('/tests/film-camera.ts')
   const schooling=ring[2]
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view,gl=r.getContext()
   const data=await (await fetch('/tests/traces/c.json')).json()
   data.c=schooling;data.version=15
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const run=new Run(wasm,schooling,0,data.help,0,0,data),s=run.s
   view.prepare(schooling,0,true)
   view.reset();view.land.clear();view.rotate(0,0)
   run.seek(2730);run.restoreFooting(view.land.footing.stepAt)
   let camera
   const original=r.render.bind(r)
   // Inspection lens looking across the fourth wing. Move 1.2 m along
   // the rail during the jump and keep the background, horse and plate
   // in the same exposure. Use the game's normal compact render pass.
   const point=V(-16.43,.9,-14.14)
   let calls,triangles
   r.render=(scene,lens)=>{
    if(scene===view.scene&&lens instanceof PerspectiveCamera){
     camera=lens
     original(scene,lens)
     calls=r.info.render.calls;triangles=r.info.render.triangles
     return
    }
    return original(scene,lens)
   }
   view.draw(s,1/120,s[0]/120,0)
   // Set the inspection lens before the software renderer culls turf.
   const refresh=camera.updateProjectionMatrix.bind(camera)
   camera.updateProjectionMatrix=()=>{
    camera.position.set(-19.5,1.52,-19.2+(s[0]-2834)*.01)
    camera.lookAt(-14.65,1.62,-14)
    camera.fov=28;refresh()
   }
   window.frame=tick=>{
    while(s[0]<tick)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    view.land.board(s[26].toFixed(2),'0','GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/120,tick/120,0,false,4.7,40,0,0,run.landingAt(),false,false,run.prepared,run.leanAt?.(s)??s[32])
    const a=view.actor,poses=a.feet
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements)])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    const p=point.clone().project(camera)
    const centre=[Math.round((p.x+1)*340),Math.round((1-p.y)*192)]
    const bit=V(1.377,1.507,.109).applyMatrix4(a.head.matrixWorld).project(camera)
    const mouth=[(bit.x+1)*340,(1-bit.y)*192]
    const error=Math.max(...a.limbs.map((l,j)=>a.reins[j][0].last.distanceTo(l.hand.position)))
    return {tick:s[0],centre,mouth,error,mask:s[15],hash:hash>>>0,calls,triangles,png:canvas.toDataURL().split(',')[1]}
   }
   return {backend:view.backend,gpu:view.gpu}
  })
  const report=still
  report.samples=[]
  for(let i=0;i<120;i++){
   const {png,...row}=await page.evaluate(tick=>window.frame(tick),2774+i)
   assert.equal(row.tick,2774+i)
   report.samples.push(row)
   writeFileSync(dir+'/'+String(i).padStart(3,'0')+'.png',Buffer.from(png,'base64'))
  }
  writeFileSync(dir+'/data.json',JSON.stringify(report,null,2))
  runs.push(report)
  await page.close()
 }
 const [prior,now]=runs
 for(const [i,row] of now.samples.entries()){
  assert.equal(prior.samples[i].hash,row.hash)
  assert.equal(row.error,0)
  assert.deepEqual(prior.samples[i].centre,row.centre)
  assert.deepEqual(prior.samples[i].mouth,row.mouth)
  assert.ok(row.calls<=prior.samples[i].calls+4)
  assert.ok(row.centre[0]<640&&row.centre[0]>40)
 }
 assert.deepEqual(errors,[])
 for(const [index,run] of runs.entries()){
  const q=run.samples
  const range=k=>[Math.min(...q.map(f=>f[k])),Math.max(...q.map(f=>f[k]))]
  console.log(index?'0.9.43':'0.9.42','draws',range('calls'),'triangles',range('triangles'))
 }
 console.log('120 paired shoe and simulation hashes matched. Same projection, gloves at rein endpoints.')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior/','now/'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'%03d.png']),'-filter_complex','hstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/lantern943.mp4'])
