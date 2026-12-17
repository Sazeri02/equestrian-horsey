// Inspect the open water from three positions.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../pool'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH, motion=!!process.env.MOTION
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:motion?{width:640,height:360}:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics='+(process.env.GPU?'gpu':'gl'))
 await p.evaluate(async ([rich,site,sand])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(site)[3],site,0,sand)
  const run=new Run(wasm,c,0,0)
  view.prepare(c,0,!rich,rich,false)
  const g=c.g.find(g=>g.k===2)
  const [a,b]=g.d,[x,v]=g.p
  const point=(u,y,z)=>new T.Vector3(x+u*b-z*a,y,-v+u*a+z*b)
  const s=run.s
  view.draw(s,1/120,0,0,false)
  window.frame=kind=>{
   if(typeof kind==='number'){
    s[0]=kind
    view.land.update(s,0)
    const bank=view.scene.getObjectByName('Water banks')
    if(!bank.morphTargetInfluences?.every(Number.isFinite))throw Error('Expected a wind-driven palm')
    kind='detail'
   }
   const lens=new T.PerspectiveCamera(32,16/9,.04,1800)
   const bank=kind==='bank',close=kind==='detail',side=kind==='side'
   lens.position.copy(bank?point(-g.w*.5+1.12,.61,.57):close?point(-.67,1.61,1.23):side?point(11.7,4.38,-.42):point(.49,3.37,8.82))
   lens.lookAt(bank?point(-g.w*.5-.29,.16,-1.47):close?point(-3.06,1.22,-1.24):point(0,.71,-g.l/2))
   view.r.render(view.scene,lens)
   return {backend:view.backend,jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 },[rich,Number(process.env.SITE||0),!!process.env.SAND])
 const frames=process.env.BANK?['bank']:motion?Array.from({length:19},(_,i)=>6*i):['approach','side','detail']
 for(const k of frames){
  const {backend,jpg}=await p.evaluate(g=>window.frame(g),k)
  assert.equal(backend,process.env.GPU?'WebGPU':'WebGL 2')
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+k+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
