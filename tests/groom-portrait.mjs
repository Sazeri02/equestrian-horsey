// Compare coat directions in a grazing view using a fixed camera and
// the same rig and lighting as the eye study. Check the canter and jump.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../hair-pose'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:640,height:384}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,320))})
 await p.route('**/groom.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'groom.html?graphics=gpu')
 const mode=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const c=document.querySelector('canvas'),view=await gameView(c)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  trace.c=schooling
  const run=new Run(wasm,schooling,0,trace.help,0,0,trace)
  view.prepare(schooling,0,false,true,true)
  const {actor,r,scene}=view,{root,head}=actor
  for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
  scene.background=new T.Color(0x93a7b3)
  const cam=new T.PerspectiveCamera(31,640/384,.04,5)
  window.draw=t=>{
   run.seek(t)
   const s=run.s
   actor.pose(s,t/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   root.updateMatrixWorld(true)
   const target=new T.Vector3(1.18,1.86,.08).applyMatrix4(head.matrix)
   cam.position.copy(target.clone().add(new T.Vector3(.59,.15,.88)).applyMatrix4(root.matrixWorld))
   cam.lookAt(target.applyMatrix4(root.matrixWorld))
   r.render(scene,cam)
   return c.toDataURL('image/jpeg',.97).split(',')[1]
  }
  return view.backend
 })
 assert.equal(mode,'WebGPU')
 for(let i=0;i<25;i++){
  const buf=await p.evaluate(t=>window.draw(t),574+i*5)
  assert.deepEqual(errors,[])
  writeFileSync(out+'/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(buf,'base64'))
 }
 console.log('25 WebGPU views')
}finally{await b.close()}
