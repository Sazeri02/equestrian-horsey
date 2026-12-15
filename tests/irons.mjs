// Keep the boot and strap in view over the takeoff and first two contacts.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../girth'
mkdirSync(dir,{recursive:true})
const gpu=!!process.env.GPU
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'||/Failed to compile|device lost|Vertex attribute|validation error/i.test(m.text())){console.error(m.text());errors.push(m.text())}})
 await p.route('**/cover.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'cover.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const {visit}=await import('/content/circuit.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  window.setup=(mount,low)=>view.prepare(visit(schooling,0,mount,false),mount%3,low,!low,true)
  window.shoot=(tick,cam,x)=>{
   run.seek(tick)
   const s=run.s.slice()
   if(x!==null){s[1]=x;s[2]=13;s[3]=1.57}
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const lens=new T.PerspectiveCamera(28,16/9,.024,700)
   const body=view.actor.saddle.parent
   body.updateWorldMatrix(true,false)
   lens.position.copy(new T.Vector3(.49,1.226,1.27).applyMatrix4(body.matrixWorld))
   lens.lookAt(new T.Vector3(.025,1.115,.38).applyMatrix4(body.matrixWorld))
   view.r.render(view.scene,lens)
   const h=view.actor.horse,fluff=view.actor.root.getObjectByName('Guard hairs')
   return {tick,cam,x:s[1],z:-s[2],bones:h.skeleton.bones.length,body:h.geometry.attributes.position.count,coat:fluff?.geometry.attributes.position.count??0,triangles:h.geometry.index.count/3,mask:s[15],jpg:canvas.toDataURL('image/jpeg',.97).split(',')[1]}
  }
 })
 assert.equal(await p.evaluate(()=>!!document.querySelector('canvas:not(#behind)').getContext('webgpu')),gpu)
 await p.evaluate(()=>window.setup(0,false))
 for(const t of (process.env.TICKS?.split(',').map(Number)||[570,604,640,675,701,723,748,780])){
  const {jpg,bones}=await p.evaluate(t=>window.shoot(t,3,null),t)
  assert.deepEqual(errors,[])
  assert.equal(bones,205)
  writeFileSync(dir+'/'+t+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
