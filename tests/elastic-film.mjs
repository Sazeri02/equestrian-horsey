// Serve 0.9.34 and the current source with Vite. Use the same revision
// 15 recording on both pages, independently restoring the hoofprints.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root='../review/elastic935'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],runs=[]
try{
 for(const [name,url] of [['prior',process.env.BEFORE||'http://localhost:5354/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+name
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/elastic-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'elastic-film.html')
  const still=await page.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling}=await import('/content/courses.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view
   const data=await (await fetch('/tests/traces/school.json')).json()
   data.c=schooling;data.version=15
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const run=new Run(wasm,schooling,0,data.help,0,0,data),s=run.s
   view.prepare(schooling,0,true)
   view.reset();view.land.clear();view.rotate(-.095,0)
   run.seek(505);run.restoreFooting(view.land.footing.stepAt)
   window.frame=tick=>{
    while(s[0]<tick)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    view.land.board(s[26].toFixed(2),'0','GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/120,tick/120,3,false,6.1,47,0,0,run.landingAt())
    const a=view.actor,poses=[...a.bones,...a.feet,a.torso,a.face,...a.limbs.flatMap(l=>[l.thigh,l.shin,l.shoe])]
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements),...Object.values(view.listener())])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    const shade=[0,1,2,3].map(i=>view.scene.getObjectByName('Shoe shade '+i)?.material.opacity??null)
    const {arm,sleeve,hand}=a.limbs[0],e=sleeve.position
    const angle=e.clone().sub(arm.position).angleTo(e.clone().sub(hand.position))*180/Math.PI
    const head=a.face.position.toArray(),seat=a.torso.position.toArray(),grip=a.limbs[0].hand.position.toArray()
    const reinError=Math.max(...a.limbs.map((l,j)=>a.reins[j][0].last.distanceTo(l.hand.position)))
    return {angle,head,seat,grip,reinError,tick:s[0],mask:s[15],height:[49,53,57,61].map(i=>s[i]),shade,hash:hash>>>0,calls:r.info.render.calls,png:canvas.toDataURL().split(',')[1]}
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
 for(const run of runs){
  const rows=run.samples
  console.log('Near elbow angle at apex, first and second support, peak',...[19,60,67].map(i=>rows[i].angle),Math.max(...rows.map(r=>r.angle)))
  assert.ok(rows.every(r=>r.reinError<1e-5))
 }
 assert.ok(now.samples[19].angle<135&&now.samples[60].angle>140)
 assert.ok(now.samples[60].angle<150&&now.samples[67].angle<now.samples[60].angle)
 assert.ok(prior.samples[60].angle-now.samples[60].angle>14)
 for(const [i,row] of now.samples.entries()){
  assert.equal(prior.samples[i].hash,row.hash)
  row.shade.forEach((a,j)=>{
   assert.ok(Number.isFinite(a))
   if(row.mask&(1<<j))assert.ok(a>.89)
   if(row.height[j]>=.165)assert.equal(a,0)
  })
 }
 assert.equal(now.samples.find(r=>r.mask&2).tick,716)
 assert.equal(now.samples.find(r=>r.mask&8).tick,723)
 assert.deepEqual(errors,[])
 console.log('All 120 paired horse, rider trunk, legs and simulation hashes matched. Fore contacts at ticks 716 and 723. Reins, seat and contact shade passed.')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior','now'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'/%03d.png']),'-filter_complex','hstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/elastic935.mp4'])
