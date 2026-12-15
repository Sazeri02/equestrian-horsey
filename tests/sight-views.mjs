// Compare the coupled and independent gaze using the very same horse,
// rider, arena light and pose. Keep the camera fixed in the horse frame.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../sight'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:600,height:432}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/sight.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'sight.html?graphics=gl')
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
  view.prepare(c,0,false,true)
  const {actor,scene,r}=view,{face,root}=actor
  const camera=new T.PerspectiveCamera(26,600/432,.04,1.92)
  // Use the real rig in isolation so the background does not obscure
  // the silhouette of the helmet and neck or change across frames.
  for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
  scene.background=new T.Color(0x93a7b3)
  window.capture=(tick,enabled)=>{
   run.seek(tick)
   const s=run.s,look=run.lookAt()
   view.land.update(s,3)
   for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),enabled?look:undefined)
   root.updateMatrixWorld(true)
   const focus=face.position.clone().add(new T.Vector3(0,-.036,0))
   camera.position.copy(focus.clone().add(new T.Vector3(1.16,.13,.14)).applyMatrix4(root.matrixWorld))
   camera.lookAt(focus.applyMatrix4(root.matrixWorld))
   r.render(scene,camera)
   return {tick,enabled,look,neck:face.rotation.y,frame:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 })
 for(const tick of [1706,3648,10025])for(const enabled of [false,true]){
  const {frame,...data}=await p.evaluate(args=>window.capture(...args),[tick,enabled])
  assert.deepEqual(errors,[])
  console.log(JSON.stringify(data))
  writeFileSync(dir+'/'+tick+'-'+Number(enabled)+'.jpg',Buffer.from(frame,'base64'))
 }
}finally{await browser.close()}
