// Development-server captures of the spectator banks, press lane and mounted view.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../press-shots'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics=gl')
 await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rounds=await (await fetch('/rounds.json')).json()
  const T=await import('/node_modules/three/build/three.module.js')
  let run
  window.prepare=night=>{
   const c={...schooling,night},data=structuredClone(rounds[0])
   data.c=c;data.version=14
   run=new Run(wasm,c,0,data.help,0,0,data)
   view.prepare(c,0,!rich,rich)
  }
  window.frame=(tick,side)=>{
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.draw(s,1/120,s[0]/120,2,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   if(side){
    const lens=new T.PerspectiveCamera(side===3?19:29,16/9,.05,1800)
    if(side===1){lens.position.set(-37,1.7,4);lens.lookAt(-47,2.1,0)}
    if(side===2){lens.position.set(35,2.7,10);lens.lookAt(48,3.2,0)}
    if(side===3){lens.position.set(38,4.8,20);lens.lookAt(56,6.25,21)}
    view.r.render(view.scene,lens)
   }
   const flags=view.scene.getObjectByName('Hand flags'),cam=view.scene.getObjectByName('Long lens')
   let hash=2166136261
   if(flags)for(const v of flags.geometry.attributes.position.array){
    if(!Number.isFinite(v))throw Error('non-finite flag')
    hash=Math.imul(hash^Math.round(v*10000),16777619)
   }
   return {jpeg:canvas.toDataURL('image/jpeg',.96),hash,angle:cam?.rotation.y,flags:flags?.userData.count}
  }
 },rich)
 for(const night of [false,true]){
  await p.evaluate(n=>window.prepare(n),night)
  const results=[]
  for(const [tick,side] of [[870,1],[1250,2],[870,3],[870,0]]){
   const {jpeg,...info}=await p.evaluate(([t,s])=>window.frame(t,s),[tick,side])
   writeFileSync(root+'/'+(night?'night':'day')+side+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'))
   results.push(info)
  }
  console.log({night,results})
  {
   assert.ok(results[0].flags>=12)
   assert.notEqual(results[0].hash,results[1].hash)
   assert.notEqual(results[0].angle,results[1].angle)
   assert.deepEqual(results[0],results[2])
  }
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
