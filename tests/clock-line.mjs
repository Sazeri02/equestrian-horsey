// Follow the guided start, then inspect the front and back of both boards.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const riding=!!process.env.RIDING
const gpu=!!process.env.GPU
const out=process.env.OUT||'../release'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:406}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,330))})
 await p.route('**/grain.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'grain.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async(gpu)=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')

  const {intro}=await import('/content/courses.ts'),{empty}=await import('/web/sim.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(view.backend!==(gpu?'WebGPU':'WebGL 2'))throw Error('Backend mismatch')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/intro.json')).json()
  trace.c=intro
  const run=new Run(wasm,intro,0,trace.help,0,0,trace)
  view.prepare(intro,0,true,false,true)
  window.draw=(t,face)=>{
   const {land}=view
   while(run.s[0]<t&&!run.finished)run.step(empty(),e=>{
    if(e.type===1)land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)
   })
   if(!face)view.draw(run.s,1/24,t/120,0,false,6.1,47,0,0,run.landingAt(run.s))
   else{
    const gate=intro.g[face>0?0:2]
    const x=gate.p[0]+gate.w/2+.14,z=-gate.p[1]
    const lens=new PerspectiveCamera(44,720/406,.035,1600)
    lens.position.set(x-1.32,1.29,z+2.95*face)
    lens.lookAt(x,1.18,z)
    view.r.render(view.scene,lens)
   }
   return canvas.toDataURL('image/jpeg',.97).split(',')[1]
  }
  return ['Start board','Finish board'].map(name=>view.scene.getObjectsByProperty('name',name).length)
 },gpu).then(count=>assert.deepEqual(count,process.env.OLD?[0,0]:[4,4]))
 for(const [i,t] of [0,75,140,183,205,255,650,725,750,762,780,780,780].entries()){
  const frame=await p.evaluate(args=>window.draw(...args),[t,i===11?1:i===12?-1:0])
  assert.deepEqual(errors,[])
  assert.ok(frame.length>16000)
  writeFileSync(out+'/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(frame,'base64'))
 }
}finally{await b.close()}
