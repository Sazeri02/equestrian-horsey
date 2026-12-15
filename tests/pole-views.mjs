// Inspect the cups in a live fence and follow the top pole after release.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../poles'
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
  const id=c.g.indexOf(g),height=g.h-(g.l?.11:0)
  window.frame=step=>{
   s[0]=120+step;s[64+id]=step?-120:0
   view.draw(s,1/120,0,3,false)
   const w=-g.w*.5
   const lens=new T.PerspectiveCamera(32,16/9,.03,1800)
   const close=step===0
   lens.position.copy(close?point(w+.8,height+.15,.78):point(w+3.28,height+.73,3.45))
   lens.lookAt(close?point(w+.12,height-.117,0):point(-.09,.93,0))
   view.r.render(view.scene,lens)
   return {backend:view.backend,jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 },rich)
 for(const k of [0,1,19,42,78]){
  const {backend,jpg}=await p.evaluate(g=>window.frame(g),k)
  assert.equal(backend,process.env.GPU?'WebGPU':'WebGL 2')
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+k+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
