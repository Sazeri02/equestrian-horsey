// Inspect the near edge, the lip of the bank and the view into the sun.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../nursery'
mkdirSync(out,{recursive:true})
const gpu=process.env.GPU==='1'
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:1152,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/device lost|validation error/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/garden.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'garden.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ([gpu,low,fallback])=>{
  const {renderer}=await import('/web/render.ts')
  const {park,groves,loadLeaves}=await import('/tests/nursery.ts')
  if(!fallback)await loadLeaves()
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas')
  const {r,backend}=await renderer(canvas)
  if((backend==='WebGPU')!==gpu)throw Error(backend)
  r.setSize(1152,540,false)
  window.shoot=async site=>{
   const s=new T.Scene()
   s.background=new T.Color(0xa4c5e4)
   s.fog=new T.FogExp2(0xdde4e5,.0026)
   const start=performance.now()
   const update=site===11?groves(s,low):park(s,site===10?0:site,low,site===7,site===10)
   const ms=performance.now()-start
   // The trunk shares the leaf material. Test every root vertex against
   // the actual image, including the two by two filter footprint.
   let roots=0
   const check=document.createElement('canvas')
   const ctx=check.getContext('2d',{willReadFrequently:true})
   for(const o of s.children){
    if(!/^(Park ·|Attica )/.test(o.name)||o.name.includes('scrub'))continue
    const map=o.material.map
    if(!fallback&&map.name!=='Sun through foliage')throw Error('Missing leaf atlas')
    const {position,uv}=o.geometry.attributes
    if(!roots){
     check.width=map.image.width;check.height=map.image.height
     ctx.drawImage(map.image,0,0)
    }
    for(let i=0;i<position.count;i++)if(position.getY(i)<-.067&&Math.hypot(position.getX(i),position.getZ(i))<.13){
     const x=uv.getX(i)*check.width,y=(1-uv.getY(i))*check.height
     if(x<.5||y<.5)throw Error('Unpadded bark sample')
     const patch=ctx.getImageData(Math.floor(x-.5),Math.floor(y-.5),2,2).data
     if(patch.some(q=>q<240))throw Error('Transparent bark on '+o.name)
     roots++
    }
   }
   if(!roots)throw Error('No trunk found')
   const cam=new T.PerspectiveCamera(16,1152/540,.05,500)
   const frames=[]
   for(const [x,y,z,a,b,c] of site===11?[[0,1.5,0,44,3,-52],[0,1.5,0,-47,3,-62]]:site===10?[[0,1.6,-30,-68,5,-97],[8,2,0,52,4,94]]:[[24,6,18,54,10,78],[35,9,-40,53,8,-71],[13,3,12,-61,9,-70]]){
    await new Promise(requestAnimationFrame)
    update(Float32Array.of(665,0,0))
    cam.position.set(x,y,z);cam.lookAt(a,b,c)
    r.info.reset()
    r.render(s,cam)
    frames.push({jpg:canvas.toDataURL('image/jpeg',.97).split(',')[1],triangles:r.info.render.triangles})
   }
   for(const o of s.children){
    o.geometry.dispose()
    o.material.map?.dispose()
    o.material.dispose()
    o.dispose?.()
   }
   return {ms,frames}
  }
 },[gpu,process.env.LOW==='1',process.env.FALLBACK==='1'])
 for(const site of (process.env.SITES||'0,4,2,7').split(',').map(Number)){
  const {ms,frames}=await p.evaluate(site=>window.shoot(site),site)
  console.log({site,ms,triangles:frames.map(o=>o.triangles)})
  frames.forEach(({jpg},i)=>writeFileSync(out+'/'+site+'-'+i+'.jpg',Buffer.from(jpg,'base64')))
  assert.deepEqual(errors,[])
 }
}finally{await b.close()}
