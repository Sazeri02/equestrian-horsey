// Fit a flat chart with the actual eyelid material. A flat iris texture
// stays in the middle as the view turns. The recessed pupil moves toward
// the viewer, leaving the outer ring pinned to the edge of the chamber.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const gpu=!!Number(process.env.GPU)
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/device lost|validation error/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/cornea.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'cornea.html?graphics='+(gpu?'gpu':'gl'))
 const centres=await p.evaluate(async gpu=>{
  const {renderer}=await import('/web/render.ts'),{portrait}=await import('/web/portrait.ts')
  const {globeRadius}=await import('/web/expression.ts')
  const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
  const {r,backend}=await renderer(document.querySelector('canvas'))
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  r.setSize(320,320)
  const cam=new T.PerspectiveCamera(1.02,1,.02,5),sc=new T.Scene()
  sc.background=new T.Color(0xffffff)
  const lamp=new T.DirectionalLight(0xffffff,0)
  lamp.position.set(1,0,0)
  sc.add(lamp,new T.AmbientLight(0xffffff,3.14))
  const face=new T.Group()
  portrait(face,0,false,new T.MeshStandardMaterial(),false)
  if(gpu)(await import('/web/gpu-face.ts')).complexion(face,lamp)
  const eye=face.getObjectByName('Right eyelids')
  sc.add(eye)
  eye.userData.eyeAxis.set(0,0)
  const g=new T.PlaneGeometry(.016,.016).rotateY(Math.PI/2)
  const pos=g.attributes.position
  g.translate(0,0,.032)
  for(const attr of ['stroma','color']){
   g.setAttribute(attr,new T.Float32BufferAttribute(Array.from({length:4},()=>attr==='stroma'?[.22,.2,.17,1]:[.96,.96,.96,1]).flat(),4))
  }
  g.setAttribute('wetness',new T.Float32BufferAttribute([0,0,0,0],1))
  for(let i=0;i<4;i++)g.attributes.uv.setXY(i,pos.getY(i)/globeRadius,(pos.getZ(i)-.032)/globeRadius)
  eye.geometry=g
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=320
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  return [0,-.63,.63,0].map(angle=>{
   cam.position.set(Math.cos(angle),0,.032+Math.sin(angle));cam.lookAt(0,0,.032)
   r.render(sc,cam)
   ctx.drawImage(r.domElement,0,0)
   const data=ctx.getImageData(0,160,320,1).data
   const band=ceiling=>{
    const points=Array.from({length:320},(_,x)=>x).filter(x=>data[x*4]<ceiling)
    return {x:(points[0]+points.at(-1)+1)/2-160,width:points.length}
   }
   return {pupil:band(49),iris:band(178)}
  })
 },gpu)
 console.log({gpu},centres)
 assert.deepEqual(errors,[])
 const [front,left,right,again]=centres
 assert.deepEqual(front,again)
 assert(Math.abs(front.pupil.x)<1&&front.pupil.width>85&&front.pupil.width<115)
 assert(left.pupil.x>12&&right.pupil.x< -12)
 assert(Math.abs(left.pupil.x+right.pupil.x)<2)
 for(const {iris} of centres)assert(Math.abs(iris.x)<3&&iris.width>145&&iris.width<248)
}finally{await b.close()}
