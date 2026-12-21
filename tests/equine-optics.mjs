// Isolate iris motion on a flat chart at the apex of the actual cornea.
// Hold the shell still while varying eye position and incoming view.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const gpu=!!Number(process.env.GPU)
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/device lost|validation error/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/equine.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'equine.html?graphics='+(gpu?'gpu':'gl'))
 const centres=await p.evaluate(async gpu=>{
  const {renderer}=await import('/web/render.ts'),{eyeUnit}=await import('/web/features.ts')
  const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
  const {r,backend}=await renderer(document.querySelector('canvas'))
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  r.setSize(640,320)
  const cam=new T.PerspectiveCamera(2,2,.01,4),sc=new T.Scene()
  sc.background=new T.Color(0xffffff)
  sc.add(new T.AmbientLight(0xffffff,Math.PI))
  const head=new T.Group()
  for(const side of [-1,1])eyeUnit(head,side,false,0)
  if(gpu)(await import('/web/gpu-coat.ts')).corneas(head)
  const eye=head.getObjectByName('Right cornea')
  sc.add(eye)
  const g=new T.PlaneGeometry(.078,.034).translate(0,0,.019)
  const pos=g.attributes.position
  for(let i=0;i<4;i++)g.attributes.uv.setXY(i,.5+pos.getX(i)/.084,.5+pos.getY(i)/.061)
  eye.geometry=g
  const canvas=document.createElement('canvas')
  canvas.width=640;canvas.height=320
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  return [[0,0,1],[-.58,0,1],[.58,0,1],[0,.003,1],[0,0,1.32],[0,0,1]].map(([angle,offset,width])=>{
   eye.userData.sight.set(offset,0,0,width)
   cam.position.set(Math.sin(angle),0,.019+Math.cos(angle));cam.lookAt(0,0,.019)
   r.render(sc,cam)
   ctx.drawImage(r.domElement,0,0)
   const data=ctx.getImageData(0,0,640,320).data
   const band=(size,stride,start)=>{
    const points=Array.from({length:size},(_,x)=>x).filter(x=>data[4*(start+x*stride)]<16)
    return {centre:(points[0]+points.at(-1)+1-size)/2,width:points.length}
   }
   return {x:band(460,1,160*640+90),y:band(200,640,60*640+320)}
  })
 },gpu)
 console.log({gpu},centres)
 assert.deepEqual(errors,[])
 const [front,left,right,turned,dark,again]=centres
 assert.deepEqual(front,again)
 assert(Math.abs(front.x.centre)<2&&front.x.width>285&&front.x.width<400)
 // Solve Snell's law in a horizontal section of the cap at each
 // pigment edge, then project onto the plane of the two-degree camera.
 const expected=angle=>{
  const edges=[-1,1].map(side=>{
   let x=0
   for(let i=0;i<12;i++){
    const view=Math.atan2(Math.sin(angle)-x,Math.cos(angle))
    const normal=Math.atan(x*.026/.042**2)
    const inward=normal+Math.asin(Math.sin(view-normal)/1.336)
    x=side*.084*121/512+Math.tan(inward)*Math.max(0,.005-.013*(x/.042)**2)
   }
   return x*Math.cos(angle)/(1-x*Math.sin(angle))*160/Math.tan(Math.PI/180)
  })
  return (edges[0]+edges[1])/2
 }
 assert(Math.abs(left.x.centre-expected(-.58))<1)
 assert(Math.abs(right.x.centre-expected(.58))<1)
 assert(Math.abs(left.x.centre+right.x.centre)<3)
 assert(turned.x.centre>20&&turned.x.centre<33)
 assert(dark.y.width>front.y.width*1.19&&dark.y.width<front.y.width*1.42)
}finally{await b.close()}
