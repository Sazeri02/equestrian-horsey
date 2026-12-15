// Follow an actual recorded schooling round through a curve and a jump.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../turn'
mkdirSync(root,{recursive:true})
const gpu=!!process.env.GPU
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:768,height:432}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text())})
 await p.route('**/turn.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'turn.html?graphics='+(gpu?'gpu':'gl'))
 const backend=await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json()
  data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  view.prepare(schooling,0,!rich,rich,true)
  window.frame=t=>{
   const s=run.s
   while(s[0]<t)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   view.draw(s,1/24,s[0]/120,0,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt(),run.lookAt())
   return canvas.toDataURL('image/jpeg',.96).split(',')[1]
  }
  return view.backend
 },!!process.env.RICH)
 assert.equal(backend,gpu?'WebGPU':'WebGL 2')
 const ticks=process.env.TICKS?.split(',').map(Number)||[0,545,610,640,675,701,723,780,1815,1850,1890,1930,1960,2000,2030,3830,3870]
 for(const t of ticks){
  const jpg=await p.evaluate(t=>window.frame(t),t)
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+t+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
