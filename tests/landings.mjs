import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const rows=await p.evaluate(async quick=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {V}=await import('/web/mesh.ts'),{landmarks}=await import('/web/limb.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=await new GLTFLoader().loadAsync('/thalia.glb')
  const rows=[]
  for(const id of ['school','c','contact','xc','return']){
   const course=id==='c'?ring[2]:id==='xc'||id==='return'?xc:schooling
   const data=await (await fetch('/tests/traces/'+id+'.json')).json()
   data.c=course
   const run=new Run(wasm,course,0,data.help,0,0,data),actor=pair(model.scene,0,course.mode,false,course)
   const departures=data.events.filter(e=>e.type===3),arrivals=data.events.filter(e=>e.type===12)
   const pos=actor.tail.mesh.geometry.getAttribute('position')
   const last=pos.count/actor.tail.ends.length-3
   for(const [i,event] of arrivals.entries()){
    const tick=event.tick,first=departures[i].tick
    if(quick&&!(id==="xc"&&[10841,19063,21415,24245,42938,45794,62632].includes(tick)))continue
    const row={id,tick,first,step:0,tipError:0,lift:-Infinity,at:0,gap:Infinity,socket:0}
    let prev
    run.seek(Math.floor((first+tick)/2))
    for(;run.s[0]<=tick+54;run.step(new Float32Array(9))){
     const s=run.s,t=s[0]
     if(run.finished)throw Error('Short trace')
     actor.pose(s,t/120,0,run.landingAt())
     const back=actor.bones[0].matrix
     const tip=V().fromBufferAttribute(pos,last).applyMatrix4(back)
     const dock=V().fromBufferAttribute(pos,0).applyMatrix4(back)
     const bit=V(1.377,1.507,0).applyMatrix4(actor.head.matrix)
     if(prev)row.step=Math.max(row.step,prev.distanceTo(tip))
     row.tipError=Math.max(row.tipError,tip.distanceTo(actor.tail.ends[0].clone().applyMatrix4(back)))
     if(t===tick)row.contact=tip.y-dock.y
     if(t===tick+36)row.recovery=tip.y-dock.y
     if(t===tick+54)row.settled=tip.y-dock.y
     if(tip.y-dock.y>row.lift){row.at=t-tick;row.lift=tip.y-dock.y}
     for(const side of [1,3]){
      const [h,,k]=landmarks(side)
      const root=actor.bones[3+side*4].matrix
      const start=h.clone().applyMatrix4(back),moved=h.applyMatrix4(root),length=start.distanceTo(moved)
      if(length>row.socket){
       row.socket=length;row.when=t;row.air=s[19];row.side=side
       row.delta=moved.sub(start).toArray()
      }
      k.applyMatrix4(actor.bones[4+side*4].matrix)
      row.gap=Math.min(row.gap,Math.hypot(k.x-bit.x,k.y-bit.y))
     }
     prev=tip
    }
    rows.push(row)
   }
  }
  return rows
 },process.argv.includes('--quick'))
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/landings-'+(process.env.VERSION||'current')+'.json',JSON.stringify(rows))
 assert.equal(rows.length,process.argv.includes('--quick')?7:100)
 for(const k of ['step','lift','at','gap','socket','tipError','contact','recovery','settled']){
  rows.sort((a,b)=>a[k]-b[k])
  console.log(k,'min / median / max',...[0,Math.floor((rows.length-1)/2),rows.length-1].map(i=>+rows[i][k].toFixed(6)),rows[0].id,rows[0].tick,rows.at(-1).id,rows.at(-1).tick)
 }
 const legacy=process.argv.includes('--check')
 const recovery=process.argv.includes('--recovery')
 if(legacy||recovery)for(const row of rows){
  const label=row.id+' '+row.tick
  assert.ok(row.tipError<1e-5,'Reported tail endpoint differs from geometry '+label)
  assert.ok(row.step<.065,'Tail jumps '+label)
  assert.ok(row.gap>.25,'Knee to bit distance '+label)
  assert.ok(row.socket<.22,'Shoulder socket moves too far '+label)
  if(legacy){
   assert.ok(row.lift>-.65&&row.lift<-.075,'Tail outside trailing range '+label)
   assert.ok(row.at>12&&row.at<28,'Tail response outside recovery '+label)
  }
  if(recovery){
   // The tip can clear the dock briefly. Test the rise and the fall
   // as well as the peak. Samples are 300 and 450 ms after touchdown.
   assert.ok(row.at>=9&&row.at<=27,'Flick outside first support '+label)
   assert.ok(row.lift>-.65&&row.lift<.6,'Unbounded tail motion '+label)
   assert.ok(row.lift-row.contact>.1,'Tail already at peak on contact '+label)
   assert.ok(row.recovery<-.15&&row.lift-row.recovery>.14,'Tail held aloft '+label)
   assert.ok(row.settled<-.7&&row.recovery-row.settled>.2,'Tail failed to settle '+label)
  }
 }
}finally{await browser.close()}
