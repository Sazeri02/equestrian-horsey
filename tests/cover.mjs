// Capture the same in-game poses in full light, on the canopy edge and
// under cover. Isolate the lighting by translating an otherwise fixed pose.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../cover'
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
  window.setup=(mount,low)=>view.prepare(visit(schooling,0,mount,false),mount%3,low,!low)
  window.shoot=(tick,cam,x)=>{
   run.seek(tick)
   const s=run.s.slice()
   if(x!==null){s[1]=x;s[2]=13;s[3]=1.57}
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const h=view.actor.horse,fluff=view.actor.root.getObjectByName('Guard hairs')
   return {tick,cam,x:s[1],z:-s[2],bones:h.skeleton.bones.length,body:h.geometry.attributes.position.count,coat:fluff?.geometry.attributes.position.count??0,triangles:h.geometry.index.count/3,mask:s[15],jpg:canvas.toDataURL('image/jpeg',.97).split(',')[1]}
  }
 })
 assert.equal(await p.evaluate(()=>!!document.querySelector('canvas:not(#behind)').getContext('webgpu')),gpu)
 const results=[]
 for(const mount of (process.env.MOUNTS||'0,3').split(',').map(Number)){
  await p.evaluate(([m,low])=>window.setup(m,low),[mount,!!process.env.LOW])
  const shots=mount===0?[[748,8],[0,8],[748,5],[833,7],[875,5],[748,3,26],[748,3,34.9],[748,3,39]]:[[748,5],[748,3,26],[748,3,34.9],[748,3,39],[833,3],[875,3]]
  if(process.env.EDGE){
   shots.length=0
   for(const x of [26,32,33,34,35,36,37,39])shots.push([748,3,x])
  }
  for(const [tick,cam,x=null] of shots){
   const name=[mount,tick,cam,x??'ride'].join('-')
   if(process.env.FEW&&!process.env.FEW.split(',').includes(name))continue
   const {jpg,...info}=await p.evaluate(args=>window.shoot(...args),[tick,cam,x])
   assert.deepEqual(errors,[])
   assert.equal(info.bones,process.env.LOW?21:205)
   assert.equal(info.coat,process.env.LOW?0:24999)
   writeFileSync(dir+'/'+name+'.jpg',Buffer.from(jpg,'base64'))
   results.push({name,...info});console.log(name,info.coat)
  }
 }
 writeFileSync(dir+'/measure.json',JSON.stringify(results))
}finally{await b.close()}
