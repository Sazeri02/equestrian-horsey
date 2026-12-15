// Compare a mounted approach with a close view of the actual floor and
// inserted hoof patches. Run on the previous version with OLD=1.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const leaves=process.env.LEAVES==='1'
const out=process.env.OUT||'../floors'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:406}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,330))})
 await p.route('**/grain.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'grain.html?graphics=gpu')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {schooling}=await import('/content/courses.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(view.backend!=='WebGPU')throw Error('Expected WebGPU')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  window.course=(sand,night,site,low)=>{
   const c=visit(schooling,site,0,sand,night)
   trace.c=c
   const run=new Run(wasm,c,0,trace.help,0,0,trace)
   view.prepare(c,0,low,false,true)
   const floor=view.scene.getObjectByName('Competition surface'),patch=view.scene.getObjectByName('Pressed sand')
   if(sand&&floor.material!==patch.material)throw Error('Different patch material')
   let mark
   window.draw=(t,close)=>{
    const {land}=view
    while(run.s[0]<t&&!run.finished)run.step(empty(),e=>{
     if(e.type!==1)return
     land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)
     if(e.tick>650)mark=e
    })
    const s=run.s
    if(!close)view.draw(s,1/24,t/120,0,false,6.1,47,0,0,run.landingAt(s))
    else{
     if(!mark)throw Error('No print')
     const lens=new PerspectiveCamera(39,720/406,.035,1600)
     lens.position.set(mark.u+.59,.35,-mark.v+.85)
     lens.lookAt(mark.u,0,-mark.v)
     view.actor.root.visible=false
     view.r.render(view.scene,lens)
     view.actor.root.visible=true
    }
    return canvas.toDataURL('image/jpeg',.97).split(',')[1]
   }
   const blades=view.scene.getObjectByName('Cut grass')
   return {floor:!!floor.material.colorNode,tips:!!blades?.material.normalNode}
  }
 })
 for(const [sand,night,site,low] of leaves?[[false,false,0,true],[false,false,1,false],[false,true,0,true]]:[[false,false,0,true],[true,false,0,true],[true,true,8,false],[false,false,1,false]]){
  const name=[site,sand?'sand':'grass',night?'night':'day'].join('-')
  const node=await p.evaluate(args=>window.course(...args),[sand,night,site,low])
  assert.equal(node.floor,leaves||!process.env.OLD)
  if(leaves)assert.equal(node.tips,!process.env.OLD)
  for(const [t,close] of [[520,false],[750,false],[750,true]]){
   const frame=await p.evaluate(args=>window.draw(...args),[t,close])
   assert.deepEqual(errors,[])
   assert.ok(frame.length>16000)
   writeFileSync(out+'/'+name+'-'+(close?'print':t)+'.jpg',Buffer.from(frame,'base64'))
  }
  console.log(name)
 }
}finally{await b.close()}
