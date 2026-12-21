// A small HDR emitter over a dark background. Follow a resize and
// a change of brightness without losing the sharp base or red halo.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text())})
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 const rows=[]
 for(const gpu of process.env.GL?[false]:process.env.GPU?[true]:[false,true]){
  const report=await p.evaluate(async gpu=>{
   const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
   const r=gpu?new T.WebGPURenderer({antialias:true}):new T.WebGLRenderer({antialias:true})
   if(gpu){
    await r.init()
    if(!r.backend.isWebGPUBackend)throw Error('Missing WebGPU adapter')
   }
   const eye=new T.PerspectiveCamera(60,1,.02,1200),scene=new T.Scene()
   scene.background=new T.Color().setRGB(.01,.01,.01)
   const panel=new T.Mesh(new T.PlaneGeometry(.12,.12),new T.MeshBasicMaterial())
   panel.position.z=-1
   scene.add(panel)
   let draws=0
   panel.onBeforeRender=()=>{draws++}
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
   const post=gpu?(await import('/web/gpu-lens.ts')).lens(r,scene,eye):(await import('/web/resolve.ts')).edgePass(r,true,false)
   function frame(peak,w=213,h=137){
    if(w!==r.domElement.width||h!==r.domElement.height){
     r.setSize(w,h);canvas.width=w;canvas.height=h
     eye.aspect=w/h;eye.updateProjectionMatrix()
    }
    panel.material.color.setRGB(peak,peak*.48,peak*.1)
    if(gpu)post.render(0)
    else post(scene,eye)
    ctx.drawImage(r.domElement,0,0)
    return ctx.getImageData(0,0,w,h).data
   }
   const white=frame(.98),bright=frame(9),off=frame(.98)
   const smaller=frame(9,158,114),again=frame(9)
   panel.position.y=.26
   const high=frame(9)
   const shifted=[47,90].map(y=>high[4*(213*y+106)])
   const sample=(data,w,h,x)=>Array.from(data.slice(4*(Math.floor(h/2)*w+Math.floor(w/2)+x),4*(Math.floor(h/2)*w+Math.floor(w/2)+x)+3))
   const ramp=data=>[0,11,17,25,47].map(x=>sample(data,213,137,x))
   const eq=(a,b)=>a.every((x,i)=>x===b[i])
   post.dispose();r.dispose()
   return {gpu,draws,shifted,cool:ramp(white),hot:ramp(bright),small:sample(smaller,158,114,10),reset:eq(white,off)&&eq(bright,again)}
  },gpu)
  console.log(JSON.stringify(report))
  assert.deepEqual(errors,[])
  assert.equal(report.draws,6)
  assert(report.shifted[0]>50&&report.shifted[1]<28)
  assert(report.reset)
  assert(report.cool.slice(1).flat().every(c=>Math.abs(c-25)<=2))
  const [,inner,middle,outer,far]=report.hot
  assert(inner[0]>inner[1]&&inner[1]>inner[2])
  assert(inner[0]>middle[0]&&middle[0]>outer[0]&&outer[0]>far[0])
  assert(Math.abs(far[0]-25)<=2&&report.small[0]>40)
  rows.push(report)
 }
 if(rows.length===2)assert(rows[0].hot.flat().every((c,i)=>Math.abs(c-rows[1].hot.flat()[i])<=3))
}finally{await browser.close()}
