// Two depths of high-contrast detail. A foreground edge must not cast a
// coloured halo over the background, even when changing camera or size.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text())){errors.push(m.text());console.error(m.text())}})
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const {rows,samples}=await page.evaluate(async()=>{
  const {T,screenCoordinate,vec3,step}=await import('/tests/lens-chart.ts')
  const {lens}=await import('/web/gpu-lens.ts')
  const r=new T.WebGPURenderer({antialias:true}),world=new T.Scene(),eye=new T.PerspectiveCamera(23,1,.04,1800)
  await r.init()
  if(!r.backend.isWebGPUBackend)throw Error('Missing WebGPU adapter')
  const plane=new T.PlaneGeometry(1,1)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
  function panel(distance,side){
   const mat=new T.MeshBasicNodeMaterial()
   const c=step(1,screenCoordinate.x.mod(2)).mul(.48).add(.042)
   mat.colorNode=side<0?vec3(c,0,0):vec3(c)
   const mesh=new T.Mesh(plane,mat)
   mesh.position.set(side*distance/2,0,-distance);mesh.scale.setScalar(distance);world.add(mesh)
  }
  panel(1,-1);panel(24,1)
  const rows=[]
  for(const light of [true,false]){
   const pass=lens(r,world,eye,light)
   for(const portrait of light?[false]:[true,false,true]){
    for(const h of [256,448,256]){
     const w=h*1.5
     r.setSize(w,h);canvas.width=w;canvas.height=h
     eye.setViewOffset(w,h,0,.1*h,w,h)
     function take(focus){
      if(focus)pass.render(focus,portrait?undefined:new T.Vector2(2.1,.091))
      else r.render(world,eye)
      ctx.drawImage(r.domElement,0,0)
      return ctx.getImageData(0,0,w,h).data
     }
     const off=take(0),on=take(1.04),again=take(),repeat=take(1.04)
     let foreground=0,difference=0,bleed=0,contrast=0,remaining=0
     for(let y=8;y<h-8;y++)for(let x=5;x<w-5;x++){
      const i=4*(y*w+x)
      if(x<w/2)foreground=Math.max(foreground,Math.abs(on[i]-off[i]))
      if(x>=w/2+1)bleed=Math.max(bleed,Math.abs(on[i]-on[i+1]))
      if(x===w-12){
       contrast+=Math.abs(off[i]-off[i+4])
       remaining+=Math.abs(on[i]-on[i+4])
      }
      difference=Math.max(difference,Math.abs(again[i]-off[i]),Math.abs(repeat[i]-on[i]))
     }
     rows.push({light,portrait,h,foreground,difference,bleed,ratio:remaining/contrast})
    }
   }
   pass.dispose()
  }
  const pass=lens(r,world,eye)
  // Point the same three live lenses at a uniform radiance chart.
  // Read back sRGB after the final output conversion.
  world.clear()
  const mat=new T.MeshBasicNodeMaterial()
  const patch=new T.Mesh(plane,mat)
  patch.position.z=-1
  world.add(patch)
  const samples=[]
  for(const peak of [0,.25,.59,.77,1,1.3,2,4,16]){
   mat.color.setRGB(peak,peak*.71,peak*.36)
   for(const mode of ['ride','pan','portrait']){
    pass.render(mode==='portrait'?1:0,mode==='pan'?new T.Vector2(2.1,.091):undefined)
    ctx.drawImage(r.domElement,0,0)
    const pixel=ctx.getImageData(60,60,1,1).data
    samples.push({peak,mode,rgb:[...pixel.slice(0,3)]})
   }
  }
  patch.material.dispose()
  plane.dispose()
  pass.dispose()
  r.dispose()
  return {rows,samples}
 })
 console.table(samples.filter(s=>s.mode==='ride'))
 assert.equal(samples.length,27)
 for(const {peak,mode,rgb} of samples){
  const delta=Math.max(0,peak-.59)
  const white=peak-delta+delta/Math.hypot(1,delta/.41)
  const expected=[1,.71,.36].map(scale=>{
   const c=white*(1+(scale-1)/(1+.20*(peak-white)))
   return Math.round(255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055))
  })
  for(let i=0;i<3;i++)assert(Math.abs(rgb[i]-expected[i])<=1,JSON.stringify({peak,mode,rgb,expected}))
 }
 console.table(rows)
 assert.deepEqual(errors,[])
 for(const a of rows)assert(a.foreground===0&&a.difference===0&&a.bleed<=1&&a.ratio<.5)
}finally{await browser.close()}
