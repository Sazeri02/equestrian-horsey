import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder=process.env.OUT||'../gate'
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:420,height:480}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/gate.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'gate.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json()
  data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  const camera=new T.PerspectiveCamera(28,420/480,.04,1800)
  window.photo=(tick,low)=>{
   view.prepare(schooling,0,low);run.seek(tick)
   const s=run.s
   view.land.update(s,3)
   view.actor.pose(s,tick/120)
   const point=view.scene.getObjectByName('Gate steward').getWorldPosition(new T.Vector3())
   point.y=1;point.x-=.18
   camera.position.copy(point).add(new T.Vector3(-1.35,.32,-4.2))
   camera.lookAt(point)
   view.r.render(view.scene,camera)
   return canvas.toDataURL('image/jpeg',.96).split(',')[1]
  }
 })
 for(const low of [true,false]){
  let first
  for(const tick of [0,60,104,172,245,0]){
   const jpg=await p.evaluate(a=>window.photo(...a),[tick,low])
   if(!tick&&first)assert.ok(first===jpg)
   if(!tick)first=jpg
   writeFileSync(folder+'/'+(low?'low':'full')+tick+'.jpg',Buffer.from(jpg,'base64'))
   console.log(low,tick)
  }
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
