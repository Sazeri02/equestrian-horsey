import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out=process.env.OUT||'../mown'
mkdirSync(out,{recursive:true})
try{
 for(const mode of ['day','night','sand']){
 const p=await b.newPage({viewport:{width:800,height:450}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/stands.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'stands.html?graphics=gl')
 await p.evaluate(async mode=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),r=view.r,gl=r.getContext()
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  const {visit}=await import('/content/circuit.ts')
  const course=visit(schooling,0,0,mode==='sand',mode==='night')
  trace.c=course
  const sim=new Run(wasm,course,0,trace.help,0,0,trace)
  view.prepare(course,0,true)
  window.shot=(tick,cam)=>{
   sim.seek(tick)
   const s=sim.s
   view.reset()
   view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,sim.landingAt())
   assertTick()
   function assertTick(){if(tick!==s[0])throw Error('Replay tick '+s[0])}
   return {tri:r.info.render.triangles,png:canvas.toDataURL().split(',')[1]}
  }
 },mode)
 const sequence=mode==='day'?[[0,0,1],[498,0,18],[1820,0,18],[677,3,3]]:[[0,0,1],[536,0,1],[1830,0,1]]
 for(const [start,cam,count] of sequence){
  for(let j=0;j<count;j++){
   const tick=start+6*j
   const shot=await p.evaluate(a=>window.shot(...a),[tick,cam])
   writeFileSync(out+'/'+mode+tick+'.png',Buffer.from(shot.png,'base64'))
   console.log(mode,tick,shot.tri)
  }
 }
 assert.deepEqual(errors,[])
 await p.close()
 }
}finally{await b.close()}
