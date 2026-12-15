// Fixed exterior and interior views from the riding surface.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../gallery-light'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1104,height:624}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/gallery-check.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'gallery-check.html?graphics=gl')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{schooling}=await import('/content/courses.ts')
  const {visit,stops}=await import('/content/circuit.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const T=await import('/node_modules/three/build/three.module.js')
  window.shoot=([site,rich])=>{
   const start=performance.now()
   view.prepare(visit(schooling,site,0,stops[site].sand),0,!rich,rich)
   const root=view.scene.getObjectByName(stops[site].name)
   const elapsed=performance.now()-start
   const cam=new T.PerspectiveCamera(27,1104/624,.08,1500)
   const side=[0,4,6,7].includes(site)?1:-1
   cam.position.set(4*side,2.2,-18)
   cam.lookAt(55*side,site===5||site===8?13:7,5)
   view.actor.root.visible=false
   view.r.render(view.scene,cam)
   return {elapsed,shade:root.userData.shade,calls:view.r.info.render.calls,triangles:view.r.info.render.triangles,jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 })
 for(const i of (process.env.SITES||'0,1,2,3,4,5,6,7,8,9').split(',').map(Number)){
  const {jpg,...stats}=await p.evaluate(i=>window.shoot(i),[i,process.env.RICH==="1"])
  assert.deepEqual(errors,[])
  writeFileSync(dir+'/'+i+'.jpg',Buffer.from(jpg,'base64'))
  console.log(JSON.stringify({i,...stats}))
 }
}finally{await browser.close()}
