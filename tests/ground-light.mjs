// Inspect the same lit footing from Follow at ticks 750, 790, 830 and from a low camera beside a hoofprint.
// Set GPU=1 for floodlights, FALLBACK=1 for missing scans or LOW=1 for Performance.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const gpu=process.env.GPU==='1'
const fallback=process.env.FALLBACK==='1'
const out=process.env.OUT||'../floors'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:406}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,330))})
 await p.route('**/grain.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 if(fallback)await p.route('**/footing/**',r=>r.fulfill({contentType:'image/jpeg',body:'unavailable'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'grain.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {schooling}=await import('/content/courses.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(location.search.includes('gpu')!==(view.backend==='WebGPU'))throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  window.course=(sand,night,site,low)=>{
   const c=visit(schooling,site,0,sand,night)
   trace.c=c
   const run=new Run(wasm,c,0,trace.help,0,0,trace)
   view.prepare(c,0,low,false,low)
   const floor=view.scene.getObjectByName('Competition surface'),patch=view.scene.getObjectByName('Pressed sand')
   if(sand&&floor.material!==patch.material)throw Error('Different patch material')
   let mark
   window.draw=async(t,close)=>{
    await new Promise(requestAnimationFrame)
    const {land}=view
    while(run.s[0]<t&&!run.finished)run.step(empty(),e=>{
     if(e.type!==1)return
     land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)
     if(e.tick>650&&!mark)mark=e
    })
    const s=run.s
    if(!close)view.draw(s,1/24,t/120,0,false,6.1,47,0,0,run.landingAt(s))
    else{
     if(!mark)throw Error('No print')
     const lens=new PerspectiveCamera(35,720/406,.035,1600)
     const theta=(close-3)*.15+.61
     lens.position.set(mark.u+.64*Math.sin(theta),.32,-mark.v+.64*Math.cos(theta))
     lens.lookAt(mark.u,0,-mark.v)
     view.actor.root.visible=false
     view.r.render(view.scene,lens)
     view.actor.root.visible=true
    }
    return canvas.toDataURL('image/jpeg',.97).split(',')[1]
   }
   const blades=view.scene.getObjectByName('Cut grass')
   return {scan:floor.material.userData.scan||null,floor:!!floor.material.colorNode,tips:!!blades?.material.normalNode}
  }
 })
 for(const sand of [false,true]){
  const site=0,night=gpu,low=process.env.LOW==='1'
  const name=sand?'sand':'grass'
  const node=await p.evaluate(args=>window.course(...args),[sand,night,site,low])
  console.log(name,node)
  assert.equal(node.floor,gpu)
  assert.equal(!!node.scan,!fallback)
  const count=low||fallback?0:3
  for(let i=0;i<=count;i++){
   const frame=await p.evaluate(args=>window.draw(...args),[750+40*Math.min(i,2),i===3?3:0])
   assert.deepEqual(errors,[])
   assert.ok(frame.length>16000)
   writeFileSync(out+'/'+name+i+'.jpg',Buffer.from(frame,'base64'))
  }
 }
}finally{await b.close()}
