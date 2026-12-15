// Compare forefoot landing or hind-foot breakover in a matched schooling run.
// GRASS=1 switches to the hind hoof on grass. GL=1 uses WebGL 2.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const riding=!!process.env.RIDING
const grass=!!process.env.GRASS,gpu=!process.env.GL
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
 await p.evaluate(async({grass,gpu})=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {schooling}=await import('/content/courses.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(view.backend!==(gpu?'WebGPU':'WebGL 2'))throw Error('Backend mismatch')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  window.course=(sand,night,site,low)=>{
   const c=visit(schooling,site,0,sand)
   trace.c=c
   const run=new Run(wasm,c,0,trace.help,0,0,trace)
   view.prepare(c,0,low,false,true)
   const floor=view.scene.getObjectByName('Competition surface'),patch=view.scene.getObjectByName('Pressed sand')
   if(sand&&floor.material!==patch.material)throw Error('Different patch material')
   let mark
   window.draw=(t,close)=>{
    const {land}=view
    while(run.s[0]<t&&!run.finished)run.step(empty(),e=>{
     if(e.type!==1)return
     land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)
     if(e.tick>=710&&e.limb%2===(grass?0:1)&&!mark)mark=e
    })
    const s=run.s
    if(close){view.actor.pose(s,t/120,0,run.landingAt(s));land.update(s,6)}
    if(!close)view.draw(s,1/24,t/120,0,false,6.1,47,0,0,run.landingAt(s))
    else{
     if(!mark)throw Error('No print')
     const lens=new PerspectiveCamera(39,720/406,.035,1600)
     lens.position.set(mark.u+.98,.32,-mark.v+.41)
     lens.lookAt(mark.u,.11,-mark.v)
     view.syncInstances(s[0])
     view.r.render(view.scene,lens)
    }
    return canvas.toDataURL('image/jpeg',.97).split(',')[1]
   }
   return !!floor.material.colorNode
  }
 },{grass,gpu})
 await p.evaluate(grass=>window.course(!grass,false,0,true),grass)
 for(let i=0;i<=(riding?3:process.env.SMALL?12:grass?16:30);i++){
  const t=riding?[717,734,747,771][i]:process.env.SMALL?718+i*3:grass?762+i*3:725+i*2
  const frame=await p.evaluate(([t,riding])=>window.draw(t,!riding),[t,riding])
  assert.deepEqual(errors,[])
  assert.ok(frame.length>16000)
  writeFileSync(out+'/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(frame,'base64'))
 }
}finally{await b.close()}
