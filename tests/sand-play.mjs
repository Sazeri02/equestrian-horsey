import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:720,height:405}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/sand.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'sand.html?graphics=gl')
 const result=await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const view=await gameView(document.querySelector('canvas'))
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const site=5,c=visit(coursesAt(site)[3],site,2,true),zones=paceSections(c)
  const ride=new Run(wasm,c,2,0)
  const results=[]
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish()
  if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
  for(const low of [true,false]){
   view.prepare(c,2,low,!low,low)
   const run=new Run(wasm,c,2,0,0,0,rec)
   const {land}=view,mesh=view.scene.getObjectByName('Loose sand')
   const press=e=>{if(e.type===1)land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)}
   const measure=()=>{
    land.update(run.s,6)
    const n=mesh.count
    return JSON.stringify([n,...mesh.instanceMatrix.array.subarray(0,n*16),...mesh.instanceColor?.array.subarray(0,n*3)??[]])
   }
   const keys=new Map()
   let peak=0,emptyFrames=0
   while(run.s[0]<980){
    run.step(empty(),press)
    if(run.s[0]>=880){
     const state=measure()
     peak=Math.max(peak,mesh.count)
     if(!mesh.count)emptyFrames++
     keys.set(run.s[0],state)
    }
   }
   for(const t of [973,958,932,880,902,939,922,977,956,934]){
    run.seek(t-360);land.clear()
    run.restoreFooting(land.footing.stepAt)
    while(run.s[0]<t)run.step(empty(),press)
    if(measure()!==keys.get(t))throw Error('Seek mismatch '+t)
    land.clear();run.restoreFooting(land.footing.stepAt)
    if(measure()!==keys.get(t))throw Error('Restoring sand mismatch '+t)
   }
   const gate=c.g.find(g=>g.k===2)
   if(!gate)throw Error('Expected water obstacle')
   land.clear()
   const [x,v]=gate.p.map((q,i)=>q+.5*gate.l*gate.d[i])
   land.footing.stepAt({x,v,tick:950,dir:0,limb:1,speed:7})
   measure()
   if(mesh.count||land.court.grid.impressions.length)throw Error('Dry mark in water')
   results.push({low,peak,emptyFrames})
  }
  return results
 })
 assert.deepEqual(errors,[])
 for(const {peak,emptyFrames} of result)assert.ok(peak>40&&peak<360&&emptyFrames>0)
 console.log(result)
}finally{await b.close()}
