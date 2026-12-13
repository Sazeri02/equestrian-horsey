// Serve 0.9.36 and the current source with Vite. Use the same revision
// 15 recording on both pages, independently restoring the hoofprints.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const root='../review/light937'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const errors=[],runs=[]
try{
 for(const [name,url] of [['prior',process.env.BEFORE||'http://localhost:5356/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const dir=root+'/'+name
  mkdirSync(dir,{recursive:true})
  const page=await browser.newPage({viewport:{width:680,height:384}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/light-film.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'light-film.html')
  const still=await page.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling}=await import('/content/courses.ts')
   const {PerspectiveCamera}=await import('/tests/film-camera.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view,gl=r.getContext()
   const data=await (await fetch('/tests/traces/school.json')).json()
   data.c=schooling;data.version=15
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const run=new Run(wasm,schooling,0,data.help,0,0,data),s=run.s
   view.prepare(schooling,0,true)
   const light=view.scene.children.find(m=>m.isDirectionalLight&&m.castShadow)
   const filtered=!!light.shadow.map?.depthTexture?.compareFunction
   // Keep time, objects and lens fixed. Only the light follows the
   // approach. The horse is outside the crop and hidden for this pass.
   const cam=new PerspectiveCamera(29,680/384,.1,40)
   cam.position.set(-26,2.6,26.1);cam.lookAt(-30,.45,25)
   run.seek(525);view.land.update(s)
   view.actor.root.visible=false
   const read=new Uint8Array(680*384*4)
   const frames=[],jitter=[]
   let previous,clip
   const target=light.target.position
   const aim=target.clone(),sun=light.position.clone()
   for(let i=0;i<32;i++){
    const t=s.slice();t[2]+=i*.05
    view.land.update(t)
    aim.copy(target);sun.copy(light.position)
    view.land.update(s)
    target.copy(aim);light.position.copy(sun)
    r.render(view.scene,cam)
    gl.readPixels(0,0,680,384,gl.RGBA,gl.UNSIGNED_BYTE,read)
    const pos=target.clone().set(-30,.8,25).applyMatrix4(light.shadow.matrix).multiplyScalar(light.shadow.mapSize.x)
    if(clip){
     let pixels=0,total=0
     for(let j=0;j<read.length;j+=4){
      const d=Math.abs(read[j]-previous[j])+Math.abs(read[j+1]-previous[j+1])+Math.abs(read[j+2]-previous[j+2])
      if(d>=6)pixels++
      total+=d
     }
     const phase=a=>Math.abs(a-Math.round(a))
     jitter.push({pixels,total,phase:Math.max(phase(pos.x-clip.x),phase(pos.y-clip.y))})
    }
    clip=pos;previous=read.slice()
    if(i===0||i===31)frames.push(canvas.toDataURL().split(',')[1])
   }
   view.actor.root.visible=true;view.reset();view.land.clear();view.rotate(-.095,0)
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
    return {tick:s[0],mask:s[15],height:[49,53,57,61].map(i=>s[i]),shade,hash:hash>>>0,calls:r.info.render.calls,png:canvas.toDataURL().split(',')[1]}
   }
   return {frames,jitter,filtered,backend:view.backend,gpu:view.gpu}
  })
  const {frames,...report}=still
  frames.forEach((src,i)=>writeFileSync(dir+'/rail'+i+'.png',Buffer.from(src,'base64')))
  console.log(name,'Fixed view mean changed pixels',report.jitter.reduce((n,m)=>n+m.pixels,0)/31,'max grid error',Math.max(...report.jitter.map(m=>m.phase)))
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
 assert.equal(prior.filtered,false);assert.equal(now.filtered,true)
 assert.ok(now.jitter.every(m=>m.phase<1e-7),'Moving shadow grid')
 assert.ok(now.jitter.reduce((t,m)=>t+m.pixels,0)<prior.jitter.reduce((t,m)=>t+m.pixels,0)+310,'Static fence still shimmers')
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
 console.log('All 120 paired motion hashes matched. Fore contacts at ticks 716 and 723. Fixed camera and contact shade passed.')
}finally{await browser.close()}
execFileSync('ffmpeg',['-loglevel','error','-y',...['prior','now'].flatMap(k=>['-framerate','24','-i',root+'/'+k+'/%03d.png']),'-filter_complex','hstack','-frames:v','120','-c:v','libx264','-crf','13','-g','8','-pix_fmt','yuv420p','-movflags','+faststart',root+'/light937.mp4'])
