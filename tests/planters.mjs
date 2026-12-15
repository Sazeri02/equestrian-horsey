// Inspect entrance and wing planters in the active arena.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../planters'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics='+(process.env.GPU?'gpu':'gl'))
 await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const {wingStyle}=await import('/web/wings.ts'),T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,0,false)
  const run=new Run(wasm,c,0,0)
  view.prepare(c,0,!rich,rich,false)
  const g=c.g.find(g=>!wingStyle(c,g)&&g.k===1)
  const [a,b]=g.d,[x,v]=g.p
  const point=(u,y,z)=>new T.Vector3(x+u*b-z*a,y,-v+u*a+z*b)
  const s=run.s
  view.draw(s,1/120,0,3,false)
  window.frame=gate=>{
   const w=-g.w*.5-.505
   const lens=new T.PerspectiveCamera(31,16/9,.04,1800)
   const exit=(d,y,z)=>new T.Vector3(c.g[0].p[0]+d,y,60+z)
   lens.position.copy(gate?exit(2.84,.91,-2.92):point(w+1,.77,1.88))
   lens.lookAt(gate?exit(3.93,.413,-.53):point(w,.406,.43))
   view.r.render(view.scene,lens)
   return {backend:view.backend,jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 },rich)
 for(const k of ['wing','gate']){
  const {backend,jpg}=await p.evaluate(g=>window.frame(g),k==='gate')
  assert.equal(backend,process.env.GPU?'WebGPU':'WebGL 2')
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+k+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
