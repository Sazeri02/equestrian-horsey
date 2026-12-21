// Compare full-resolution, lossless renders when only the balcony
// and Swiss standards are culled. Camera cuts cross the corner seams.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const gpu=process.env.GPU==='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage(),errors=[]
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost/i.test(m.text()))errors.push(m.text().slice(0,280))})
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/boxes.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'boxes.html?graphics='+(gpu?'gpu':'gl'))
 const report=await p.evaluate(async gpu=>{
  const {renderer}=await import('/web/render.ts'),{surfaceView}=await import('/web/surface-view.ts')
  const {hosts}=await import('/web/loges.ts'),{standards}=await import('/web/standards.ts')
  const {deckParty}=await import('/web/deck-party.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),{r,backend}=await renderer(canvas)
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  r.setSize(768,432)
  const results=[]
  for(const low of [false,true]){
   const scene=new T.Scene(),view=surfaceView(),cam=new T.PerspectiveCamera(34,16/9,.04,320)
   scene.background=new T.Color(0x364052)
   scene.add(new T.HemisphereLight(0xf1f5ff,0xf2c7a9,2.21))
   const sun=new T.DirectionalLight(0xffead7,1.95)
   sun.position.set(8,5,2);scene.add(sun)
   const palette=Array.from({length:3},()=>[0x5f3e27,0x8b2721,0x214b84,0x28aa4d,0x2a2821,0xda593f,0x496591,0xc18541])
   const drape=standards(scene,low),crowd=deckParty(scene,hosts(),low,palette,'lodge')
   const list=scene.children.filter(o=>o.geometry?.userData.motionRuns)
   const original=list.map(m=>m.geometry)
   if(list.length!==2)throw Error('Missing motion bounds')
   function frame(cut){
    r.info.reset()
    if(cut)view.begin(scene,cam,true,gpu)
    try{
     r.render(scene,cam)
     return {png:canvas.toDataURL(),tri:r.info.render.triangles}
    }finally{if(cut)view.end()}
   }
   let first
   for(const [t,x,z,a,b] of [[525,-2,-28,10,-76],[1155,28,-24,61,-67],[215,-25,11,-61,48],[998,19,5,20,76],[525,-2,-28,10,-76]]){
    crowd(x,z,t/120);drape(t)
    cam.position.set(x,2.4,z);cam.lookAt(a,13.9,b)
    await new Promise(requestAnimationFrame)
    const full=frame(false),cut=frame(true)
    if(full.png!==cut.png||first&&t===525&&first!==full.png)throw Error('Mismatch at '+[low,t])
    if(list.some((m,i)=>!m.visible||m.geometry!==original[i]))throw Error('Batch not restored')
    if(cut.tri>=full.tri||cut.tri<1||cut.png.length<9000)throw Error('No savings or missing detail')
    first??=full.png
    results.push({low,t,full:full.tri,cut:cut.tri})
   }
  }
  return results
 },gpu)
 console.log(report)
 assert.deepEqual(errors,[])
}finally{await b.close()}
