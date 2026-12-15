// Continuous canter in the actual Follow camera. Render each fifth simulation tick.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../steadiness'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:704,height:396}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/steady.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'steady.html?graphics=gl')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Sim,empty}=await import('/web/sim.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const run=new Sim(wasm,schooling),s=run.state
  view.prepare(schooling,0,false,true,true)
  view.reset()
  window.frame=tick=>{
   while(s[0]<tick){
    const input=empty(),t=s[0]+1
    input[5]=t<=3?1:t===305?16:0
    input[6]=0
    run.step(input,e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   }
   view.draw(s,1/24,tick/120,0,false,6.1,47)
   const h=view.actor.horse
   return {tick:s[0],lead:s[8],speed:s[4],bones:h.skeleton.bones.length,face:view.actor.face.position.toArray(),jpg:canvas.toDataURL('image/jpeg',.95).split(',')[1]}
  }
 })
 const report=[]
 for(let t=290;t<=525;t+=5){
  const {jpg,...s}=await p.evaluate(t=>window.frame(t),t)
  assert.deepEqual(errors,[])
  assert.equal(s.tick,t)
  assert.equal(s.lead,t>=320?-1:1)
  assert.equal(s.bones,205)
  writeFileSync(dir+'/'+String(report.length).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  report.push(s)
 }
 writeFileSync(dir+'/pose.json',JSON.stringify(report))
}finally{await b.close()}
