// Drive the actual obstacle and event handlers with repeatable hoof strikes.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const out=process.env.OUT||'../ripples'
mkdirSync(out,{recursive:true})
const gpu=!!process.env.GPU
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await browser.newPage({viewport:{width:768,height:432}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text())})
 await p.route('**/w.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'w.html?graphics='+(gpu?'gpu':'gl'))
 const backend=await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,0,false),run=new Run(wasm,c,0,0)
  view.prepare(c,0,!rich,rich,false)
  const index=c.g.findIndex(g=>g.k===2),g=c.g[index]
  const [a,b]=g.d,[x,v]=g.p
  const point=(u,y,z)=>new T.Vector3(x+u*b-z*a,y,-v+u*a+z*b)
  const s=run.s
  view.draw(s,1/120,0,0,false)
  const lens=new T.PerspectiveCamera(36,16/9,.04,1800)
  lens.position.copy(point(-1.16,2.23,3.13))
  lens.lookAt(point(0,.13,-g.l/2))
  const water=view.scene.getObjectByName('Open water')
  const drops=view.scene.getObjectByName('Water spray')
  window.frame=t=>{
   view.land.clear()
   if(t>=12){
    const hit=point(-.53,0,-.89)
    view.land.step(hit.x,-hit.z,Math.atan2(a,b),12,1,6)
   }
   if(t>=36){
    const hit=point(.74,0,-g.l),at=s.slice()
    at[0]=36;at[1]=hit.x;at[2]=-hit.z;at[3]=Math.atan2(a,b)
    at[60]=at[62]=0
    view.land.crossed(at,index,3,1)
   }
   s[0]=t
   view.land.update(s,0)
   view.r.render(view.scene,lens)
   return {count:drops.count,visible:drops.visible,y:Array.from(water.geometry.attributes.position.array),jpg:canvas.toDataURL('image/jpeg',.97).split(',')[1]}
  }
  return view.backend
 },!!process.env.RICH)
 assert.equal(backend,gpu?'WebGPU':'WebGL 2')
 const rows=new Map()
 for(const t of (process.env.TICKS?.split(',').map(Number)||[0,12,24,42,70,115,42])){
  const {jpg,y,count,visible}=await p.evaluate(t=>window.frame(t),t)
  assert.deepEqual(errors,[])
  assert.equal(visible,count>0)
  if(t<=12||t>=115)assert.equal(count,0)
  if(t>=16&&t<=42)assert.ok(count>0)
  assert.ok(y.every(Number.isFinite))
  if(rows.has(t))assert.deepEqual(y,rows.get(t))
  else if(rows.size)assert.notDeepEqual(y,rows.get(0))
  rows.set(t,y)
  writeFileSync(out+'/'+t+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await browser.close()}
