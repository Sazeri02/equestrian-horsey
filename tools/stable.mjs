// Render the six in-game Grand Prix mounts with the same lens, tack,
// light and pose. Usage: BASE=http://localhost:5330/ node tools/stable.mjs
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Use VIEWS=profile,quarters OUT=../review to inspect today's stance.
const out=process.env.OUT||'public/stable'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await b.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('**/portraits.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5330/')+'portraits.html')
 await page.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {visit}=await import('/content/circuit.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{cinematicModel}=await import('/web/detail.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  const model=cinematicModel((await new GLTFLoader().loadAsync('/thalia.glb')).scene)
  const canvas=document.querySelector('canvas')
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
  const sc=new T.Scene()
  sc.add(new T.HemisphereLight(0xfff7f0,0xb2a59a,1.65))
  for(const [x,y,z,color,intensity] of [[3,4,3,0xffe2bc,2.7],[-3,3,-2,0xffe5bd,4.3],[-1,1,3,0xd5e8ff,1.4]]){
   const lamp=new T.DirectionalLight(color,intensity);lamp.position.set(x,y,z);sc.add(lamp)
  }
  let actor,mount
  window.shoot=(i,angle,tick)=>{
   if(i!==mount){
    if(actor)sc.remove(actor.root)
    actor=pair(model,i%3,0,false,visit(schooling,0,i,false))
    sc.add(actor.root)
    mount=i
   }
   const stance=angle==='profile'||angle==='quarters'
   if(!stance)run.seek(tick)
   const ride=stance?new Run(wasm,schooling,i%3,0):run
   const s=ride.s
   actor.pose(s,s[0]/120,0,ride.landingAt(s),false,ride.prepared,ride.leanAt(s))
   actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0)
   actor.rider.visible=false
   for(const group of actor.reins)for(const rein of group)rein.leather.visible=false
   sc.background=stance?new T.Color(0x909090):null
   const close=angle==='head'
   const tall=angle==='rear'
   const w=stance?1000:close?512:tall?500:900,h=stance?800:close?368:630
   const camera=new T.PerspectiveCamera(close?19:tall||angle==='quarters'?27:24,w/h,.04,30)
   if(angle==='quarters'){camera.position.set(-5.4,1.12,0);camera.lookAt(-.6,.895,0)}
   else if(angle==='profile'){camera.position.set(-.435,1.125,4.64);camera.lookAt(-.435,.92,0)}
   else if(close){camera.position.set(2.86,1.91,2.53);camera.lookAt(1.04,1.75,0)}
   else if(tall){camera.position.set(-5.55,1.3,1.22);camera.lookAt(0,1.057,0)}
   else{camera.position.set(.81,1.36,6.2);camera.lookAt(.09,1.12,0)}
   r.setSize(w,h,false);r.render(sc,camera)
   return canvas.toDataURL('image/webp',.94).split(',')[1]
  }
 })
 for(let i=0;i<6;i++){
  for(const angle of (process.env.VIEWS||'head').split(',')){
   const result=await page.evaluate(args=>window.shoot(...args),[i,angle,Number(process.env.TICK||0)])
   writeFileSync(out+'/'+angle+'-'+i+'.webp',Buffer.from(result,'base64'))
   assert.deepEqual(errors,[])
  }
 }
}finally{await b.close()}
