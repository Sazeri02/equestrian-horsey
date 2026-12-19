// Matched inspection views around landing at Athens Challenge 11.
// The flesh and hair use the Cinematic pair and fixed lenses relative to the horse.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../eye-views'
mkdirSync(dir,{recursive:true})
const gpu=process.env.GPU==='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await browser.newPage({viewport:{width:512,height:352}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/attention.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'attention.html?graphics='+(gpu?'gpu':'gl'))
 const name=process.env.ROLE||'all'
 const angles=name==='all'?['eye','bit','tail']:[name]
 const mount=0
 await p.evaluate(async mount=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if((view.backend==='WebGPU')!==location.search.includes('gpu'))throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,mount,false,location.search.includes('gpu')),ride=new Run(wasm,c,0,0),zones=paceSections(c)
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
  // the silhouette of the nasal wing or change across frames.
  for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
  scene.background=new T.Color(0x93a7b3)
  const landing=rec.events.find(e=>e.type===12&&e.index===14)
  if(!landing||c.g[14].num!==11)throw Error('Missing Athens gate')
  window.landing=landing.tick
  window.capture=async(tick,role)=>{
   await new Promise(done=>requestAnimationFrame(done))
   run.seek(tick)
   const s=run.s,look=run.lookAt()
   view.land.update(s,3)
   for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),look,run.rec.version,run.shoesAt(s))
   root.updateMatrixWorld(true)
   const v=(a,b,c)=>new T.Vector3(a,b,c)
   const {face}=actor
   const [focus,offset,fov]=role==='bit'?[v(1.458,1.492,.084).applyMatrix4(head.matrix),v(.115,-.015,.423),30]:
     role==='gaze'?[v(.088,0,0).applyMatrix4(face.matrix),v(.403,-.009,.131),10]:
     role==='mouth'?[face.position.clone().add(v(0,-.043,0)),v(.424,-.038,.238),15]:
     role==='eye'?[face.position.clone().add(v(0,.008,0)),v(.458,.015,.395),22]:
     [v(-1.31,1.087,0),v(-.99,.204,3.09),36]
   camera.fov=fov
   camera.near=.022
   camera.far=role==='tail'?15:2.36
   camera.updateProjectionMatrix()
   camera.position.copy(focus.clone().add(offset).applyMatrix4(root.matrixWorld))
   camera.lookAt(focus.applyMatrix4(root.matrixWorld))
   r.render(scene,camera)
   const lip=head.getObjectByName('Lip crease').morphTargetInfluences[0]
   if(lip!==actor.horse.morphTargetInfluences.at(-1))throw Error('lip mismatch')
   return {tick,role,lip,eye:look.eye,phase:s[7],yaw:s[3],score:run.score,age:run.landingAt(s),frame:canvas.toDataURL('image/jpeg',.987).split(',')[1]}
  }
 },mount)
 const touchdown=await p.evaluate(()=>window.landing)
 console.log('Landing',touchdown)
 const records=[]
 for(const role of angles){
  const at=role==='tail'?-18:0
  const count=role==='gaze'?7:role==='mouth'?7:role==='tail'?15:9
  for(let i=0;i<count;i++){
   const tick=touchdown+at+i*(role==='mouth'?5:role==='tail'?8:10)
   const {frame,...record}=await p.evaluate(args=>window.capture(...args),[tick,role])
   assert.deepEqual(errors,[])
   records.push(record)
   writeFileSync(dir+'/'+role+i+'.jpg',Buffer.from(frame,'base64'))
  }
  console.log(role,records.length)
 }
 writeFileSync(dir+'/draw.json',JSON.stringify(records))
}finally{await browser.close()}
