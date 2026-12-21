// Keep the light in arena space as the pair changes from approach to
// flight and back. Inspect the seat and skirts from above and in use.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const hands=!!Number(process.env.BIGHT)
const out=process.env.OUT||(hands?'../bight':'../saddlery'),gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:768,height:680}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text().slice(0,350))})
 await p.route('**/saddlery.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'saddlery.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ([gpu,low,hands])=>{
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
  }
  window.shot=(tick,x,y,z,ride=hands,close=false)=>{
   actor.rider.visible=ride
   for(const pair of actor.reins)for(const part of pair)part.leather.visible=ride
   run.seek(tick)
   actor.pose(run.s,tick/120,0,run.landingAt(run.s),false,run.prepared,run.leanAt(run.s),run.lookAt())
   actor.root.updateMatrixWorld(true)
   const centre=hands?
    actor.limbs[0].hand.getWorldPosition(new T.Vector3()).lerp(actor.limbs[1].hand.getWorldPosition(new T.Vector3()),.5):
    actor.saddle.localToWorld(close?new T.Vector3(.245,1.246,.372):new T.Vector3(0,1.51,0))
   camera.position.copy(centre).add(new T.Vector3(x,y,z).applyQuaternion((hands?actor.root:actor.saddle).getWorldQuaternion(new T.Quaternion())))
   camera.lookAt(centre)
   r.render(scene,camera)
   return canvas.toDataURL().split(',')[1]
  }
 },[gpu,!!Number(process.env.LOW),hands])
 const shots=hands?
  [['top',748,.08,1.21,.16],
  ['front',748,.56,.58,.83],
  ['wide',748,.31,.25,1.03],
  ['flight',808,.13,1.3,.13],
  ['over',808,.42,.31,.83],
  ['low',829,.97,.21,.81],
  ['ride',748,-.43,.75,.32],
  ['again',748,.08,1.21,.16]]:
  [['quarter',748,-1.19,.72,1.57],
  ['side',748,.03,.026,1.94],
  ['over',748,-.54,1.91,.04],
  ['front',748,.86,.48,-1.71],
  ['ride',748,-1.21,.44,1.54,true],
  ['release',808,-1.36,.68,-1.45,true],
  ['buckles',748,.31,.09,.38,false,true],
  ['boot',808,.34,-.12,.53,true,true],
  ['again',748,-1.19,.72,1.57]]
 for(const i of (process.env.RIDERS||'0').split(',').map(Number)){
  await p.evaluate(i=>window.mount(i),i)
  let first
  for(const [name,...shot] of shots){
   const img=await p.evaluate(args=>window.shot(...args),shot)
   assert.deepEqual(errors,[])
   assert(img.length>22000)
   if(name==='again')assert.equal(img===first,true,'Tack changed after the cut')
   else writeFileSync(out+'/'+i+'-'+name+'.png',Buffer.from(img,'base64'))
   first??=img
  }
 }
}finally{await b.close()}
