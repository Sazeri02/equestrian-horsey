import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const root=process.env.OUT||'../long-stands'
mkdirSync(root,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/stands.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5364/')+'stands.html?graphics=gl')
 await p.evaluate(async low=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const c=visit(coursesAt(0)[3],0,0,false,true),ride=new Run(wasm,c,0,0)
  view.prepare(c,0,low)
  view.land.update(ride.s);view.syncInstances()
  view.actor.root.visible=false
  if(!view.scene.getObjectByName('Tier front'))throw Error('Empty stands')
  window.take=side=>{
   const lens=new PerspectiveCamera(16,16/9,.04,1000)
   lens.position.set(side*22,1.85,6)
   lens.lookAt(side*54,4.94,1)
   view.r.render(view.scene,lens)
   return [canvas.toDataURL('image/jpeg',.97).split(',')[1],view.r.info.render.triangles]
  }
 },!!process.env.COMPACT)
 for(const side of [-1,1]){
  const [image,count]=await p.evaluate(side=>window.take(side),side)
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+(side<0?'west':'east')+'.jpg',Buffer.from(image,'base64'))
  console.log({side,count})
 }
}finally{await browser.close()}
