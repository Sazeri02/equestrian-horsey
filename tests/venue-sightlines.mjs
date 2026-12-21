// Sightlines from the course, with an optional longer lens for the stands.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../survey'
mkdirSync(out,{recursive:true})
const gpu=process.env.GPU==='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:1152,height:648}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/device lost|validation error/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/survey.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'survey.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ([gpu,low])=>{
  const {gameView}=await import('/web/scene.ts')
  const {schooling,dressage,xc}=await import('/content/courses.ts')
  const {visit,stops,tracks}=await import('/content/circuit.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas')
  const view=await gameView(canvas)
  if((view.backend==='WebGPU')!==gpu)throw Error(view.backend)
  window.prepare=site=>{
   const c=site===10?dressage('test','Schooling test'):site===11?{...schooling,night:true}:site===12?xc:visit(tracks.find(t=>t.id===schooling.id),site,0,stops[site].sand)
   const t=performance.now()
   view.prepare(c,0,low,!low)
   view.reset();view.land.clear()
   view.actor.root.visible=false
   const s=new Float32Array(200)
   s[0]=904;s[2]=site===10?30:0;s[19]=-1
   view.land.board('00:07.5',site===10?'71.2%':'0.00','GRE  124  ELENA VARDIS',site===10?'HALT AT X':'NEXT   2')
   view.land.update(s,0,Infinity)
   view.syncInstances()
   for(const o of view.scene.children)if(o.name==="Body shade"||o.name.startsWith("Shoe shade "))o.visible=false
   return performance.now()-t
  }
  // Match gameView. Replacing the camera on each shot can also
  // replace WebGPU light bindings while comparing the same masonry.
  const cam=new T.PerspectiveCamera(46,16/9,.06,1500)
  window.camera=async ([x,y,z,u,v,w,fov])=>{
   await new Promise(requestAnimationFrame)
   cam.fov=fov;cam.updateProjectionMatrix()
   cam.position.set(x,y,z);cam.lookAt(u,v,w)
   view.r.info.reset();view.r.render(view.scene,cam)
   return {jpg:canvas.toDataURL('image/jpeg',.97).split(',')[1],triangles:view.r.info.render.triangles,calls:view.r.info.render.calls}
  }
 },[gpu,process.env.LOW==='1'])
 for(const site of (process.env.SITES||'10').split(',').map(Number)){
  const elapsed=await p.evaluate(i=>window.prepare(i),site)
  console.log({site,elapsed})
  const cameras=process.env.VIEWS?JSON.parse(process.env.VIEWS):site===10?
   [[0,2.61,-2,0,2.4,-65,39],[0,2.6,-24,23,5,-72,22],[0,2.61,-32,-24,5,14,20],[0,2.45,-32,24,4,-37,29]]:
   [[0,2.44,0,53,11,65,19],[0,2.6,0,-52,10,-56,24],[0,2.4,0,53,9,0,31],[0,2.61,0,0,9,-72,31]]
  let first
  for(const [i,cam] of cameras.entries()){
   const {jpg,...stats}=await p.evaluate(cam=>window.camera(cam),cam)
   first??=jpg
   writeFileSync(out+'/'+site+'-'+i+'.jpg',Buffer.from(jpg,'base64'))
   console.log(i,stats)
   assert.deepEqual(errors,[])
  }
  if(process.env.REVISIT==='1'){
   const {jpg}=await p.evaluate(cam=>window.camera(cam),cameras[0])
   assert.deepEqual(errors,[])
   assert.ok(first===jpg,'Sightline changed after revisiting '+site)
   console.log('Matched first camera',site)
  }
 }
}finally{await b.close()}
