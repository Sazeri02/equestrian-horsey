// Exercise the live WebGPU scene and report which light constructor it uses.
// A development rebuild can provide a second DirectionalLight constructor.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const page=await browser.newPage({viewport:{width:680,height:384}}),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||/validation error|failed to compile|device lost/i.test(m.text()))errors.push(m.text())})
 await page.route('**/sun-link.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'sun-link.html?graphics=gpu')
 const result=await page.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
  const {T}=await import('/tests/lens-chart.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json()
  data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  view.prepare(schooling,0,true)
  const sun=view.land.key
  if(!sun.castShadow||sun.parent!==view.scene||!sun.isDirectionalLight)throw Error('Missing venue light')
  const targets=[]
  for(const tick of [566,694,1815,566]){
   run.seek(tick)
   const s=run.s
   view.draw(s,1/24,tick/120,0,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt(),run.lookAt())
   canvas.toDataURL('image/jpeg')
   targets.push(sun.target.position.toArray())
  }
  return {backend:view.backend,sameConstructor:sun instanceof T.DirectionalLight,targets}
 })
 console.log(result)
 assert.equal(result.backend,'WebGPU')
 assert.deepEqual(result.targets[0],result.targets[3])
 assert.notDeepEqual(result.targets[0],result.targets[2])
 assert.deepEqual(errors,[])
}finally{await browser.close()}
