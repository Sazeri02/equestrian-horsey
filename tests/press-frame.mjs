import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 const reports=await p.evaluate(async()=>{
  const {courtSurface}=await import('/web/footing.ts')
  const {group,canvasTexture}=await import('/web/mesh.ts')
  const results=[]
  for(const low of [true,false]){
   const make=()=>courtSurface(group({add(){}}),canvasTexture(8,8,()=>{}),low,true)
   const live=make(),replay=make()
   const marks=[
    {x:-.20,v:0,dir:.4,limb:1,speed:6.8,tick:11,landing:true},
    {x:-.33,v:-.11,dir:1.1,limb:3,speed:7,tick:16,landing:true},
    {x:-.23,v:.12,dir:-.32,limb:0,speed:5.8,tick:27}
   ]
   const edges=new Map()
   let checks=0,repeats=0,deep=0,high=0
   function read(court){
    const {position:p,normal:n}=court.g.attributes,w=low?15:25
    edges.clear()
    for(let i=0;i<court.active*w*w;i++){
     const id=p.getX(i)+'/'+p.getZ(i)
     const y=p.getY(i)
     deep=Math.min(y,deep);high=Math.max(y,high)
     const value=[y,n.getX(i),n.getY(i),n.getZ(i)].join(',')
     if(edges.has(id)){
      if(edges.get(id)!==value)throw Error('Open seam at '+id)
      repeats++
     }
     edges.set(id,value)
    }
    return JSON.stringify([...edges].sort())
   }
   for(let tick=11;tick<=43;tick+=.5){
    for(const m of marks)if(m.tick===tick)live.stepAt(m)
    live.update(-.35,0,tick)
    replay.clear()
    for(const m of marks)if(m.tick<=tick)replay.stepAt(m)
    replay.update(-.35,0,tick)
    if(read(live)!==read(replay))throw Error('History-dependent surface at '+tick)
    checks++
   }
   results.push({low,checks,repeats,deep,high})
  }
  return results
 })
 for(const r of reports){
  assert(r.repeats>1000)
  assert(r.deep>=-.0181&&r.deep<-.012&&r.high<=.0106&&r.high>.005)
 }
 console.log(reports)
}finally{await b.close()}
