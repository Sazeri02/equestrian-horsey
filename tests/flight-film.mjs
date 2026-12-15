// Two continuous 24 fps sequences from the Athens ride. The camera
// tracks the rib cage in profile and from the opposite front quarter.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../flight'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:512,height:352}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/attention.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'attention.html?graphics=gl')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,0,false),ride=new Run(wasm,c,0,0),zones=paceSections(c)
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish()
  if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
  const run=new Run(wasm,c,0,0,0,0,rec)
  view.prepare(c,0,false,true,true)
  const {actor,scene,r}=view,{root}=actor
  const camera=new T.PerspectiveCamera(35,512/352,.04,11)
  // Use the real rig in isolation so the background does not obscure
  // the fold of the forelegs or change across frames.
  for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
  scene.background=new T.Color(0x93a7b3)
  const {landmarks}=await import('/web/limb.ts')
  window.capture=(tick,side)=>{
   run.seek(tick)
   const s=run.s,look=run.lookAt()
   view.land.update(s,3)
   for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),look)
   root.updateMatrixWorld(true)
   const focus=new T.Vector3(.14,1.15+s[16],0)
   camera.position.copy(focus.clone().add(new T.Vector3(side===1?.64:3.28,.1,side===1?4.54:-3.12)).applyMatrix4(root.matrixWorld))
   camera.lookAt(focus.applyMatrix4(root.matrixWorld))
   if(!side){
    const legs=[1,3].map(i=>landmarks(i).map((v,j)=>v.applyMatrix4(actor.bones[3+i*4+Math.min(3,j)].matrix).toArray()))
    return {tick,arc:s[19],lead:s[8],legs,height:s[16]}
   }
   r.render(scene,camera)
   return {tick,air:s[19],prep:run.prepared,frame:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 })
 const stats=[]
 if(process.env.MEASURE){
   console.log(JSON.stringify(await p.evaluate(()=>Array.from({length:208},(_,i)=>window.capture(662+i,0)))))
 }else{
  for(const side of [1,-1]){
   for(let i=0;i<36;i++){
    const {frame,...data}=await p.evaluate(args=>window.capture(...args),[692+5*i,side])
    assert.deepEqual(errors,[])
    writeFileSync(dir+'/'+String(stats.length).padStart(3,'0')+'.jpg',Buffer.from(frame,'base64'))
    stats.push(data)
   }
  }
  assert(stats.some(r=>r.air>.42))
  writeFileSync(dir+'/frames.json',JSON.stringify(stats))
 }
}finally{await browser.close()}
