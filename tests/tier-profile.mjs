import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out=process.env.OUT||'../tiers'
mkdirSync(out,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:518,height:292}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/stands.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'stands.html?graphics=gl')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),r=view.r,gl=r.getContext()
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  trace.c=schooling
  const sim=new Run(wasm,schooling,0,trace.help,0,0,trace)
  view.prepare(schooling,0,true)
  view.land.board('0:08.41','0','GRE   41   THALIA','NEXT   2')
  let enabled=true
  for(const o of view.scene.children)if(o.name.startsWith('Tier ')){
   const choose=o.onBeforeRender
   o.onBeforeRender=(...args)=>{
    choose(...args)
    const g=o.geometry,d=g.userData
    if(!enabled&&g.drawRange.start===d.near+d.far+d.tiny)g.setDrawRange(0,d.near)
   }
  }
  const pixel=new Uint8Array(4)
  window.shot=(tick,cam)=>{
   sim.seek(tick)
   const s=sim.s
   function render(tiny){
    enabled=tiny
    view.reset()
    const start=performance.now()
    view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,sim.landingAt())
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    const ms=+(performance.now()-start).toFixed(2)
    return {ms,calls:r.info.render.calls,tri:r.info.render.triangles,png:canvas.toDataURL().split(',')[1]}
   }
   const first=tick%2===0
   const a=render(first),b=render(!first)
   return first?[b,a]:[a,b]
  }
 })
 const rows=[]
 const solo=process.env.SOLO==='1'
 for(const [base,cam] of solo?[[25,0],[525,0],[130,0],[330,0],[425,0],[580,0]]:[[25,0],[525,0],[1745,0],[1870,0],[1970,0],[678,3]]){
  await p.evaluate(a=>window.shot(...a),[base-5,cam])
  for(let i=0;i<8;i++){
   const tick=base+i*5
   const [old,now]=await p.evaluate(a=>window.shot(...a),[tick,cam])
   assert.equal(old.calls,now.calls)
   assert.ok(old.tri>=now.tri)
   for(const [key,data] of [['old',old],['new',now]]){
    if(!solo)writeFileSync(out+'/'+key+tick+'.png',Buffer.from(data.png,'base64'))
    delete data.png
   }
   rows.push({tick,cam,old,now})
   console.log(tick,old.tri,now.tri,old.ms,now.ms)
  }
 }
 assert.deepEqual(errors,[])
 assert(rows.some(r=>r.old.tri>r.now.tri))
 writeFileSync(out+'/cost.json',JSON.stringify(rows,null,2))
}finally{await b.close()}
