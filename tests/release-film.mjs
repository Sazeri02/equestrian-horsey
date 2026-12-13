// Serve 0.9.43 and the current source with Vite. Use the same revision
// 15 recording on both pages, independently restoring the hoofprints.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root='../review/release944'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],runs=[]
try{
 for(const [name,url] of [['prior',process.env.BEFORE||'http://localhost:5363/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+name
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/release-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'release-film.html')
  const still=await page.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling}=await import('/content/courses.ts')
   const {V}=await import('/web/mesh.ts')
   const {PerspectiveCamera}=await import('/tests/film-camera.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view,gl=r.getContext()
   const data=await (await fetch('/tests/traces/school.json')).json()
   data.c=schooling;data.version=15
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const run=new Run(wasm,schooling,0,data.help,0,0,data),s=run.s
   view.prepare(schooling,0,true)
   view.reset();view.land.clear();view.rotate(0,0)
   run.seek(502);run.restoreFooting(view.land.footing.stepAt)
   const camera=new PerspectiveCamera()
   const original=r.render.bind(r)
   r.render=(scene,lens)=>{
    if(scene===view.scene&&lens.isPerspectiveCamera)camera.copy(lens)
    return original(scene,lens)
   }
   window.frame=tick=>{
    while(s[0]<tick)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    view.land.board(s[26].toFixed(2),'0','GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/120,tick/120,5,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt?.(s)??s[32])
    const a=view.actor,poses=a.feet
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements)])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    const {arm,sleeve,hand}=a.limbs[1]
    const angle=sleeve.position.clone().sub(arm.position).angleTo(sleeve.position.clone().sub(hand.position))*180/Math.PI
    const forward=arm.position.clone().sub(a.torso.position).applyQuaternion(a.torso.quaternion.clone().invert()).applyMatrix4(a.back.thoracic.clone().invert()).x*1000
    const p=V().lerpVectors(arm.position,hand.position,.46).applyMatrix4(a.root.matrixWorld).project(camera)
    const centre=[(p.x+1)*340,(1-p.y)*192]
    const error=Math.max(...a.limbs.map((l,j)=>a.reins[j][0].last.distanceTo(l.hand.position)))
    return {tick:s[0],centre,angle,forward,error,mask:s[15],hash:hash>>>0,calls:r.info.render.calls,png:canvas.toDataURL().split(',')[1]}
   }
   return {backend:view.backend,gpu:view.gpu}
  })
  const report=still
  report.samples=[]
  for(let i=0;i<120;i++){
   const {png,...row}=await page.evaluate(tick=>window.frame(tick),628+i)
   assert.equal(row.tick,628+i)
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
  assert.equal(prior.samples[i].calls,row.calls)
  assert.ok(Number.isFinite(row.angle)&&row.angle<151)
 }
 assert.deepEqual(errors,[])
 for(const i of [0,11,28,56,77,94,95,96,119]){
  const a=prior.samples[i],b=now.samples[i]
  console.log(b.tick,'shoulder travel along chest (mm)',a.forward.toFixed(2),'to',b.forward.toFixed(2),'elbow angle',a.angle.toFixed(1),'to',b.angle.toFixed(1),'mask',b.mask)
 }
 console.log('120 paired shoe and simulation hashes matched. Same draw counts, gloves at rein endpoints.')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior/','now/'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'%03d.png']),'-filter_complex','hstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/release944.mp4'])
