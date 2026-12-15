// Compare the first draw of the guided start with a repeat at the same tick.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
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

  const {intro}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(view.backend!==(gpu?'WebGPU':'WebGL 2'))throw Error('Backend mismatch')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/intro.json')).json()
  trace.c=intro
  const run=new Run(wasm,intro,0,trace.help,0,0,trace)
  view.prepare(intro,0,true,false,true)
  window.frame=()=>{
   view.draw(run.s,1/24,0,0,false,6.1,47,0,0,run.landingAt(run.s))
   const copy=document.createElement('canvas')
   copy.width=720;copy.height=406
   const c=copy.getContext('2d')
   c.drawImage(canvas,0,0,720,406)
   // Turf under the horse's shadow, clear of the animated board and rider.
   const bytes=c.getImageData(204,283,132,94).data
   let dark=0
   for(let i=0;i<bytes.length;i+=4)if(bytes[i]+bytes[i+1]+bytes[i+2]<180)dark++
   return [dark,copy.toDataURL('image/png').split(',')[1]]
  }
 },gpu)
 const values=[]
 for(let i=0;i<2;i++){
  const [dark,frame]=await p.evaluate(()=>window.frame())
  assert.deepEqual(errors,[])
  values.push(dark)
  writeFileSync(out+'/'+i+'.png',Buffer.from(frame,'base64'))
 }
 console.log(gpu?'WebGPU':'WebGL 2',values)
 assert.ok(Math.min(...values)>1200,'Missing cast shadow')
 assert.ok(Math.abs(values[0]-values[1])<250,'Shadow appeared late')
}finally{await b.close()}
