import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:680,height:384}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/ridge.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'ridge.html?graphics=gl')
 const result=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),r=view.r,gl=r.getContext()
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  trace.c=schooling
  const sim=new Run(wasm,schooling,0,trace.help,0,0,trace)
  const rows=[],pixel=new Uint8Array(4)
  view.prepare(schooling,0,true)
  const sky=view.scene.children.find(o=>o.userData.horizon)
  for(const [base,cam] of [[525,0],[1745,0],[678,3]]){
   for(let i=-2;i<10;i++){
    const tick=base+i*5
    sim.seek(tick)
    const s=sim.s
    function shot(cut){
     sky.userData.horizon=cut
     view.reset()
     const start=performance.now()
     view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,sim.landingAt())
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     return {ms:+(performance.now()-start).toFixed(2),tri:r.info.render.triangles,calls:r.info.render.calls}
    }
    const first=i%2===0
    const a=shot(first),b=shot(!first)
    const [cut,full]=first?[a,b]:[b,a]
    if(i>=0)rows.push({tick,cam,first,full,cut})
   }
  }
  return {gpu:view.gpu,width:canvas.width,height:canvas.height,rows}
 })
 assert.deepEqual(errors,[])
 assert.ok(result.rows.every(r=>r.cut.tri<r.full.tri&&r.cut.calls<=r.full.calls))
 if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(result,null,2))
 for(const key of ['full','cut']){
  const ms=result.rows.map(r=>r[key].ms).sort((a,b)=>a-b)
  console.log(key,ms.reduce((a,b)=>a+b)/ms.length,ms[14],ms[28])
 }
 console.log('cut faster',result.rows.filter(r=>r.cut.ms<r.full.ms).length)
}finally{await b.close()}
