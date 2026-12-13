// Compare a saved ride without advancing by wall time. Use one browser at
// a time and inspect the image sequence as well as the submission counts.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const stadium=process.argv.includes('--stadium')
const folder='../review/'+(stadium?'stadium-':'pace-')+(process.env.VERSION||'current')
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const film=process.argv.includes('--film')
try{
 const page=await b.newPage({viewport:stadium?{width:960,height:540}:{width:680,height:384}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 if(process.argv.includes('--noaa'))await page.addInitScript(()=>{
  const get=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(id,opts){return get.call(this,id,id==='webgl2'?{...opts,antialias:false}:opts)}
 })
 const base=process.env.BASE||'http://localhost:5173/'
 if(film){
  await page.route('**/motion-check.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas id="arena"></canvas>'}))
  await page.goto(base+'motion-check.html')
  await page.evaluate(full=>window.full=full,stadium)
  await page.evaluate(async()=>{
   const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {gameView}=await import('/web/scene.ts'),{schooling}=await import('/content/courses.ts')
   const canvas=document.getElementById('arena'),view=await gameView(canvas)
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const data=await (await fetch('/tests/traces/school.json')).json()
   data.c=schooling
   const sim=new Run(wasm,schooling,0,data.help,0,0,data),s=sim.s
   view.prepare(schooling,0,!window.full)
   let last=-1
   window.frame=(_,tick,cam)=>{
    if(cam!==last){
     view.land.clear();view.reset()
     if(cam===3)view.rotate(-.095,0)
     sim.seek(tick-110)
     sim.restoreFooting(view.land.footing.stepAt)
     last=cam
    }
    while(s[0]<tick&&!sim.finished)sim.step(empty(),e=>{
     if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
    })
    view.land.board((s[26]).toFixed(2),'0','GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,sim.landingAt())
    const {actor,r}=view
    // Hash the entire state, all 21 joint matrices, hands, seat, feet,
    // rein centres and camera location after rendering.
    const poses=[...actor.bones,actor.torso,...actor.limbs.map(l=>l.hand),...actor.feet]
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements),...actor.reins.flat().flatMap(a=>[...a.first.toArray(),...a.last.toArray()]),...Object.values(view.listener())])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    return {tick:s[0],status:s[29],u:s[1],v:s[2],next:s[24],yaw:s[3],hash:hash>>>0,calls:r.info.render.calls,triangles:r.info.render.triangles,backend:view.backend,horseTriangles:actor.horse.geometry.index.count/3}
   }
  })
 }else{
  await page.goto(base+'tests/gallery.html')
  await page.waitForFunction(()=>!!window.frame)
 }
 const report=[]
 // Stadium uses 4 s in Follow, 2 s in Trackside. Compact uses 2.5 s each.
 const samples=stadium?
  film?Array.from({length:144},(_,i)=>['school',i<96?1660+i*5:514+(i-96)*5,i<96?0:3,String(i).padStart(4,'0')]):
  [['school',550,0,'first'],['school',680,3,'profile'],['school',1650,0,'board'],['school',2020,0,'corner'],['school',2245,0,'east'],['school',4650,3,'flags'],['school',4730,0,'rail'],['school',3880,0,'south'],['school',4150,4,'plan'],['c',2750,0,'night']]:
  film?Array.from({length:120},(_,i)=>['school',(i<60?1660:466)+(i%60)*5,i<60?0:3,String(i).padStart(4,'0')]):
 [['school',525,0,'run'],['school',665,0,'flight'],['school',713,3,'side'],['school',1825,0,'turn'],['school',722,5,'bridle'],['test',4150,0,'test'],['c',2732,0,'night'],['xc',18970,0,'bank'],['xc',21388,0,'water']]
 for(const [id,tick,cam,name] of samples){
  const {png,...state}=await page.evaluate(async([id,tick,cam,low])=>{
   const stats=await window.frame(id,tick,cam,low)
   return {png:document.getElementById('arena').toDataURL().split(',')[1],...stats}
  },[id,tick,cam,!stadium])
  assert.equal(tick,state.tick)
  assert.equal(state.status,0)
  writeFileSync(folder+'/'+name+'.png',Buffer.from(png,'base64'))
  const row={id,cam,name,...state}
  report.push(row)
  if(!film||report.length%12===0)console.log(name,tick,state.triangles)
  if(process.argv.includes('--first')&&report.length>=3)break
 }
 assert.deepEqual(errors,[])
 writeFileSync(folder+(film?'/movie.json':'/photos.json'),JSON.stringify(report,null,2))
}finally{await b.close()}
if(film)execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','24','-i',folder+'/%04d.png','-frames:v',stadium?'144':'120','-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',folder+'/pace.mp4'])
