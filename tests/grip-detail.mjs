// Local hand views through a jump and the closing salute.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../grip-detail',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:768,height:680}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text().slice(0,350))})
 await p.route('**/grip-detail.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'grip-detail.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ([gpu,low,dress])=>{
  const {renderer}=await import('/web/render.ts')
  const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const {saluteAt}=await import('/web/grip.ts')
  const {schooling,dressage}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),{r,backend}=await renderer(canvas)
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(d=>d.id===(dress?'salute':'balanced'))
  data.c=dress?dressage('test','Schooling test'):schooling
  if(!dress)data.version=14
  const run=new Run(wasm,data.c,0,data.help,0,0,data)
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
   actor=withDetail(low,()=>pair(model.scene,i,data.c.mode,low,data.c))
   if(actor.reins[0].length!==(dress?2:1))throw Error("Wrong bridle for hand study")
   const gloves=actor.limbs.map(l=>l.glove.fingers.material)
   if(gloves[0]!==gloves[1]||!!gloves[0].normalMap===low)throw Error("Glove material mismatch")
   scene.add(actor.root)
  }
  window.shot=(tick,x,y,z,ride=true,close=false)=>{
   actor.rider.visible=ride
   for(const pair of actor.reins)for(const part of pair)part.leather.visible=ride
   run.seek(tick)
   const salute=dress?saluteAt(tick,run.judge.saluteTick,run.judge.done):0
   actor.pose(run.s,tick/120,salute,run.landingAt(run.s),false,run.prepared,run.leanAt(run.s),run.lookAt())
   actor.root.updateMatrixWorld(true)
   const centre=actor.limbs[1].hand.localToWorld(new T.Vector3())
   camera.position.copy(centre).add(new T.Vector3(x,y,z).applyQuaternion(actor.limbs[1].hand.getWorldQuaternion(new T.Quaternion())))
   camera.lookAt(centre)
   r.render(scene,camera)
   return canvas.toDataURL().split(',')[1]
  }
 },[gpu,!!Number(process.env.LOW),!!Number(process.env.DRESS)])
 for(const i of (process.env.RIDERS||'0').split(',').map(Number)){
  await p.evaluate(i=>window.mount(i),i)
  let first
  const test=[['back',1696,.045,.041,.367],['thumb',1724,.24,.182,-.046],['transfer',1744,.31,.15,.31],['open',1807,.12,.075,.42],['again',1696,.045,.041,.367]]
  for(const [name,...shot] of Number(process.env.DRESS)?test:[['back',748,.045,.041,.367],['wide',748,.12,.14,.81],['thumb',748,.24,.182,-.046],['front',748,.29,-.075,.13],['over',748,.01,.39,.0],['ride',748,-.25,.04,.35],['release',808,.24,.09,.2],['again',748,.045,.041,.367]]){
   const img=await p.evaluate(args=>window.shot(...args),shot)
   assert.deepEqual(errors,[])
   assert(img.length>18000)
   if(name==='again')assert.equal(img===first,true,'Glove changed after the cut')
   else writeFileSync(out+'/'+i+'-'+name+'.png',Buffer.from(img,'base64'))
   first??=img
  }
 }
}finally{await b.close()}
