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
   const {Standard:T,T:G}=await import('/tests/lens-chart.ts')
   const {box,bake}=await import('/web/mesh.ts')
   const {galleryBounce}=await import('/web/gallery-bounce.ts')
   const r=gpu?new G.WebGPURenderer():new T.WebGLRenderer()
   if(gpu){
    await r.init()
    r.highPrecision=true
    if(!r.backend.isWebGPUBackend)throw Error('Missing WebGPU adapter')
   }
   // Walls are behind the camera on each pass, and are never drawn.
   const walls=new T.Group()
   box(walls,0xff0808,0,5,4,26,14,.6)
   box(walls,0x0808ff,0,5,-4,26,14,.6)
   bake(walls,true)
   const {indirect:map}=galleryBounce([walls],{site:0,sand:false,night:false,low:false,late:false,soft:false,sun:new T.Vector3(0,1,0),cover:()=>1},()=>1)
   const eye=new T.PerspectiveCamera(48,1,.02,20),scene=new T.Scene(),root=new T.Group()
   scene.add(root,new T.AmbientLight(0xffffff,1.5))
   const ambient=scene.children[1]
   const key=new T.DirectionalLight(0xffffff,1.5)
   key.position.set(0,0,5);scene.add(key)
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
   canvas.width=canvas.height=64;r.setSize(64,64)
   for(const [i,C] of [T.MeshStandardMaterial,T.MeshLambertMaterial].entries()){
    const mesh=new T.Mesh(new T.PlaneGeometry(.7,1.2),new C({color:0xcccccc}))
    mesh.position.x=i*.72-.36;root.add(mesh)
   }
   const restore=gpu?(await import('/web/gpu-riding-light.ts')).receiveGPU(r,root,map):(await import('/web/riding-light.ts')).receiveLight(root,map)
   function frame(x,side=1,direct=false){
    ambient.visible=!direct
    key.visible=direct
    root.position.set(x,2,0);root.rotation.y=side===1?0:Math.PI
    eye.position.set(x,2,2*side);eye.lookAt(x,2,0)
    r.render(scene,eye)
    ctx.drawImage(r.domElement,0,0)
    return [19,45].map(i=>Array.from(ctx.getImageData(i,32,1,1).data.slice(0,3)))
   }
   const result={gpu,red:frame(0),blue:frame(0,-1),clear:frame(40),again:frame(0),key:frame(0,1,true),keyClear:frame(40,1,true)}
   restore();map.dispose();r.dispose()
   return result
  },gpu)
  console.log(JSON.stringify(report),errors.slice(0,2))
  rows.push(report)
  assert.deepEqual(errors,[])
  assert.deepEqual(report.red,report.again)
  assert.deepEqual(report.key,report.keyClear)
  for(const [r,g,b] of report.red)assert.ok(r>g+5&&r>b+5)
  for(const [r,g,b] of report.blue)assert.ok(b>r+5&&b>g+5)
  for(const [r,g,b] of report.clear)assert.ok(r>70&&r===g&&r===b)
 }
 if(rows.length===2)for(const k of ['red','blue','clear','key'])
  rows[0][k].flat().forEach((v,i)=>assert.ok(Math.abs(v-rows[1][k].flat()[i])<=2))
}finally{await browser.close()}
