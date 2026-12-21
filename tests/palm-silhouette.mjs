// Isolate the Athens palms under raking light and compare the exact
// wind pose after a jump backwards in race time.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../oasis',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:768,height:576}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/fan.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'fan.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async gpu=>{
  const {renderer}=await import('/web/render.ts')
  const {banks}=await import('/web/oasis.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const {Scene,Color,HemisphereLight,DirectionalLight}=await import('/tests/rig-lights.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const {group}=await import('/web/mesh.ts')
  const canvas=document.querySelector('canvas'),{r,backend}=await renderer(canvas)
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  const c=visit(coursesAt(0)[3],0,0,false),gate=c.g.find(g=>g.k===2)
  const scene=new Scene(),camera=new PerspectiveCamera(34,4/3,.04,50)
  const key=new DirectionalLight(0xffefd6,3.6)
  key.position.set(5.1,3.1,-2)
  scene.background=new Color(0x95b9d5)
  scene.add(key,new HemisphereLight(0xe3f1ff,0xdac08f,1.27))
  r.setSize(768,576)
  const sets=[false,true].map(low=>{
   const root=group(scene)
   return {root,wind:banks(root,c,gate,low)}
  })
  const x=gate.w*.5+.95
  camera.position.set(x-2.8,2.33,1.25)
  camera.lookAt(x,1.7,-gate.l/2)
  window.shot=(low,tick)=>{
   sets.forEach(({root,wind},i)=>{root.visible=i===low;if(root.visible)wind(false,tick)})
   r.render(scene,camera)
   return canvas.toDataURL().split(',')[1]
  }
 },gpu)
 for(const low of [0,1]){
  let first
  for(const t of [880,976,880]){
   const img=await p.evaluate(args=>window.shot(...args),[low,t])
   assert.deepEqual(errors,[])
   if(first)assert((img===first)===(t===880),'Wind pose did not update and restore')
   first??=img
   writeFileSync(out+'/'+low+'-'+t+'.png',Buffer.from(img,'base64'))
  }
 }
}finally{await b.close()}
