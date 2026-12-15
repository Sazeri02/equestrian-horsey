// Render two actual clear approaches with the in-game cameras at 24 fps.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../tour-film'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics=gl')
 await p.evaluate(async ([rich,masters,challenge])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.prepare=(site,mount,sand,index)=>{
   const c=visit(coursesAt(site)[challenge?3:masters?0:2],site,mount,sand)
   const ride=new Run(wasm,c,mount%3,0)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,mount%3,0,0,0,rec)
   view.prepare(c,mount%3,!rich,rich)
   view.reset();view.land.clear()
   const ground=view.scene.getObjectByName('Competition surface').material
   if(!ground.map||!ground.bumpMap||ground.map===ground.bumpMap||!view.scene.getObjectByName('Cloud layer'))throw Error('Missing outdoor material')
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=(tick,camera)=>{
   run.seek(tick)
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/24,tick/120,camera,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   return canvas.toDataURL('image/jpeg',.95).split(',')[1]
  }
 },[rich,!!process.env.MASTERS,!!process.env.CHALLENGE||!!process.env.FOOTING])
 let n=0
 const shots=process.env.FOOTING?[[0,3,false,2,0],[6,0,true,3,6]]:process.env.MASTERS||process.env.CHALLENGE?[[0,3,false,2,0],[6,0,true,3,3]]:process.env.SHADE?[[0,3,false,9,3],[0,3,true,10,0]]:[[0,0,false,1,0],[6,3,true,2,3]]
 for(const [site,mount,sand,index,cam] of shots){
  const take=await p.evaluate(args=>window.prepare(...args),[site,mount,sand,index])
  console.log(site,index,take)
  for(let j=0;j<(process.env.FOOTING?42:60);j++){
   const jpg=await p.evaluate(args=>window.frame(...args),[take-(process.env.FOOTING?56:108)+5*j,cam])
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(n++).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
 }
}finally{await b.close()}
