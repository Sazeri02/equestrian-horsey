// Compare the skyline above an open corner of each stand.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../skyline'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1104,height:624}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/skyline-check.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'skyline-check.html?graphics=gl')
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
   const cam=new T.PerspectiveCamera(19,1104/624,.08,1500)
   const ridge=view.scene.getObjectByName('Distant ridge 0')
   const tile=ridge.material.map
   if(!tile||!tile.generateMipmaps)throw Error('Missing rock detail')
   for(let layer=0;layer<3;layer++){
    const band=view.scene.getObjectByName('Distant ridge '+layer)
    if(band.material.map!==tile)throw Error('Mismatched terrain material')
    const {position,uv}=band.geometry.attributes
    const rows=rich?26:16
    for(let j=0;j<rows;j++){
     const k=position.count-rows+j,delta=uv.getX(k)-uv.getX(j)
     if(Math.hypot(position.getX(j)-position.getX(k),position.getY(j)-position.getY(k),position.getZ(j)-position.getZ(k))>.001||
        Math.abs(delta-Math.round(delta))>.00001||Math.abs(uv.getY(k)-uv.getY(j))>.00001)throw Error('Ridge seam')
    }
   }
   cam.position.set(0,2.6,0)
   cam.lookAt(53,11,65)
   view.actor.root.visible=false
   view.r.render(view.scene,cam)
   return {elapsed,shade:root.userData.shade,calls:view.r.info.render.calls,triangles:view.r.info.render.triangles,jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 })
 for(const i of (process.env.SITES||'0,2,6,4').split(',').map(Number)){
  const {jpg,...stats}=await p.evaluate(i=>window.shoot(i),[i,process.env.RICH==="1"])
  assert.deepEqual(errors,[])
  writeFileSync(dir+'/'+i+'.jpg',Buffer.from(jpg,'base64'))
  console.log(JSON.stringify({i,...stats}))
 }
}finally{await browser.close()}
