// From the repo root run npm run dev, then node evidence/shoulder926.mjs.
// Compare a window centred on takeoff with one that includes the previous full stride.
// This diagnostic measures attachment travel relative to the trunk, not a hole in the mesh.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5226/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const out=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{gatherRide}=await import('/tests/gather-ride.ts'),{landmarks}=await import('/web/limb.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const cases=[[2,-.32,true,4,1209],[2,-.18,true,4,1206],[1,0,true,4,1073],[0,.32,false,4,1062],[1,-.32,false,4,1097],[1,.32,false,33,675],[2,.32,false,33,711]]
  const rows=[]
  for(const [horse,pace,wide,sector,tick] of cases)for(const rev of [11,12]){
   const run=gatherRide(wasm,rev,horse,pace,wide,sector)
   const actor=withDetail(false,()=>pair(model,horse,2,false,run.course))
   for(let t=tick-100;t<tick+100;t++){
    run.seek(t)
    const s=run.s
    actor.pose(s,s[0]/120,0,run.landingAt())
    const back=actor.bones[0].matrix.clone().invert()
    for(const j of [1,3]){
     const [H,A,B,C]=landmarks(j)
     const socket=H.clone().applyMatrix4(actor.bones[3+4*j].matrix).applyMatrix4(back)
     const ankle=C.clone().applyMatrix4(actor.bones[6+4*j].matrix).applyMatrix4(back)
     const reach=H.distanceTo(A)+A.distanceTo(B)+B.distanceTo(C)
     const shift=socket.clone().sub(H)
     rows.push({tick,rev,t,j,dt:t-tick,planted:!!(s[15]&(1<<j)),swing:s[51+4*j],shift:shift.toArray(),distance:shift.length(),excess:H.distanceTo(ankle)-reach,margin:reach-ankle.distanceTo(socket)})
    }
   }
  }
  return rows
 })
 assert.equal(out.length,7*2*200*2)
 const mm=n=>Number((1000*n).toFixed(2))
 for(const rev of [11,12]){
  const rows=out.filter(r=>r.rev===rev)
  for(const [window,selected] of [
   ['original',rows.filter(r=>r.dt>=-44&&r.dt<=51)],
   ['extended',rows],
   ['extended loaded',rows.filter(r=>r.planted)]
  ]){
   const peak=selected.reduce((a,b)=>a.distance>=b.distance?a:b)
   const {tick,t,j,planted,distance,shift,excess,margin}=peak
   console.log({rev,window,tick,t,j,planted,mm:mm(distance),axes:shift.map(mm),minimum:mm(excess),margin:mm(margin)})
   assert.ok(Number.isFinite(distance)&&margin>0,'Invalid chain at '+t)
   assert.ok(distance+1e-6>=excess,'Attachment moved less than minimum displacement')
   assert.equal(tick,1073,'Different worst case, check the new trace')
   if(window==='extended'){
    assert.equal(t,rev===11?1027:1030)
    assert.ok(distance>.214&&distance<.216)
    assert.equal(planted,false)
    assert.ok(rows.some(row=>row.tick===tick&&row.j===j&&row.t===t-1&&row.planted))
   }
  }
 }
}finally{await browser.close()}
