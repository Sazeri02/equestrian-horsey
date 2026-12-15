// Compare the same pose with and without the outer layer of guard hairs.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../fibre'
mkdirSync(dir,{recursive:true})
const gpu=!!process.env.GPU
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'||/Failed to compile|device lost|Vertex attribute|validation error/i.test(m.text())){console.error(m.text());errors.push(m.text())}})
 await p.route('**/cover.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'cover.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
  const {visit}=await import('/content/circuit.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  window.setup=(mount,low)=>view.prepare(visit(schooling,0,mount,false),mount%3,false,true,true)
  window.shoot=(tick,cam,visible)=>{
   const x=null,hairs=view.actor.root.getObjectByName('Guard hairs')
   hairs.visible=visible
   run.seek(tick)
   const s=run.s.slice()
   if(x!==null){s[1]=x;s[2]=13;s[3]=1.57}
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   return {node:!!hairs.material.isNodeMaterial,png:canvas.toDataURL().split(',')[1]}
  }
 })
 assert.equal(await p.evaluate(()=>!!document.querySelector('canvas:not(#behind)').getContext('webgpu')),gpu)
 for(const mount of (process.env.MOUNTS||'0,3').split(',').map(Number)){
  await p.evaluate(m=>window.setup(m,false),mount)
  for(const [tick,cam] of [[748,5],[833,7],[748,3],[572,0]]){
   for(const visible of [true,false]){
    const {png,node}=await p.evaluate(args=>window.shoot(...args),[tick,cam,visible])
    assert.deepEqual(errors,[])
    if(!process.env.BASELINE)assert.equal(node,gpu)
    writeFileSync(dir+'/'+mount+'-'+cam+'-'+Number(visible)+'.png',Buffer.from(png,'base64'))
   }
  }
 }
}finally{await b.close()}
