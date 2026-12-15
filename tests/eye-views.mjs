// Matched eye portraits from the Athens replay. The camera
// tracks a point between the eyes without inheriting the head rotation.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../eye-views'
mkdirSync(dir,{recursive:true})
const gpu=process.env.GPU==='1',film=process.env.FILM==='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await browser.newPage({viewport:{width:512,height:352}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/Failed to compile|device lost|Vertex attribute|validation error/i.test(m.text())){errors.push(m.text());console.error(m.text())}})
 await p.route('**/attention.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'attention.html?graphics='+(gpu?'gpu':'gl'))
 for (const mount of (process.env.MOUNTS||'0,3,1,2,4,5').split(',').map(Number)) {
 const backend=await p.evaluate(async mount=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas:not(#behind)'),view=window.eyeView??=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,mount,false),ride=new Run(wasm,c,0,0),zones=paceSections(c)
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish()
  if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
  const run=new Run(wasm,c,0,0,0,0,rec)
  view.prepare(c,0,false,true,true)
  const {actor,scene,r}=view,{head,root}=actor
  const camera=new T.PerspectiveCamera(30,512/352,.04,2.36)
  // Use the real rig in isolation so the background does not obscure
  // the silhouette of the helmet and neck or change across frames.
  for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
  scene.background=new T.Color(0x93a7b3)
  window.capture=(tick,side,angle,frontal=false)=>{
   run.seek(tick)
   const s=run.s,look=run.lookAt()
   view.land.update(s,3)
   for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),look)
   root.updateMatrixWorld(true)
   const focus=new T.Vector3(1.252,1.9,.115*side).applyMatrix4(head.matrix)
   if(frontal){
    focus.set(1.345,1.747,0).applyMatrix4(head.matrix)
    camera.position.copy(new T.Vector3(2.274,2.077,.365*side).applyMatrix4(head.matrix).applyMatrix4(root.matrixWorld))
    camera.fov=39;camera.updateProjectionMatrix()
   }else camera.position.copy(focus.clone().add(new T.Vector3(angle,.034,side*.296)).applyMatrix4(root.matrixWorld))
   camera.lookAt(focus.applyMatrix4(root.matrixWorld))
   r.render(scene,camera)
   return {tick,air:s[19],prep:run.prepared,angles:actor.ears.map(e=>e.rotation.y),frame:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
  return view.backend
 },mount)
 assert.equal(backend,gpu?'WebGPU':'WebGL 2')
 if(process.env.BLAZE){
  for(const tick of [35,745,800]){
   const {frame}=await p.evaluate(t=>window.capture(t,1,0,true),tick)
   assert.deepEqual(errors,[])
   assert.ok(frame.length>12000,'Missing forehead')
   writeFileSync(dir+'/'+mount+'-'+tick+'.jpg',Buffer.from(frame,'base64'))
  }
  console.log('checked markings',mount)
  continue
 }
 if(film){
  for(let i=0;i<=28;i++){
   const {frame}=await p.evaluate(args=>window.capture(...args),[119+i,1,.115])
   assert.deepEqual(errors,[])
  assert.ok(frame.length>12000,'Missing eye portrait')
   writeFileSync(dir+'/'+mount+'-'+String(i).padStart(2,'0')+'.jpg',Buffer.from(frame,'base64'))
  }
 }
 for (const [tick,side,angle] of (mount===0||mount===3?[[35,1,.115],[130,1,.115],[135,1,.115],[745,-1,.23],[35,-1,-.14]]:[[35,1,.115]])){
  const {frame}=await p.evaluate(args=>window.capture(...args),[tick,side,angle])
  assert.deepEqual(errors,[])
  assert.ok(frame.length>12000,'Missing eye portrait')
  writeFileSync(dir+'/'+[mount,tick,side].join('_')+'.jpg',Buffer.from(frame,'base64'))
 }
 console.log('checked horse',mount)
 }
}finally{await browser.close()}
