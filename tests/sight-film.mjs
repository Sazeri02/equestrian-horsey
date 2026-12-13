// Serve 0.9.38 and the current source with Vite. Use the same revision
// 15 recording on both pages, independently restoring the hoofprints.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root='../review/sight939'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],runs=[]
try{
 for(const [name,url] of [['prior',process.env.BEFORE||'http://localhost:5358/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+name
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/sight-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'sight-film.html')
  const still=await page.evaluate(async name=>{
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
   run.seek(505);run.restoreFooting(view.land.footing.stepAt)
   const camera=new PerspectiveCamera()
   const original=r.render.bind(r)
   r.render=(scene,lens)=>{
    if(scene===view.scene&&lens.isPerspectiveCamera)camera.copy(lens)
    return original(scene,lens)
   }
   window.frame=tick=>{
    while(s[0]<tick)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    view.land.board(s[26].toFixed(2),'0','GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/120,tick/120,name==='now'?7:3,false,6.1,47,0,0,run.landingAt())
    const a=view.actor,poses=[...a.bones,a.torso,...a.limbs.map(l=>l.hand),...a.feet]
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements),...a.reins.flat().flatMap(l=>[...l.first.toArray(),...l.last.toArray()])])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    const shade=[0,1,2,3].map(i=>view.scene.getObjectByName('Shoe shade '+i)?.material.opacity??null)
    const feet=[48,52,56,60].map(i=>{
     const p=V(s[i],s[i+1],s[i+2]).applyMatrix4(a.root.matrixWorld).project(camera)
     return [(p.x+1)*340,(1-p.y)*192]
    })
    const gap=(i,j)=>Math.hypot(feet[i][0]-feet[j][0],feet[i][1]-feet[j][1])
    return {tick:s[0],feet,hind:gap(0,2),fore:gap(1,3),mask:s[15],hash:hash>>>0,calls:r.info.render.calls,png:canvas.toDataURL().split(',')[1]}
   }
   return {backend:view.backend,gpu:view.gpu}
  },name)
  const report=still
  report.samples=[]
  for(let i=0;i<120;i++){
   const {png,...row}=await page.evaluate(tick=>window.frame(tick),626+i)
   assert.equal(row.tick,626+i)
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
  assert.ok(row.feet.every(([x,y])=>x>0&&x<680&&y>0&&y<384))
 }
 assert.equal(now.samples.find(r=>r.tick>695&&r.mask&2).tick,716)
 assert.equal(now.samples.find(r=>r.tick>695&&r.mask&8).tick,723)
 assert.deepEqual(errors,[])
 const count=(r,key)=>r.samples.filter(m=>m.tick>=673&&m.tick<=722&&m[key]<13).length
 for(const key of ['hind','fore']){
  console.log(key,'centres closer than 13 pixels, ticks 673–722',count(prior,key),count(now,key))
  assert.ok(count(now,key)<count(prior,key))
 }
 console.log('All 120 paired motion hashes matched. Fore contacts at ticks 716 and 723.')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior/','now/'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'%03d.png']),'-filter_complex','hstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/sight939.mp4'])
