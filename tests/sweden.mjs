// Development-server captures of the spectator banks, press lane and mounted view.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../swedish-shots'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:405}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics='+(process.env.GPU?'gpu':'gl')+'')
 await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(location.search.includes("gpu")!==(view.backend==="WebGPU"))throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rounds=[await (await fetch('/tests/traces/contact.json')).json()]
  const T=await import('/node_modules/three/build/three.module.js')
  let run,mid
  window.prepare=night=>{
   mid=undefined
   const c={...schooling,night},data=structuredClone(rounds[0])
   data.c=c
   run=new Run(wasm,c,0,data.help,0,0,data)
   view.prepare(c,0,!rich,rich,true)
  }
  window.frame=async(tick,side)=>{await new Promise(requestAnimationFrame);
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.r.info.reset()
   view.draw(s,1/120,s[0]/120,side>=10?3:side,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.travelAt())
   if(side>=10){
    const camera=new T.PerspectiveCamera(18,16/9,.05,1800)
    const flags=view.scene.getObjectByName('Hand flags')
    const pts=flags.geometry.attributes.position
    if(flags.userData.banners!==3)throw Error('No Swedish flag')
    const idx=pts.count-48*30*4
    const a=new T.Vector3().fromBufferAttribute(pts,idx)
    const b=new T.Vector3().fromBufferAttribute(pts,idx+47*30*4+1)
    mid??=a.clone().lerp(b,.5)
    camera.position.copy(mid).add(new T.Vector3(-8.2,-.48,-1.82))
    camera.lookAt(mid.x,mid.y-.38,mid.z)
    if(tick!==s[0])throw Error('Tick '+s[0])
    view.r.render(view.scene,camera)
   }
   return {tick,side,score:run.score,source:s[66],yaw:s[3],calls:view.r.info.render.drawCalls??view.r.info.render.calls,tri:view.r.info.render.triangles,jpeg:canvas.toDataURL('image/jpeg',.96)}
  }
 },rich)
 for(const night of [!process.env.DAY]){
  await p.evaluate(n=>window.prepare(n),night)
  const results=[]
  for(const [tick,side] of Array.from({length:Number(process.env.COUNT||14)},(_,i)=>[Number(process.env.START||5500)+i*12,11])){
   const {jpeg,...info}=await p.evaluate(([t,s])=>window.frame(t,s),[tick,side])
   writeFileSync(root+'/'+tick+'-'+side+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'))
   results.push(info)
  }
  writeFileSync(root+'/draw.json',JSON.stringify(results))
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
