// Compare live, cached sand patches against a rebuild from recorded
// contacts. Include a release already known when seeking backwards.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const rows=await p.evaluate(async()=>{
  const {courtSurface}=await import('/web/footing.ts')
  const {group,canvasTexture}=await import('/web/mesh.ts')
  const results=[]
  for(const low of [true,false]){
   const c=courtSurface(group({add(){}}),canvasTexture(64,64,()=>{}),low,true)
   const a={x:.21,v:.09,tick:3,dir:.14,limb:2,speed:8}
   const m={x:.23,v:.19,tick:17,dir:-.5,limb:1,speed:6.1,landing:true}
   c.stepAt(a);c.stepAt(m)
   const points=()=>{
    const {position:p,normal:n,color:l}=c.g.attributes
    const samples=new Map()
    for(let i=0;i<c.active*(low?225:625);i++){
     const key=p.getX(i)+'/'+p.getZ(i)
     const value=[p.getY(i),n.getX(i),n.getY(i),n.getZ(i),l.getX(i)].join(',')
     if(samples.has(key)&&samples.get(key)!==value)throw Error('Shared edge '+key)
     samples.set(key,value)
    }
    return JSON.stringify([...samples].sort())
   }
   const saved=new Map()
   for(const tick of [18,24,33,42,44.5,49,51,54,60,90]){
    if(tick===42){a.off=42;a.releaseDir=.78}
    if(tick===49){m.off=47;m.releaseDir=-.82}
    c.update(.21,.09,tick)
    saved.set(tick,points())
   }
   for(const tick of [90,49,42,60,18,51,44.5,33,24,54]){
    c.clear();c.stepAt(a);c.stepAt(m);c.update(.21,.09,tick)
    if(points()!==saved.get(tick))throw Error('Restored patch differs at '+tick)
   }
   results.push({low,states:new Set(saved.values()).size,slots:c.active})
  }
  return results
 })
 for(const row of rows)assert.ok(row.states>=7&&row.slots>=4)
 console.log(rows)
}finally{await b.close()}
