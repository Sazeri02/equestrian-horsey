// Observe the reflection of the actual Challenge mount and tack over
// the Athens water from each side. Compare with the same pass disabled.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../water-image',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:864,height:486}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/pond.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'pond.html?graphics='+(gpu?'gpu':'gl'))
 const take=await p.evaluate(async gpu=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if((view.backend==='WebGPU')!==gpu)throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,0,false)
  const ride=new Run(wasm,c,0,0),zones=paceSections(c)
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0
   cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish(),index=c.g.findIndex(g=>g.k===2)
  const run=new Run(wasm,c,0,0,0,0,rec)
  view.prepare(c,0,false,true,true)
  const water=view.scene.getObjectByName('Open water')
  const image=water.getObjectByName('Water reflection')
  const point=(x,y,z)=>water.localToWorld(water.position.clone().set(x,y,z))
  const lens=new PerspectiveCamera(56,16/9,.04,1800)
  window.frame=(tick,side,enable)=>{
   run.seek(tick)
   const s=run.s
   view.land.clear()
   view.actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   view.land.update(s,0)
   view.syncInstances(tick)
   lens.position.copy(point(side*3.41,4.27,side*1.37))
   lens.lookAt(point(0,.76,0))
   view.reflection.update(view.r,lens)
   if(!image.visible||view.actor.root.parent!==view.scene||view.r.getRenderTarget())throw Error('Reflection state')
   image.visible=enable
   view.r.render(view.scene,lens)
   return canvas.toDataURL().split(',')[1]
  }
  return rec.events.find(e=>e.type===3&&e.index===index).tick
 },gpu)
 console.log({take,gpu})
 let first
 for(const [name,tick,side,enable] of [['near',58,1,true],['base',58,1,false],['far',49,-1,true],['again',58,1,true]]){
  const img=await p.evaluate(args=>window.frame(...args),[take+tick,side,enable])
  assert.deepEqual(errors,[])
  if(name==='near')first=img
  if(name==='base')assert(img!==first,'No visible reflection')
  if(name==='again')assert(img===first,'Water changed after the cut')
  writeFileSync(out+'/'+name+'.png',Buffer.from(img,'base64'))
 }
}finally{await b.close()}
