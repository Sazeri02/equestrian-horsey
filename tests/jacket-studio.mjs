// Keep the light in arena space as the pair changes from approach to
// flight and back. Frame the torso to inspect seams and surface relief.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../jacket',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:768,height:680}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text().slice(0,350))})
 await p.route('**/jacket.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'jacket.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ([gpu,low])=>{
  const {renderer}=await import('/web/render.ts')
  const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),{r,backend}=await renderer(canvas)
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(d=>d.id==='balanced')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  const model=await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,768/680,.018,18)
  const key=new T.DirectionalLight(0xffedd7,3.85),rim=new T.DirectionalLight(0xcddcff,1.84)
  key.position.set(-1,4,4);rim.position.set(1,1,-1)
  scene.background=new T.Color(0xa0acb7)
  scene.add(key,rim,new T.HemisphereLight(0xe0f0ff,0xf3c289,1.78))
  r.setSize(768,680)
  let actor
  window.mount=i=>{
   if(actor)scene.remove(actor.root)
   actor=withDetail(low,()=>pair(model.scene,i,0,low,schooling))
   scene.add(actor.root)
   // The riding kit is in its normal hierarchy and inherits all pose
   // transforms. Exclude the horse and track to see the entire hem.
   for(const o of actor.root.children)if(o!==actor.rider)o.visible=false
  }
  window.shot=(tick,x,y,z)=>{
   run.seek(tick)
   actor.pose(run.s,tick/120,0,run.landingAt(run.s),false,run.prepared,run.leanAt(run.s),run.lookAt())
   actor.root.updateMatrixWorld(true)
   const centre=actor.torso.localToWorld(new T.Vector3(0,.24,0))
   camera.position.copy(centre).add(new T.Vector3(x,y,z).applyQuaternion(actor.root.quaternion))
   camera.lookAt(centre)
   r.render(scene,camera)
   return canvas.toDataURL().split(',')[1]
  }
 },[gpu,!!Number(process.env.LOW)])
 for(const i of (process.env.RIDERS||'0,1,2').split(',').map(Number)){
  await p.evaluate(i=>window.mount(i),i)
  let first
  for(const [name,...shot] of [['rear',748,-1.3,.27,.4],['bend',808,-1.16,.95,-.6],['breast',720,1.16,.34,.85],['again',748,-1.3,.27,.4]]){
   const img=await p.evaluate(args=>window.shot(...args),shot)
   assert.deepEqual(errors,[])
   assert(img.length>22000)
   if(name==='again')assert.equal(img===first,true,'Coat changed after the cut')
   else writeFileSync(out+'/'+i+'-'+name+'.png',Buffer.from(img,'base64'))
   first??=img
  }
 }
}finally{await b.close()}
