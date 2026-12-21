// The same water pass with the reflected feed enabled and disabled.
// Seek to the second crossing and back before comparing the first.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../ford-image',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:864,height:486}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/pond.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'pond.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async gpu=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {xc,terrain}=await import('/content/courses.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if((view.backend==='WebGPU')!==gpu)throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rec=await (await fetch('/tests/traces/xc.json')).json()
  rec.c=xc
  const run=new Run(wasm,xc,0,rec.help,0,0,rec)
  view.prepare(xc,0,false,true,true)
  const lens=new PerspectiveCamera(51,16/9,.04,1800)
  window.frame=(num,delay,side,enable)=>{
   const water=view.scene.getObjectByName('Crossing '+num)
   const image=water.getObjectByName('Water reflection')
   const index=xc.g.findIndex(g=>g.num===num)
   const tick=rec.events.find(e=>e.type===4&&e.index===index).tick+delay
   const point=(x,y,z)=>{
    const v=water.localToWorld(water.position.clone().set(x,0,z))
    v.y=y+terrain(v.x,-v.z)
    return v
   }
   run.seek(tick)
   const s=run.s
   view.land.clear()
   view.actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   view.land.update(s,0)
   view.syncInstances(tick)
   lens.position.copy(point(side*5.13,2.04,-3.48))
   lens.lookAt(point(0,.31,.18))
   view.reflection.update(view.r,lens)
   if(!image.visible||view.actor.root.parent!==view.scene||view.r.getRenderTarget())throw Error('Reflection state')
   image.visible=enable
   view.r.render(view.scene,lens)
   return canvas.toDataURL().split(',')[1]
  }
 },gpu)
 let first
 const shots=[['near',11,94,1,true],['base',11,94,1,false],['far',26,77,-1,true],
  ['far-base',26,77,-1,false],['again',11,94,1,true]]
 let far
 for(const [name,num,delay,side,enable] of shots){
  const img=await p.evaluate(args=>window.frame(...args),[num,delay,side,enable])
  assert.deepEqual(errors,[])
  console.log({name,gpu,num})
  if(name==='far')far=img
  if(name==='far-base')assert(img!==far,'No second reflection')
  if(name==='near')first=img
  if(name==='base')assert(img!==first,'No visible reflection')
  if(name==='again')assert(img===first,'Water changed after the cut')
  writeFileSync(out+'/'+name+'.png',Buffer.from(img,'base64'))
 }
}finally{await b.close()}
