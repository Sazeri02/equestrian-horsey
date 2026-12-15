// Compare daylight bounce beside the track and in the sand court.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../skylight'
mkdirSync(dir,{recursive:true})
const gpu=!!process.env.GPU
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:405}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'||/Failed to compile|device lost|Vertex attribute|validation error/i.test(m.text())){console.error(m.text());errors.push(m.text())}})
 await p.route('**/cover.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'cover.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {xc,dressage}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.setup=async id=>{
   const c=id==='xc'?xc:dressage('test','Schooling test')
   const data=await (await fetch('/tests/traces/'+id+'.json')).json()
   data.c=c
   run=new Run(wasm,c,0,data.help,0,0,data)
   view.prepare(c,0,false,true,true)
   const env=view.scene.environment
   return {map:env?.name,backend:view.backend}
  }
  window.shoot=([tick,cam])=>{
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear()
   if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
   view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   return {tick:s[0],jpg:canvas.toDataURL('image/jpeg',.98).split(',')[1]}
  }
 })
 for(const id of (process.env.XC_ONLY?['xc']:['xc','test'])){
  const scene=await p.evaluate(id=>window.setup(id),id)
  console.log(id,scene)
  assert.equal(scene.backend,gpu?'WebGPU':'WebGL 2')
  if(!process.env.OLD)assert.equal(scene.map,id==='xc'?'Attica sky':'Dressage sky')
  for(const [offset,cam] of [[0,0],[37,3],[83,7],[112,0]]){
   const tick=(id==='xc'?20500:780)+offset
   const row=await p.evaluate(pair=>window.shoot(pair),[tick,cam])
   assert.equal(row.tick,tick)
   assert.deepEqual(errors,[])
   writeFileSync(dir+'/'+id+'-'+offset+'.jpg',Buffer.from(row.jpg,'base64'))
  }
 }
}finally{await b.close()}
