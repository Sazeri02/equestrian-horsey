import {chromium} from 'playwright'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder='../review/steps/'
mkdirSync(folder,{recursive:true})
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
  const angles=[[.01,1.46,6.44]]
  window.snap=(cam,tick)=>{
   if(tick<run.s[0]){run.seek(410);view.land.clear()}
   while(run.s[0]<tick&&!run.finished)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb)})
   const s=run.s
   const rider=view.actor
   rider.pose(s);view.land.update(s);rider.root.updateMatrixWorld(true)
   const point=(x,y,z)=>V(x,y+s[17]*.77,z).applyMatrix4(rider.root.matrixWorld)
   lens.position.copy(point(...angles[cam]))
   lens.lookAt(point(.0,1.36,0))
   view.r.render(view.scene,lens)
   const check=[...rider.feet,rider.face,rider.head].map(o=>o.getWorldPosition(V()).project(lens))
   const edge=Math.max(...check.map(v=>Math.max(Math.abs(v.x),Math.abs(v.y))))
   return {tick:s[0],mask:s[15],edge,t:s[26],angle:cam,score:run.score,air:s[17],hand:rider.limbs[1].hand.position.toArray(),image:canvas.toDataURL('image/jpeg',.89).split(',')[1]}
  }
  return {angles,backend:view.backend,gpu:view.gpu,horse:view.actor.horse.geometry.index.count/3}
 })
 assert.equal(spec.horse,80000)

 const {start,clip}=JSON.parse(readFileSync('../review/contact-timeline.json'))[0]
 const rows=[]
 for(let j=0;j<clip.length;j++){
  if(j%5!==0&&clip[j][0]===clip[j-1][0])continue
  const tick=start+j
  const {image,...frame}=await page.evaluate(t=>window.snap(0,t),tick)
  assert.equal(frame.tick,tick)
  assert.equal(frame.mask,clip[j][0])
  assert.ok(frame.edge<.96,'Foot or head close to view boundary at '+tick+' '+frame.edge)
  writeFileSync(folder+tick+'.jpg',Buffer.from(image,'base64'))
  rows.push(frame)
  if(rows.length%10===0)console.log(rows.length,tick,frame.edge)
 }
 assert.deepEqual(errors,[])
 console.log(rows.length,'poses, maximum absolute NDC among hoof and head anchors',Math.max(...rows.map(r=>r.edge)))
 writeFileSync('../review/contact-frames.json',JSON.stringify({spec,rows},null,2))
}finally{await b.close()}
