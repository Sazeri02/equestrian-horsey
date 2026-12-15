// Record the Close-up replay lens through one Athens effort at 24 fps.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../complexion'
mkdirSync(root,{recursive:true})
const gpu=!!process.env.GPU
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/Failed to compile|device lost|Vertex attribute|validation error/i.test(m.text())){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'circuit.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async (low)=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.prepare=(site,mount,sand,index)=>{
   const c=visit(coursesAt(site)[3],site,mount,sand)
   const ride=new Run(wasm,c,mount%3,0)
   const zones=paceSections(c)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    cmd[2]=Number(zones[ride.j]===Pace.Extend)
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,mount%3,0,0,0,rec)
   view.prepare(c,mount%3,low,!low,true)
   const face=view.actor.face
   for(const name of ['Complexion','Right eyelids','Left eyelids']){
    const mat=face.getObjectByName(name).material
    if(view.backend==='WebGPU'&&!mat.emissiveNode)throw Error('Missing WebGPU shading on '+name)
   }
   view.reset();view.land.clear()
   const expected=site===0?'orlando_stadium':site===4?'stadium_01':site===5?'glass_vault':site===8?'light_bridges':undefined
   if(view.scene.environment?.name!==expected)throw Error('Wrong arena light')
   const ground=view.scene.getObjectByName('Competition surface').material
   if(!ground.map||!ground.bumpMap||ground.map===ground.bumpMap||!view.scene.getObjectByName('Cloud layer'))throw Error('Missing outdoor material')
   if((view.backend!=='WebGPU'&&ground.userData.scan!==(sand?'dense_sand':'grass_ground'))||!ground.normalMap)throw Error('Missing scan')
   if(sand&&view.scene.getObjectByName('Pressed sand').material!==ground)throw Error('Mismatched sand relief')
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=(tick,camera,comfort)=>{
   run.seek(tick)
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/24,tick/120,camera,comfort,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt())
   return canvas.toDataURL('image/jpeg',.95).split(',')[1]
  }
 },!!process.env.PERF)
 assert.equal(await p.evaluate(()=>!!document.querySelector('canvas:not(#behind)').getContext('webgpu')),gpu)
 const take=await p.evaluate(id=>window.prepare(0,id,false,2),Number(process.env.MOUNT||0))
 const times=process.env.COMPARE?[0,70,140]:process.env.STILLS?[0,35,70,105,140]:Array.from({length:32},(_,i)=>i*5-10)
 for(const t of times)for(const camera of process.env.COMPARE?[8,3,0]:[Number(process.env.LENS||8)])for(const comfort of process.env.COMPARE?[true,false]:[false]){
  const jpg=await p.evaluate(args=>window.frame(...args),[take+t,camera,comfort])
  assert.deepEqual(errors,[])
  writeFileSync(root+'/'+(process.env.COMPARE?camera+'-'+Number(comfort)+'-':'')+(t+10)+'.jpg',Buffer.from(jpg,'base64'))
 }
}finally{await b.close()}
