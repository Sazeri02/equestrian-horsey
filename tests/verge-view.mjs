// Check both routes and the water entries in the cross-country replay.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../verge'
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
  const data=await (await fetch('/tests/traces/xc.json')).json()
  data.c=xc
  const run=new Run(wasm,xc,0,data.help,0,0,data)
  view.prepare(xc,0,!rich,rich,false)
  window.frame=([t,camera])=>{
   view.reset()
   view.land.clear()
   run.seek(t-110)
   const s=run.s
   while(s[0]<t&&!run.finished){
    run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
   }
   if(s[0]!==t||s[29])throw Error('Replay ended early')
   view.draw(s,1/20,s[0]/120,camera,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt(),run.lookAt())
   return canvas.toDataURL('image/jpeg',.96).split(',')[1]
  }
  return view.backend
 },!!process.env.RICH)
 assert.equal(backend,gpu?'WebGPU':'WebGL 2')
 for(const [t,cam] of [[410,0],[21190,0],[21488,3],[28480,2],[49286,1],[52880,0],[53144,3],[60840,5],[436,3]]){
  const jpg=await p.evaluate(pair=>window.frame(pair),[t,cam])
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+t+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
