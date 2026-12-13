// Serve 0.9.40 and the current source with Vite. Use the same revision
// 15 recording on both pages, independently restoring the hoofprints.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root='../review/leather941'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],runs=[]
try{
 for(const [name,url] of [['prior',process.env.BEFORE||'http://localhost:5360/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+name
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/leather-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'leather-film.html')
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
    view.draw(s,1/120,tick/120,7,false,6.1,47,0,0,run.landingAt())
    const a=view.actor,poses=[...a.bones,a.torso,a.face,...a.limbs.flatMap(l=>[l.shoe,l.hand,l.arm,l.sleeve]),...a.feet]
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements),...a.reins.flat().flatMap(l=>[...l.first.toArray()])])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    const line=a.reins[0][0],attr=line.leather.geometry.attributes.position
    const mid=V().lerpVectors(line.first,line.last,.5)
    const p=mid.clone().applyMatrix4(a.root.matrixWorld).project(camera)
    const centre=[(p.x+1)*340,(1-p.y)*192]
    const point=i=>V().fromBufferAttribute(attr,i*6).lerp(V().fromBufferAttribute(attr,i*6+3),.5)
    const sag=(mid.y-point(10).y)*1000
    let length=0
    for(let j=0;j<20;j++)length+=point(j).distanceTo(point(j+1))*1000
    const error=Math.max(...a.limbs.map((l,j)=>a.reins[j][0].last.distanceTo(l.hand.position)))
    return {tick:s[0],centre,sag,length,error,mask:s[15],hash:hash>>>0,calls:r.info.render.calls,png:canvas.toDataURL().split(',')[1]}
   }
   return {backend:view.backend,gpu:view.gpu}
  })
  const report=still
  report.samples=[]
  for(let i=0;i<120;i++){
   const {png,...row}=await page.evaluate(tick=>window.frame(tick),656+i)
   assert.equal(row.tick,656+i)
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
  assert.ok(Number.isFinite(row.sag))
 }
 assert.equal(now.samples.find(r=>r.tick>695&&r.mask&2).tick,716)
 assert.equal(now.samples.find(r=>r.tick>695&&r.mask&8).tick,723)
 assert.deepEqual(errors,[])
 for(const i of [0,19,45,60,67,78,79,81,96]){
  const p=prior.samples[i],q=now.samples[i]
  console.log(q.tick,'midpoint drop mm',p.sag.toFixed(1),'to',q.sag.toFixed(1),'length mm',p.length.toFixed(1),'to',q.length.toFixed(1))
 }
 console.log('120 paired horse, rider, boot, bit and simulation hashes matched. Fore contacts 716 and 723. Same draw counts. Both rein endpoints at the gloves.')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior/','now/'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'%03d.png']),'-filter_complex','hstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/leather941.mp4'])
