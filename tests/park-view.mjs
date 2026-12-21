// Check an abrupt turn and a replay seek with the real instance buffers.
// Compare every pixel with an uncropped copy of the same moving trees.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const gpu=process.env.GPU==='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:512,height:288}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/device lost|validation error/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/park.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'park.html?graphics='+(gpu?'gpu':'gl'))
 const report=await p.evaluate(async gpu=>{
  const {renderer}=await import('/web/render.ts')
  const {park,loadLeaves}=await import('/tests/nursery.ts')
  await loadLeaves()
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas')
  const {r,backend}=await renderer(canvas)
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  r.setSize(512,288,false)
  const cam=new T.PerspectiveCamera(47,16/9,.04,1800)
  const make=all=>{
   const sc=new T.Scene()
   sc.background=new T.Color(0xd5e2ff)
   const prior=sc.onBeforeRender
   const update=park(sc,0,false,false)
   if(all)sc.onBeforeRender=prior
   return async tick=>{
    await new Promise(requestAnimationFrame)
    update(Float32Array.of(tick))
    r.info.reset()
    r.render(sc,cam)
    return [canvas.toDataURL(),r.info.render.triangles,sc.children.reduce((n,t)=>n+t.count,0)]
   }
  }
  const selected=make(false),reference=make(true),log=[]
  cam.position.set(0,5,0)
  for(const [tick,x,y,z] of [[604,0,4,-70],[665,0,4,70],[690,1,85,0],[604,0,4,-70],[604,0,4,-70],[325,55,3,0],[695,0,4,70],[604,0,4,-70]]){
   cam.lookAt(x,y,z)
   const [a,n,v]=await selected(tick),[b,m,w]=await reference(tick)
   log.push({tick,visible:v,total:w,selected:n,all:m,same:a===b,bytes:a.length})
  }
  r.dispose()
  return log
 },gpu)
 console.table(report)
 assert.deepEqual(errors,[])
 assert.ok(report.every(t=>t.same&&t.selected<t.all))
 assert.deepEqual(report[0],report[3])
 assert.deepEqual(report[0],report[7])
 assert.ok(report[2].visible===0&&report[0].visible>0&&report[1].visible>0)
 assert.ok(report[0].bytes>report[2].bytes+500)
}finally{await b.close()}
