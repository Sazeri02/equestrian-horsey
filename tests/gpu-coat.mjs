// Build the same node graph used in gameplay on both mesh densities.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:432,height:288}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,320))})
 await p.route('**/testcoat.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'testcoat.html?graphics=gpu')
 const result=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const c=document.querySelector('canvas'),view=await gameView(c),data=[]
  if(view.backend!=='WebGPU')throw Error('Expected WebGPU')
  const {Run}=await import('/web/run.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  for(const [mount,small,rich] of [[0,true,false],[3,false,false],[2,false,true]]){
   const course=visit(coursesAt(0)[3],0,mount,false)
   const sim=new Run(wasm,course,0,0)
   view.prepare(course,0,small,rich,true)
   const {actor,r,scene}=view,{horse,root,coatState}=actor
   actor.pose(sim.s)
   root.updateMatrixWorld(true)
   for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
   scene.background=new T.Color(0x93a7b3)
   const target=new T.Vector3(.5,1.34,.284).applyMatrix4(horse.matrixWorld)
   const cam=new T.PerspectiveCamera(38,1.5,.04,4)
   cam.position.copy(target).add(new T.Vector3(.13,.16,.63).applyQuaternion(root.quaternion))
   cam.lookAt(target)
   const frames=[]
   for(const sweat of [0,.76,0]){
    coatState.set(0,sweat,0)
    r.render(scene,cam)
    const output=document.createElement('canvas')
    output.width=c.width;output.height=c.height
    const ctx=output.getContext('2d')
    ctx.drawImage(c,0,0)
    const rgb=ctx.getImageData(0,0,c.width,c.height).data
    let sum=0
    for(let i=0;i<rgb.length;i+=4)sum+=rgb[i]+rgb[i+1]+rgb[i+2]
    frames.push(sum)
   }
   data.push({mount,node:!!horse.material.colorNode,bones:horse.skeleton.bones.length,frames})
  }
  return data
 })
 console.log(result,errors.slice(0,2))
 assert.deepEqual(errors,[])
 for(const row of result){
  assert.ok(row.node)
  assert.ok(row.frames[0]>row.frames[1])
  assert.equal(row.frames[0],row.frames[2])
 }
}finally{await b.close()}
