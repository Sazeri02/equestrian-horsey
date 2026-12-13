// Two independent Vite pages. Replay revision 15 at 120 Hz, sample at
// 24 fps. Compare the actual browser PNGs before encoding the movie.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const root='../review/draw936',errors=[],runs=[]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 for(const [key,url] of [['prior',process.env.BEFORE||'http://localhost:5355/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+key
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/draw-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'draw-film.html')
  const report=await page.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling,xc,dressage}=await import('/content/courses.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   let run,id,cam
   window.start=async([name,tick,camera])=>{
    const data=await (await fetch('/tests/traces/'+name+'.json')).json()
    id=name;cam=camera
    const course=id==='school'?schooling:id==='test'?dressage('test','Schooling test'):xc
    data.c=course;data.version=15
    run=new Run(wasm,course,0,data.help,0,0,data)
    view.prepare(course,0,true);view.reset();view.land.clear()
    if(cam===3)view.rotate(-.095,0)
    run.seek(tick-100);if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
   }
   window.frame=tick=>{
    const s=run.s
    while(s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    view.land.board(s[26].toFixed(2),'0','GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,run.landingAt())
    const a=view.actor,poses=[...a.bones,...a.feet,a.torso,a.face,...a.limbs.flatMap(l=>[l.thigh,l.shin,l.shoe,l.arm,l.sleeve,l.hand])]
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements),...a.reins.flat().flatMap(m=>[...m.first.toArray(),...m.last.toArray()]),...Object.values(view.listener())])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    return {id,cam,tick:s[0],mask:s[15],hash:hash>>>0,calls:r.info.render.calls,triangles:r.info.render.triangles,programs:r.info.programs.length,marks:view.land.court?.active??0,png:canvas.toDataURL().split(',')[1]}
   }
   return {backend:view.backend,gpu:view.gpu,samples:[]}
  })
  for(const scene of [['school',605,3],['test',4030,0],['xc',21255,0]]){
   await page.evaluate(s=>window.start(s),scene)
   for(let i=0;i<40;i++){
    const tick=scene[1]+i*5
    const {png,...row}=await page.evaluate(t=>window.frame(t),tick)
    assert.equal(row.tick,tick)
    const frame=Buffer.from(png,'base64')
    row.sha256=createHash('sha256').update(frame).digest('hex')
    writeFileSync(dir+'/'+String(report.samples.length).padStart(3,'0')+'.png',frame)
    report.samples.push(row)
   }
   console.log(key,scene[0],report.samples.length)
  }
  writeFileSync(dir+'/data.json',JSON.stringify(report,null,2))
  runs.push(report)
  await page.close()
 }
 assert.deepEqual(errors,[])
 const [prior,now]=runs,groups={}
 for(const [i,r] of now.samples.entries()){
  const p=prior.samples[i],key=r.id
  for(const name of ['tick','id','hash','mask','marks'])assert.equal(r[name],p[name],key+' '+r.tick+' '+name)
  const g=groups[key]??={prior:0,now:0,identical:0,marks:0}
  g.prior+=p.triangles;g.now+=r.triangles
  g.marks=Math.max(g.marks,r.marks)
  if(p.sha256===r.sha256)g.identical++
  else console.log('Different pixels',i,r.tick)
  assert.ok(r.triangles<=p.triangles&&r.calls<=p.calls)
 }
 console.log(groups)
 assert.ok(groups.test.marks>0)
 for(const g of Object.values(groups))assert.ok(g.identical===40&&g.now<g.prior)
 console.log('All 120 paired frames matched on pixels, simulation and pose')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior','now'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'/%03d.png']),'-filter_complex','hstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/draw936.mp4'])
