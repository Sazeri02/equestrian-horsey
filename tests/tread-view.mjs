// Inspect older dry contacts after a distant seek and a return.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../tread-view',gpu=!!Number(process.env.GPU)
mkdirSync(out,{recursive:true})
const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...flags]})
try{
 const p=await b.newPage({viewport:{width:864,height:486}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/validation error|device lost/i.test(m.text()))errors.push(m.text().slice(0,300))})
 await p.route('**/track.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'track.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ([gpu,low])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {xc,terrain}=await import('/content/courses.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if((view.backend==='WebGPU')!==gpu)throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rec=await (await fetch('/tests/traces/xc.json')).json()
  rec.c=xc
  const run=new Run(wasm,xc,0,rec.help,0,0,rec)
  view.prepare(xc,0,low,!low)
  const mat=view.scene.getObjectByName('Worn trail').material
  if(!!mat.normalMap!==!low||!!mat.aoMap!==!low)throw Error('Incorrect path detail')
  const plain=mat.clone()
  plain.normalMap=plain.aoMap=null
  const strips=view.scene.getObjectsByProperty('name','Worn trail')
  const lens=new PerspectiveCamera(42,16/9,.03,1800)
  window.frame=(tick,age,close,display,detail=true)=>{
   for(const s of strips)s.material=detail?mat:plain
   run.seek(tick)
   const s=run.s
   view.land.clear()
   const contacts=[]
   run.restoreFooting(m=>{contacts.push(m);if(display)view.land.footing.stepAt(m)})
   view.actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   view.land.update(s,0)
   view.syncInstances(tick)
   const m=contacts.at(-age)
   const u=Math.sin(m.dir+.29),v=Math.cos(m.dir+.29)
   const point=(x,y,z)=>{
    const X=m.x+x*v-z*u,V=m.v-x*u-z*v
    return [X,y+terrain(X,V),-V]
   }
   lens.position.set(...point(...(close?[.14,.372,.367]:[1.02,1.41,1.89])))
   lens.lookAt(...point(0,.054,0))
   view.r.render(view.scene,lens)
   return {shot:canvas.toDataURL().split(',')[1],hit:m.tick,limb:m.limb,age:tick-m.tick}
  }
 },[gpu,process.env.LOW==='1'])
 let first
 for(const [name,...args] of [['shoe',5200,7,true,true],['smooth',5200,7,true,true,false],['path',5200,38,false,true],['bare',5200,7,true,false],
  ['distant',38500,18,true,true],['again',5200,7,true,true]]){
  const {shot,...details}=await p.evaluate(a=>window.frame(...a),args)
  assert.deepEqual(errors,[])
  writeFileSync(out+'/'+name+'.png',Buffer.from(shot,'base64'))
  if(name==='shoe')first=shot
  if(name==='smooth'&&process.env.LOW!=='1')assert(shot!==first,'No detail on full path')
  if(name==='bare')assert(shot!==first,'Missing contact')
  if(name==='again')assert(shot===first,'Tread changed on return')
  console.log({name,gpu,...details})
 }
}finally{await b.close()}
