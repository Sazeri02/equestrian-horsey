import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:680,height:384}}),errors=[]
 p.on('console',m=>{
  if(m.type()==='error'||/writeBuffer|validation error|device lost/i.test(m.text()))errors.push(m.text())
  if(m.text().startsWith('ground '))console.log(m.text())
 })
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/ground.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'ground.html?graphics=gpu')
 const stats=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling,xc,dressage}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),r=view.r
  if(view.backend!=='WebGPU')throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const stats=[]
  for(const [id,c,shots] of [
   ['xc',xc,[[525,0],[7631,0],[24135,3],[46879,0],[7631,0]]],
   ['test',dressage('test','Schooling test'),[[1645,0],[1825,6],[4030,1],[1645,0]]],
   ['school',schooling,[[525,0],[678,3],[960,1],[525,0]]]
  ]){
   const trace=await (await fetch('/tests/traces/'+id+'.json')).json()
   trace.c=c
   const sim=new Run(wasm,c,0,trace.help,0,0,trace)
   view.prepare(c,0,true)
   for(const [tick,cam] of shots){
    sim.seek(tick)
    const s=sim.s
    view.land.clear()
    if(view.land.footing)sim.restoreFooting(view.land.footing.stepAt)
    view.land.update(s,cam)
    const tiles=view.scene.children.filter(o=>o.userData.groundGrid)
    const old=tiles.map(o=>[o.userData.groundGrid,o.geometry,o.visible])
    async function draw(cut){
     // Three updates skin matrices once per animation frame.
     await new Promise(resolve=>requestAnimationFrame(resolve))
     tiles.forEach((o,i)=>o.userData.groundGrid=cut?old[i][0]:false)
     view.reset()
     r.info.reset()
     const start=r.info.frame
     view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,sim.landingAt())
     if(tiles.some((o,i)=>o.geometry!==old[i][1]||o.visible!==old[i][2]))throw Error('Ground not restored')
     return {png:canvas.toDataURL(),tri:r.info.render.triangles,frame:start}
    }
    await draw(false)
    const a=await draw(false),b=await draw(true)
    if(a.frame===b.frame)throw Error("No new animation frame")
    console.log('ground '+[id,tick,cam,a.tri,b.tri,a.png===b.png,view.land.court?.active])
    if(a.png!==b.png||a.png.length<10000)throw Error('Frame differs at '+[id,tick,cam])
    if(a.tri<b.tri)throw Error('More triangles at '+[id,tick,cam])
    stats.push({id,tick,cam,full:a.tri,cut:b.tri,patches:view.land.court?.active})
   }
  }
  return stats
 })
 assert.deepEqual(errors,[])
 assert(stats.some(s=>s.patches>0))
 for(const id of ['xc','test','school'])assert(stats.some(s=>s.id===id&&s.cut<s.full))
 if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(stats,null,2)+'\n')
}finally{await b.close()}
