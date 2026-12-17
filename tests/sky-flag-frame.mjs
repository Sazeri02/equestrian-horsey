// Compare lossless WebGL captures with only the dome and waving flag
// selection disabled, keeping all other scene optimisations enabled.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:680,height:384}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/ridge.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'ridge.html?graphics=gl')
 const stats=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),r=view.r
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  trace.c=schooling
  const sim=new Run(wasm,schooling,0,trace.help,0,0,trace)
  const stats=[]
  for(const low of [true,false]){
   view.prepare(schooling,0,low)
   const sky=view.scene.children.find(o=>o.userData.horizon)
   const dome=sky.getObjectByName('Cloud layer'),flags=view.scene.getObjectByName('Hand flags')
   const runs=flags.geometry.userData.flagRuns
   const layers=[dome,flags]
   if(!runs.length||!dome.userData.cloudDome)throw Error('Missing coverage')
   const geometry=layers.map(o=>o.geometry)
   for(const [tick,cam] of [[525,0],[1745,0],[678,3],[960,1],[840,7],[840,8],[525,0]]){
    sim.seek(tick)
    const s=sim.s
    function shot(cut){
     dome.userData.cloudDome=cut
     flags.geometry.userData.flagRuns=cut?runs:undefined
     view.reset()
     view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,sim.landingAt(),false,false,sim.prepared,sim.leanAt(),sim.lookAt())
     if(layers.some((m,i)=>!m.visible||m.geometry!==geometry[i]))throw Error('Layer not restored')
     return {png:canvas.toDataURL(),tri:r.info.render.triangles,calls:r.info.render.calls}
    }
    shot(false)
    const a=shot(false),b=shot(true)
    if(a.png!==b.png)throw Error('Frame differs at '+[low,tick,cam])
    if(a.tri<=b.tri||a.calls<b.calls)throw Error('Unexpected cost at '+[low,tick,cam])
    stats.push({low,tick,cam,full:a.tri,cut:b.tri,saved:a.tri-b.tri})
   }
  }
  return stats
 })
 assert.deepEqual(errors,[])
 console.log(stats)
 if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(stats))
}finally{await b.close()}
