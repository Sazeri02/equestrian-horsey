// Inspect the daylight rail in Athens and Rome on the actual competition surface.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const gpu=!!process.env.GPU
const out=process.env.OUT||'../release'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:406}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,330))})
 await p.route('**/grain.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'grain.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async(gpu)=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')

  const {visit,coursesAt}=await import('/content/circuit.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(view.backend!==(gpu?'WebGPU':'WebGL 2'))throw Error('Backend mismatch')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  window.shot=(site,frame)=>{
   if(frame===0){
    const c=visit(coursesAt(site)[3],site,0,site===4)
    const run=new Run(wasm,c,0,0)
    view.prepare(c,0,true,false,true)
    view.draw(run.s,1/24,0,0)
   }
   const side=site===0?1:-1
   const lens=new PerspectiveCamera(47,720/406,.035,1600)
   if(frame===0){
    lens.position.set(side*40,1.59,53)
    lens.lookAt(side*44,1.18,46)
   }else if(frame===1){
    lens.position.set(side*42.6,1.6,52)
    lens.lookAt(side*44.4,.41,49.3)
   }else{
    lens.position.set(side*42.8,5,54)
    lens.lookAt(side*44,.15,53.8)
   }
   view.r.render(view.scene,lens)
   return canvas.toDataURL('image/jpeg',.97).split(',')[1]
  }
 },gpu)
 for(const site of [0,4])for(let n=0;n<3;n++){
  const data=await p.evaluate(args=>window.shot(...args),[site,n])
  assert.deepEqual(errors,[])
  assert.ok(data.length>16000)
  writeFileSync(out+'/'+site+'-'+n+'.jpg',Buffer.from(data,'base64'))
 }
}finally{await b.close()}
