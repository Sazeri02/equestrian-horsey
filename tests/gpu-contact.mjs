// Isolate depth shading from antialiasing and the colours of the venue.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text())){errors.push(m.text());console.error(m.text())}})
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const results=await page.evaluate(async()=>{
  const {T}=await import('/tests/lens-chart.ts')
  const {lens}=await import('/web/gpu-lens.ts')
  const r=new T.WebGPURenderer({antialias:true}),scene=new T.Scene(),eye=new T.PerspectiveCamera(39,1.5,.04,1800)
  const mat=new T.MeshBasicMaterial({color:0xababab,side:T.DoubleSide})
  const plane=new T.Mesh(new T.PlaneGeometry(50,50),mat)
  plane.rotation.x=-Math.PI/2
  const block=new T.Mesh(new T.BoxGeometry(.5,.5,.5),mat)
  block.position.y=.25
  scene.background=new T.Color(0xababab)
  scene.add(plane,block)
  eye.position.set(.68,.9,1.45);eye.lookAt(0,.23,0)
  await r.init()
  if(!r.backend.isWebGPUBackend)throw Error('Missing WebGPU adapter')
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
  const results=[]
  for(const offset of [-.09,.12]){
   const pass=lens(r,scene,eye)
   for(const w of [384,576,384]){
    const h=w*2/3
    r.setSize(w,h);canvas.width=w;canvas.height=h
    eye.setViewOffset(w,h,offset*w,offset*h,w,h)
    function capture(visible){
     block.visible=visible;pass.render(0)
     ctx.drawImage(r.domElement,0,0)
     return ctx.getImageData(0,0,w,h).data
    }
    const clear=capture(false),hit=capture(true)
    eye.near=.32;eye.updateProjectionMatrix();capture(false)
    eye.near=.04;eye.updateProjectionMatrix()
    const repeat=capture(true)
    let inside=0,flat=0,shadow=0,peak=0,changed=0
    for(let j=0;j<h*w*4;j+=4){
     if((j/4)%w>1&&(j/4)%w<w-2&&j/4>2*w&&j/4<(h-2)*w)inside=Math.max(inside,Math.abs(clear[j]-171))
     flat=Math.max(flat,Math.abs(clear[j]-171))
     peak=Math.max(peak,clear[j]-hit[j])
     if(clear[j]-hit[j]>7)shadow++
     if(hit[j]!==repeat[j])changed++
    }
    results.push({offset,w,inside,flat,shadow,peak,changed})
   }
   pass.dispose()
  }
  r.dispose()
  return results
 })
 console.table(results)
 assert.deepEqual(errors,[])
 for(const m of results)assert(m.flat<=1&&m.shadow>50&&m.peak>=16&&m.changed===0)
}finally{await browser.close()}
