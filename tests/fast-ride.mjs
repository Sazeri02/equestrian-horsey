// Ride the transition from canter to gallop in Trackside.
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
  const {xc}=await import('/content/courses.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const straight={...xc,g:xc.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]}))}
  // Keep the actual xc ring while riding a straight past the camera.
  const run=new Run(wasm,straight,0,0)
  view.prepare(xc,0,!rich,rich,true)
  window.frame=t=>{
   const s=run.s
   while(s[0]<t){
    const cmd=empty()
    if(s[0]<3||s[0]===301)cmd[5]=1
    run.step(cmd,e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   }
   view.draw(s,1/20,s[0]/120,3,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt(),run.lookAt())
   return canvas.toDataURL('image/jpeg',.96).split(',')[1]
  }
  return view.backend
 },!!process.env.RICH)
 assert.equal(backend,gpu?'WebGPU':'WebGL 2')
 const ticks=process.env.TICKS?.split(',').map(Number)||Array.from({length:42},(_,i)=>294+6*i)
 for(const t of ticks){
  const jpg=await p.evaluate(t=>window.frame(t),t)
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+t+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
