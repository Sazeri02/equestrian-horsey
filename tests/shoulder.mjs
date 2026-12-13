import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.env.VERSION||'current'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await b.newPage({viewport:{width:960,height:540}}),errors=[]
page.on('pageerror',e=>errors.push(e.message))
try{
 await page.route('**/forehand.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5173/')+'forehand.html')
 await page.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts')
  const {schooling}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts')
  const {V}=await import('/web/mesh.ts')
  const canvas=document.querySelector('canvas')
  const view=await gameView(canvas)
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const lens=new PerspectiveCamera(26,16/9,.02,1500)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rec=await (await fetch('/tests/traces/school.json')).json()
  rec.c=schooling
  const run=new Run(wasm,schooling,0,rec.help,0,0,rec)
  const cameras=[[.72,1.08,2.59],[2.59,.76,-1.91],[2.88,.66,.53],[.17,1.35,5.27]]
  window.viewFrame=(tick,cam=0,low=false)=>{
   view.prepare(schooling,0,low);run.seek(tick)
   const s=run.s,rider=view.actor
   rider.pose(s);view.land.update(s);rider.root.updateMatrixWorld(true)
   const point=(x,y,z)=>V(x,y+s[17],z).applyMatrix4(rider.root.matrixWorld)
   lens.position.copy(point(...cameras[cam]))
   lens.lookAt(point(cam===3?.12:.691,cam===3?1.37:.935,0))
   view.r.render(view.scene,lens)
   return {tick:s[0],cam,t:s[26],score:run.score,air:s[17],feet:rider.feet.map(f=>f.matrix.toArray()),triangles:rider.horse.geometry.index.count/3,image:canvas.toDataURL('image/jpeg',.963).split(',')[1]}
  }
 })
 const rows=[]
 mkdirSync('../review',{recursive:true})
 for(const [tick,cam,low] of [[625,0],[645,0],[675,0],[685,0],[695,0],[705,0],[715,0],[725,0],[695,1],[695,2],[695,3],[695,0,true]]){
  const {image,...row}=await page.evaluate(args=>window.viewFrame(...args),[tick,cam,!!low])
  assert.equal(row.tick,tick);assert.equal(row.triangles,low?18000:80000)
  const k=tick+'-'+cam+(low?'-compact':'')
  writeFileSync('../review/shoulder-'+tag+'-'+k+'.jpg',Buffer.from(image,'base64'))
  console.log(k);rows.push(row)
 }
 assert.deepEqual(errors,[])
 writeFileSync('../review/shoulder-'+tag+'.json',JSON.stringify(rows,null,2))
}finally{await b.close()}
