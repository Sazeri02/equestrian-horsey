// Render a neutral floor next to a saturated jump filler. A red panel
// should return red to the floor, blue should return blue, and a distant
// coplanar patch should be unchanged. Exercise both depth conventions.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text())})
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 const rows=[]
 for(const gpu of [false,true]){
  const {photo,...result}=await p.evaluate(async gpu=>{
   const T=gpu?(await import('/tests/lens-chart.ts')).T:await import('/node_modules/three/build/three.module.js')
   const r=gpu?new T.WebGPURenderer({antialias:true}):new T.WebGLRenderer({antialias:true})
   if(gpu){
    await r.init()
    if(!r.backend.isWebGPUBackend)throw Error('Missing WebGPU adapter')
   }
   const w=448,h=280,eye=new T.PerspectiveCamera(46,w/h,.04,1800),scene=new T.Scene()
   eye.position.set(0,1.56,2.44);eye.lookAt(0,.11,0)
   const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshBasicMaterial({color:0xb0b0b0}))
   floor.rotation.x=-Math.PI/2
   const panel=new T.Mesh(new T.BoxGeometry(1.6,1,.18),new T.MeshBasicMaterial({color:0xff0000}))
   panel.position.set(0,.5,-.09);scene.add(floor,panel)
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
   canvas.width=w;canvas.height=h;r.setSize(w,h)
   const post=gpu?(await import('/web/gpu-lens.ts')).lens(r,scene,eye):(await import('/web/resolve.ts')).edgePass(r,true,false)
   function draw(color){
    panel.visible=color!==0
    panel.material.color.setHex(color)
    if(gpu)post.render(0)
    else post(scene,eye)
    ctx.drawImage(r.domElement,0,0)
    return ctx.getImageData(0,0,w,h).data
   }
   const clear=draw(0),red=draw(0xff0000),blue=draw(0x0000ff),repeat=draw(0xff0000)
   let peak=0,spill=0,tint=0,disagree=0,even=0
   for(let i=0;i<red.length;i+=4){
    const x=i/4%w,y=Math.floor(i/4/w)
    if(red[i]!==repeat[i]||red[i+2]!==repeat[i+2])disagree++
    if(y>3)even=Math.max(even,Math.abs(clear[i]-176))
    if(x<86||x>w-86||y<156)continue
    const transfer=Math.min(red[i]-red[i+2],blue[i+2]-blue[i])
    if(y<215){
     if(transfer>1)tint++
     peak=Math.max(peak,transfer)
    }
    if(y>252)spill=Math.max(spill,transfer)
   }
   const photo=canvas.toDataURL().split(',')[1]
   post.dispose();r.dispose()
   return {gpu,peak,spill,tint,disagree,even,photo}
  },gpu)
  if(process.env.OUT){
   mkdirSync(process.env.OUT,{recursive:true})
   writeFileSync(process.env.OUT+'/'+(gpu?'webgpu':'webgl')+'.png',Buffer.from(photo,'base64'))
  }
  rows.push(result)
  console.log(result)
 }
 assert.deepEqual(errors,[])
 for(const row of rows){
  assert.ok(row.peak>=5&&row.tint>150)
  assert.ok(row.even<=1&&row.spill<=1)
  assert.equal(row.disagree,0)
 }
}finally{await browser.close()}
