// Cut from the bank to the brush and back. Check moving shade on
// the trail from the side when the chase camera hides it ahead.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../brush-image',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:864,height:486}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/cuttings.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'cuttings.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async gpu=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {xc}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if((view.backend==='WebGPU')!==gpu)throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rec=await (await fetch('/tests/traces/xc.json')).json()
  rec.c=xc
  const run=new Run(wasm,xc,0,rec.help,0,0,rec)
  view.prepare(xc,0,false,true,true)
  const sprays=view.scene.getObjectsByProperty('name','Cut brush')
  if(sprays.length!==8||sprays.some(m=>m.material!==sprays[0].material||m.material.map.image.width!==1024))throw Error('Shared brush atlas')
  const casters=[]
  view.actor.root.traverse(o=>{if(o.castShadow)casters.push(o)})
  if(!casters.length)throw Error('No horse casters')
  window.frame=([num,delay,cam,shadow=true])=>{
   const index=xc.g.findIndex(g=>g.num===num)
   const tick=rec.events.find(e=>e.type===12&&e.index===index).tick+delay
   run.seek(tick)
   const s=run.s
   view.land.clear()
   view.reset()
   for(const m of casters)m.castShadow=shadow
   view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,run.landingAt())
   return canvas.toDataURL().split(',')[1]
  }
 },gpu)
 const approach=[10,-92,3]
 let first
 for(const [name,...args] of [['side',...approach],['unlit',...approach,false],['brush',1,-84,0],['again',...approach]]){
  const img=await p.evaluate(a=>window.frame(a),args)
  assert.deepEqual(errors,[])
  writeFileSync(out+'/'+name+'.png',Buffer.from(img,'base64'))
  if(name==='side')first=img
  if(name==='unlit')assert(img!==first,'Missing moving shadow')
  if(name==='again')assert(img===first,'Shadow changed on return')
  console.log({name,gpu})
 }
}finally{await b.close()}
