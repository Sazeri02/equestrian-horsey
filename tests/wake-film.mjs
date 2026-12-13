// Serve 0.9.37 and the current source with Vite. Use the same revision
// 15 recording on both pages, independently restoring the hoofprints.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root='../review/wake938'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],runs=[]
try{
 for(const [name,url] of [['prior',process.env.BEFORE||'http://localhost:5357/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+name
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/wake-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'wake-film.html')
  const still=await page.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling}=await import('/content/courses.ts')
   const {V}=await import('/web/mesh.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view,gl=r.getContext()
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
    const a=view.actor,poses=[...a.bones,a.torso,...a.limbs.map(l=>l.hand),...a.feet]
    const values=new Float64Array([...s,...poses.flatMap(m=>m.matrixWorld.elements),...a.reins.flat().flatMap(l=>[...l.first.toArray(),...l.last.toArray()]),...Object.values(view.listener())])
    let hash=2166136261
    for(const n of new Uint8Array(values.buffer))hash=Math.imul(hash^n,16777619)
    const shade=[0,1,2,3].map(i=>view.scene.getObjectByName('Shoe shade '+i)?.material.opacity??null)
    // Measure direction spread over the final fifth of every lock.
    const {mesh,ends}=a.tail,pos=mesh.geometry.getAttribute('position'),stride=pos.count/ends.length/3
    const vectors=ends.map((end,i)=>{
     const j=3*(stride*i+Math.round(.80*(stride-1)))
     const start=V().fromBufferAttribute(pos,j).add(V().fromBufferAttribute(pos,j+1)).add(V().fromBufferAttribute(pos,j+2)).multiplyScalar(1/3)
     return V().subVectors(end,start).normalize()
    })
    const axis=vectors.reduce((s,v)=>s.add(v),V()).normalize()
    const degrees=Math.sqrt(vectors.reduce((s,v)=>s+v.angleTo(axis)**2,0)/vectors.length)*180/Math.PI
    const tip=ends[0].clone().applyMatrix4(a.bones[0].matrix)
    const root=V(-.917,1.506,0).applyMatrix4(a.bones[0].matrix)
    const calls=r.info.render.calls,png=canvas.toDataURL().split(',')[1]
    view.draw(s,1/120,tick/120,0,false,5.1,39,0,0,run.landingAt())
    const rear=canvas.toDataURL().split(',')[1]
    return {tick:s[0],degrees,tip:tip.sub(root).toArray(),rear,mask:s[15],height:[49,53,57,61].map(i=>s[i]),shade,hash:hash>>>0,calls,png}
   }
   return {backend:view.backend,gpu:view.gpu}
  })
  const report=still
  report.samples=[]
  for(let i=0;i<120;i++){
   const {png,rear,...row}=await page.evaluate(tick=>window.frame(tick),656+i)
   assert.equal(row.tick,656+i)
   report.samples.push(row)
   writeFileSync(dir+'/rear'+String(i).padStart(3,'0')+'.png',Buffer.from(rear,'base64'))
   writeFileSync(dir+'/'+String(i).padStart(3,'0')+'.png',Buffer.from(png,'base64'))
  }
  writeFileSync(dir+'/data.json',JSON.stringify(report,null,2))
  runs.push(report)
  await page.close()
 }
 const [prior,now]=runs
 const spread=run=>run.samples.slice(55,94).reduce((n,r)=>n+r.degrees,0)/39
 console.log('RMS terminal angle in degrees, averaged across ticks 711–749',spread(prior),spread(now))
 assert.ok(spread(now)>spread(prior)*1.25 && spread(now)<28)
 for(const [i,row] of now.samples.entries()){
  assert.equal(prior.samples[i].hash,row.hash)
  assert.deepEqual(prior.samples[i].shade,row.shade)
  assert.equal(prior.samples[i].calls,row.calls)
  row.shade.forEach((a,j)=>{
   assert.ok(Number.isFinite(a))
   if(row.mask&(1<<j))assert.ok(a>.89)
   if(row.height[j]>=.165)assert.equal(a,0)
  })
 }
 assert.equal(now.samples.find(r=>r.mask&2).tick,716)
 assert.equal(now.samples.find(r=>r.mask&8).tick,723)
 assert.deepEqual(errors,[])
 console.log('All 120 paired motion hashes matched. Fore contacts at ticks 716 and 723. Camera and contact shade passed.')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior/','now/','prior/rear','now/rear'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'%03d.png']),'-filter_complex','[0][1]hstack[top];[2][3]hstack[base];[top][base]vstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/wake938.mp4'])
