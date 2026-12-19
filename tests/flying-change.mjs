// Run in the normal Follow camera with a second lens checking the lead change.
// Both paths start from the same rider aids, including a request at tick 638.
// SHADE=1 checks the east rail and field from Follow. SAND=1 switches footing.
// FORE=1 follows the airborne forefeet as the lead changes at tick 666.
// CONTACT=1 uses a low lens at 1A plus the shoe and saddle just after takeoff.
// FAST=1 uses Orion through a short combination. Capture the same
// tenth of a second around the next takeoff from a fixed side angle.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const fast=process.env.FAST==='1'
const gpu=process.env.GPU==='1',dir=process.env.OUT||'../flying'
mkdirSync(dir,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:800,height:450}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('device lost')||m.text().includes('Vertex attribute'))errors.push(m.text().slice(0,250))})
 await p.route('**/flying.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'flying.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async({gpu,low,fast,sand,day})=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(gpu!==(view.backend==='WebGPU'))throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const mount=fast?1:0
  const c=visit(coursesAt(0)[3],0,mount,sand,gpu&&!day),run=new Run(wasm,c,mount,0),zones=paceSections(c)
  view.prepare(c,mount,low,false)
  const {scene,r,actor}=view,root=actor.root
  const camera=new T.PerspectiveCamera(25,800/450,.04,12)
  let prev=0,change,contact,launch
  window.draw=async(tick,role)=>{
   await new Promise(requestAnimationFrame)
   while(run.s[0]<tick&&!run.finished){
    const k=run.s[0]+1,cmd=empty();cmd[6]=0;cmd[2]=Number(fast?k>406:zones[run.j]===Pace.Extend)
    if(k<=3)cmd[5]=1
    if(!fast&&k===638)cmd[5]=16
    run.step(cmd,e=>{
     if(e.type===1)view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)
     if(e.type===13&&k>630)change=k
     if(e.type===12)contact=k
     if(fast&&e.type===3)launch=k
    })
   }
   const s=run.s
   if(tick!==s[0])throw Error('Stopped early')
   if(fast&&contact!==591)throw Error('First touchdown '+contact)
   if(fast&&launch!==(tick<635?483:635))throw Error('Unexpected launch '+launch)
   if(!fast&&tick>=630&&contact!==630)throw Error('Missed landing '+contact)
   if(!fast&&tick>=666&&change!==666)throw Error('Missed lead change '+change)
   r.info.reset()
   if(role==='ride'||role==='garden'||role==='rail'||role==='feet'){
    view.draw(s,(tick-prev)/120,tick/120,0,false,6.1,47,0,0,run.sinceTouchdown(s),false,false,run.prepared,run.leanAt(s),run.lookAt(s),18,run.travelAt(),run.shoesAt(s))
    prev=tick
    if(role==='rail'){
     camera.position.set(42.6,1.6,45.2);camera.lookAt(44.4,.41,42.51)
     camera.far=1500;camera.updateProjectionMatrix()
     r.render(scene,camera)
    }
    if(role==='feet'){
     camera.position.set(32.9,.90,33.3);camera.lookAt(31.45,.22,30.2)
     camera.far=1500;camera.updateProjectionMatrix()
     r.render(scene,camera)
    }
    if(role==='garden'){
     camera.position.set(27,2.3,-45);camera.lookAt(47,4,-70)
     camera.far=1500;camera.updateProjectionMatrix()
     r.render(scene,camera)
    }
   }else{
    actor.pose(s,tick/120,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(s),run.lookAt(s),18,run.shoesAt(s))
    root.updateMatrixWorld(true)
    if(role==='fore'){
     camera.position.set(.79,.42,2.65).applyMatrix4(root.matrixWorld)
     camera.lookAt(new T.Vector3(.6,.48,0).applyMatrix4(root.matrixWorld))
    }else if(role==='shoe'){
     camera.position.set(-3.20,.45,.41).applyMatrix4(root.matrixWorld)
     camera.lookAt(new T.Vector3(-.85,.79,0).applyMatrix4(root.matrixWorld))
    }else if(role==='seat'){
     camera.position.set(-3.31,2.19,.29).applyMatrix4(root.matrixWorld)
     camera.lookAt(new T.Vector3(-.25,1.71,0).applyMatrix4(root.matrixWorld))
    }else if(fast){
     camera.position.set(.51,1.42,4.65).applyMatrix4(root.matrixWorld)
     camera.lookAt(new T.Vector3(0,1.48,0).applyMatrix4(root.matrixWorld))
    }else{
     camera.position.set(-4.85,1.48,.68).applyMatrix4(root.matrixWorld)
     camera.lookAt(new T.Vector3(-.86,1.22,0).applyMatrix4(root.matrixWorld))
    }
    camera.far=12;camera.updateProjectionMatrix()
    const hidden=scene.children.filter(o=>o.visible&&o!==root&&!o.isLight)
    const background=scene.background
    scene.background=new T.Color(0x94a6ad)
    for(const o of hidden)o.visible=false
    r.render(scene,camera)
    for(const o of hidden)o.visible=true
    scene.background=background
   }
   return {tick,role,score:run.score,phase:s[7],yaw:s[3],lead:s[8],change,contact,launch,calls:r.info.render.drawCalls??r.info.render.calls,triangles:r.info.render.triangles,image:canvas.toDataURL('image/jpeg',.966).split(',')[1]}
  }
 },{gpu,fast,day:process.env.SHADE==='1',sand:process.env.SAND==='1',low:process.env.LOW==='1'})
 const results=[]
 const contact=process.env.CONTACT==='1'
 const fore=process.env.FORE==='1'
 const frames=fore?[663,664,665,666,667,668,669,670,671,672,673,674,675]:contact?(gpu?[604,638,660]:[604,630,638,646,660,665,690]):process.env.SHADE?[604,638,660]:fast?[628,629,630,631,632,633,634,635,636,637,638,639,640]:process.env.BANKS?[604,630,646,660,665,666,690]:process.env.SHORT?[630,650,665,666,670]:[604,614,624,630,638,646,654,660,663,664,665,666,667,668,669,670,674,678,682,686,690]
 for(const tick of frames){
  const close=tick===604?['feet','ride','seat','shoe']:tick===638?['ride','tail','shoe']:[630,646,665].includes(tick)?['tail']:['ride']
  const roles=fore?['fore']:contact?close:process.env.SHADE?(tick===604?['rail','ride']:tick===638?['ride','tail']:['ride']):fast?['gather']:tick===frames[0]?['garden','ride','tail']:tick>660&&tick<670&&![665,666].includes(tick)?['tail']:['ride','tail']
  for(const role of roles){
   const {image,...record}=await p.evaluate(args=>window.draw(...args),[tick,role])
   assert.deepEqual(errors,[])
   writeFileSync(dir+'/'+role+tick+'.jpg',Buffer.from(image,'base64'))
   results.push(record)
  }
  console.log(tick)
 }
 writeFileSync(dir+'/record.json',JSON.stringify(results))
}finally{await b.close()}
