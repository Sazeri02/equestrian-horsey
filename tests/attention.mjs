// Keep the camera fixed. Only the spectator shader sees the rider move.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const gpu=!!process.env.GPU
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost|failed to compile/i.test(m.text()))errors.push(m.text())})
 await p.route('**/watch.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'watch.html')
 const result=await p.evaluate(async gpu=>{
  // Exercise the dynamic GPU adapter with a fresh terrace module, as
  // happens after Vite reloads one of the crowd source files.
  const {terraces}=await import('/web/terrace.ts?stand-test')
  const {schooling}=await import('/content/courses.ts')
  const T=await import('/tests/audience-camera.ts')
  const canvas=document.querySelector('canvas')
  const r=gpu?await new (await import('/tests/crowd-camera.ts')).WebGPURenderer({canvas}):new T.WebGLRenderer({canvas})
  if(gpu){
   await r.init()
   if(!r.backend.isWebGPUBackend)throw Error('Missing WebGPU')
  }
  const copy=document.createElement('canvas')
  copy.width=768;copy.height=256
  const ctx=copy.getContext('2d',{willReadFrequently:true})
  r.setSize(768,256)
  const lens=new T.PerspectiveCamera(19,3,.1,40)
  lens.position.set(0,.88,6)
  const out=[]
  for(const low of [true,false]){
   const scene=new T.Scene()
   scene.add(new T.HemisphereLight(0xffffff,0xddd7ca,3))
   const people=Array.from({length:8},(_,i)=>({x:(i-3.5)*.66,y:0,z:0,yaw:0,size:1,width:1,kind:i,
    shirt:i%3,phase:i*.75,lean:.08,shade:1,row:7,team:i===5?0:undefined}))
   const update=terraces(scene,schooling,low,[{x:0,z:0,people}])
   if(gpu)(await import('/web/gpu-terrace.ts')).followPair(scene)
   const tier=scene.getObjectByName('Tier rear')
   if(gpu&&!tier.material.isNodeMaterial)throw Error('Missing spectator node material')
   const g=tier.geometry
   const {attention:a,position:v}=g.attributes
   if(a.count!==v.count)throw Error('Incomplete pivot data')
   for(let i=0;i<a.count;i++){
    if(a.getW(i)>0&&v.getY(i)<1.0)throw Error('Moving clothes or arm')
    if(Math.abs(a.getX(i))>.82||Math.abs(a.getY(i))>.82)throw Error('Pivot out of range')
   }
   const s=new Float32Array(256)
   function sample(t,x){
    s[0]=t;s[1]=x;s[2]=-13
    update(s);r.render(scene,lens)
    ctx.clearRect(0,0,768,256)
    ctx.drawImage(canvas,0,0)
    return ctx.getImageData(0,0,768,256).data
   }
   const left=sample(720,-23),right=sample(720,23),idle=sample(970,23),again=sample(720,-23)
   function difference(x,y,rows=256){
    let n=0
    for(let i=(256-rows)*768*4;i<256*768*4;i+=4){
     if(x[i]!==y[i]||x[i+1]!==y[i+1]||x[i+2]!==y[i+2])n++
    }
    return n
   }
   out.push({low,vertices:v.count,turn:difference(left,right),idle:difference(right,idle),lap:difference(left,right,135),rewind:difference(left,again)})
  }
  return out
 },gpu)
 console.log(result)
 assert.deepEqual(errors,[])
 for(const t of result){
  assert.ok(t.turn>1000&&t.idle>100)
  assert.equal(t.lap,0)
  assert.equal(t.rewind,0)
 }
}finally{await b.close()}
