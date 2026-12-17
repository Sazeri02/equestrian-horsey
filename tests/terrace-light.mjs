// Check the Athens daylight shadow edge as a diagnostic lens scans the west stand.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../terrace-light'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:405}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics='+(process.env.GPU?'gpu':'gl'))
 await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(location.search.includes("gpu")!==(view.backend==="WebGPU"))throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rounds=await (await fetch('/rounds.json')).json()
  const T=await import('/node_modules/three/build/three.module.js')
  const c={...schooling,night:false},data=structuredClone(rounds[0])
  data.c=c;data.version=14
  const run=new Run(wasm,c,0,data.help,0,0,data)
  view.prepare(c,0,!rich,rich)
  const lens=new T.PerspectiveCamera(14,16/9,.05,1800)
  lens.position.set(-24,1.95,9)
  window.frame=tick=>{
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.draw(s,1/120,s[0]/120,2,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const state=run.s.slice()
   state[0]=tick
   view.land.update(state,2)
   lens.lookAt(-54,4.7,10-(tick-870)*.084)
   view.r.render(view.scene,lens)
   return {tri:view.r.info.render.triangles,jpeg:canvas.toDataURL('image/jpeg',.96)}
  }
 },rich)
 const frames=new Set()
 for(let tick=870;tick<=960;tick+=6){
  const {jpeg,tri}=await p.evaluate(t=>window.frame(t),tick)
  assert.ok(tri>0)
  frames.add(jpeg)
  writeFileSync(root+'/day'+tick+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'))
  console.log(tick,tri)
 }
 assert.equal(frames.size,16)
 assert.deepEqual(errors,[])
}finally{await b.close()}
