// Render an identical schooling approach on two Vite builds.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const gpu=process.env.GL!=='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const out=process.env.OUT||'../crest'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:800,height:450}})
 p.setDefaultTimeout(180000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute'))errors.push(m.text().slice(0,200))})
 await p.route('**/crest.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'crest.html?graphics='+(gpu?'gpu':'gl'))
 const backend=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const view=await gameView(document.querySelector('canvas'))
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  trace.c=schooling
  const sim=new Run(wasm,schooling,0,trace.help,0,0,trace)
  view.prepare(schooling,0,true)
  view.resize(1)
  view.land.board('0:08.41','0','GRE   41   THALIA','NEXT   2')
  view.reset()
  window.draw=t=>{
   sim.seek(t)
   view.draw(sim.s,1/24,t/120,0,false,6.1,47,0,0,sim.landingAt())
   const uv=view.land.relay.display.geometry.attributes.uv
   if(uv.getY(0)!==Number(view.backend==='WebGL 2'))throw Error('Incorrect broadcast texture origin')
  }
  return view.backend
 })
 console.log(backend)
 assert.equal(backend,gpu?'WebGPU':'WebGL 2')
 for(let i=0;i<41;i++){
  await p.evaluate(t=>window.draw(t),510+i*5)
  await p.screenshot({path:out+'/'+String(i).padStart(2,'0')+'.png'})
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
