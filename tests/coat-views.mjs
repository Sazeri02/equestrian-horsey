import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../coat-views',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:584,height:408}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text().slice(0,350))})
 await p.route('**/coat-views.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'coat-views.html?graphics='+(gpu?'gpu':'gl'))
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
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(23,584/408,.018,18)
  const key=new T.DirectionalLight(0xffedd7,3.85),rim=new T.DirectionalLight(0xcddcff,1.84)
  key.position.set(-1,4,4);rim.position.set(1,1,-1)
  scene.background=new T.Color(0xa0acb7)
  scene.add(key,rim,new T.HemisphereLight(0xe0f0ff,0xf3c289,1.78))
  r.setSize(584,408)
  const {cinematicModel}=await import('/web/detail.ts')
  const {visit,tracks}=await import('/content/circuit.ts')
  const rig=low?model.scene:cinematicModel(model.scene)
  const coat=gpu?await import('/web/gpu-coat.ts'):undefined
  let actor
  window.mount=i=>{
   if(actor)scene.remove(actor.root)
   const c=visit(tracks.find(t=>t.id===schooling.id),0,i,false)
   actor=withDetail(low,()=>pair(rig,i%3,0,low,c))
   coat?.corneas(actor.head)
   coat?.groom(actor.horse,actor.coatState,low,i)
   scene.add(actor.root)
  }
  window.shot=(tick,x,y,z)=>{
   run.seek(tick)
   actor.pose(run.s,tick/120,0,run.landingAt(run.s),false,run.prepared,run.leanAt(run.s),run.lookAt())
   actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
   const centre=new T.Vector3(-.63,run.s[16]+1.29,.165*Math.sign(z))
   camera.position.copy(centre).add(new T.Vector3(x,y,z).applyQuaternion(actor.root.quaternion))
   camera.lookAt(centre)
   r.render(scene,camera)
   return canvas.toDataURL().split(',')[1]
  }
 },[gpu,!!Number(process.env.LOW)])
 for(const i of (process.env.MOUNTS||'3').split(',').map(Number)){
  await p.evaluate(i=>window.mount(i),i)
  let first
  for(const [name,...shot] of [['profile',35,-.76,.23,2.35],['jump',808,-1.28,.55,2.78],['near',35,-.3,.3,-1.85],['again',35,-.76,.23,2.35]]){
   const img=await p.evaluate(args=>window.shot(...args),shot)
   assert.deepEqual(errors,[])
   assert(img.length>22000)
   if(name==='again')assert.equal(img===first,true,'Coat changed after the cut')
   else writeFileSync(out+'/'+i+'-'+name+'.png',Buffer.from(img,'base64'))
   first??=img
  }
 }
}finally{await b.close()}
