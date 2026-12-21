// The three coloured targets sit entirely behind the camera. Moving
// the camera across a stationary pane should reveal the nearer target
// on each side of the farther one. An image-space lookup cannot see them.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const gpu=!!Number(process.env.GPU)
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:192,height:108}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/device lost|validation error/i.test(m.text()))errors.push(m.text().slice(0,1000))})
 await p.route('**/mirror.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'mirror.html?graphics='+(gpu?'gpu':'gl'))
 for(const clear of [false,true]){
  const data=await p.evaluate(async ([gpu,clear])=>{
   const {renderer}=await import('/web/render.ts')
   const {group,box,bake,canvasTexture,V}=await import('/web/mesh.ts')
   const {Scene}=await import('/tests/rig-lights.ts')
   const {PerspectiveCamera}=await import('/tests/film-camera.ts')
   const {traceGallery}=await import('/web/looking-glass.ts')
   const {pane,glazing}=await import('/web/glazing.ts')
   const canvas=document.querySelector('canvas')
   const {r,backend}=await renderer(canvas)
   if(gpu!==(backend==='WebGPU'))throw Error(backend)
   r.setSize(192,108)
   const sc=new Scene(),cam=new PerspectiveCamera(40,16/9,.04,1000)
   const sky=box(sc,0x16161b,0,9,0,1,1,1)
   sky.visible=false;sky.name='Cloud layer'
   const solid=ink=>canvasTexture(4,4,ctx=>{ctx.fillStyle=ink;ctx.fillRect(0,0,4,4)})
   sky.material.map=solid('#656565')
   const walls=group(sc)
   box(walls,0xff0000,0,2,9,18,5,.25)
   box(walls,0x00ff00,-2,2,5,2.4,5,.25)
   box(walls,0x0000ff,2,2,5,2.4,5,.25)
   bake(walls,true)
   walls.userData.galleryShell=true
   const room=group(sc)
   pane(room,0x112233,0,2,-.086,10,6,.13)
   glazing(sc,room,false,false,'Gallery glazing',clear)
   if(clear){
    room.removeFromParent()
    box(sc,0x454849,0,2,-2,12,8,.1).material.emissive.setHex(0x565656)
   }
   const window=sc.getObjectByName('Gallery glazing')
   window.material.map=solid('#000000')
   traceGallery(sc,{sun:V(.12,1,-1),night:false,late:false,soft:false},gpu?(await import('/web/gpu-glass.ts')).glassGPU:undefined)
   const buf=document.createElement('canvas')
   buf.width=192;buf.height=108
   const ctx=buf.getContext('2d',{willReadFrequently:true})
   const frames=[],samples=[]
   for(const x of [0,1.23,-1.23,0]){
    cam.position.set(x,2,3);cam.lookAt(0,2,0)
    await new Promise(requestAnimationFrame)
    r.render(sc,cam)
    ctx.drawImage(canvas,0,0)
    frames.push(buf.toDataURL())
    samples.push(Array.from(ctx.getImageData(96,54,1,1).data))
   }
   return {backend,clear,stats:sc.userData.glass,samples,same:frames[0]===frames[3]}
  },[gpu,clear])
  console.log(data)
  assert.deepEqual(errors,[])
  assert.ok(data.stats.depth>1&&data.same)
  for(const [i,colour] of data.samples.entries()){
   if(clear){
    const neutral=colour[(i+1)%3]
    assert.ok(neutral>45&&neutral<90)
    assert.ok(Math.abs(neutral-colour[(i+2)%3])<3)
    assert.ok(colour[i%3]>neutral+8)
    continue
   }
   assert.ok(colour[i%3]>68)
   assert.ok(colour[(i+1)%3]<5&&colour[(i+2)%3]<5)
  }
 }
}finally{await b.close()}
