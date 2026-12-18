// Inspect every undirected edge once. All dimensions in local horse space.
// Use nine Challenge jumps at three levels of detail.
// OTHER_VENUES=1 adds a separate grid of 28 efforts on the other
// seven courses. Add DETAILED=1 for all profiles and live shoe yaw.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const other=!!process.env.OTHER_VENUES
 const detail=other&&!!process.env.DETAILED
 const data=await p.evaluate(async ([other,detail])=>{
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts'),{paceSections,Pace}=await import('/content/pace.ts')
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{cinematicModel}=await import('/web/detail.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const lite=(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene
  const results=[]
  for(const [mode,asset] of [['Cinematic',cinematicModel(model)],['Balanced',model],['Performance',lite]]){
   const low=mode==='Performance'
   if(other&&!detail&&!low)continue
   // Measure stretch against the sculpted rest shape used by this mount.
   const g=withDetail(low,()=>pair(asset,0,schooling.mode,low,schooling)).horse.geometry
   const samples=[],idx=g.index.array,{position:pos}=g.attributes
   const a=V(),b=V(),v=V()
   const points=new Float32Array(3*pos.count)
   const edges=[],used=new Set()
   const names=['pastern','cannon','knee','forearm','elbow','shoulder','stifle','hind','neck','barrel']
   const totals=names.map(()=>0)
   for(let j=0;j<idx.length;j++){
    const x=idx[j],y=idx[j%3===2?j-2:j+1]
    if(x>=y)continue
    a.fromBufferAttribute(pos,x);b.fromBufferAttribute(pos,y)
    const mid=v.copy(a).lerp(b,.5),h=mid.y
    const group=mid.x>.26&&h<1.48?(h<.27?0:h<.424?1:h<.65?2:h<.87?3:h<1.081?4:5):mid.x<-.28&&h<1.36?(h>.78?6:7):mid.x>.48?8:9
    if((group!==6&&group!==7&&group!==9)||mid.x>-.19)continue
    used.add(x);used.add(y)
    edges.push(x*3,y*3,1/a.distanceToSquared(b),group)
    totals[group]++
   }
   const list=new Float64Array(edges)
   const vertices=Array.from(used)
   // Shift the sample grid by half a step on the other seven courses.
   for(const site of other?[1,2,3,5,6,8,9]:[0,4,7]){
    const id=site,c=visit(coursesAt(site)[3],site,0,other?site>4:site!==0)
    const ride=new Run(wasm,c,0,0),zones=paceSections(c)
    while(!ride.finished&&ride.s[0]<120*c.limit){
     const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
     if(ride.s[0]<3)cmd[5]=1
     ride.step(cmd)
    }
    const rec=ride.finish()
    if(rec.result.status!==1||rec.result.score!==0)throw Error('Guide failed')
    const actor=withDetail(low,()=>pair(asset,0,c.mode,low,c)),horse=actor.horse
    const run=new Run(wasm,c,0,0,0,0,rec)
    const events=rec.events.filter(e=>e.type===3)
    for(const n of other?[0,4,9,13]:[1,6,12])for(let dt=other?-35:-40;dt<=175;dt+=10){
     const tick=events[n].tick+dt
     run.seek(tick)
     const s=run.s
     actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,detail?run.shoesAt(s):undefined)
     actor.root.updateMatrixWorld(true)
     for(const j of vertices)horse.getVertexPosition(j,v).toArray(points,j*3)
     const stretch=totals.map(()=>0),compress=totals.map(()=>0),rms=totals.map(()=>0)
     let peak=0,location=[],tiny=0
     for(let j=0;j<list.length;j+=4){
      const u=list[j],w=list[j+1],group=list[j+3]
      const ratio=Math.sqrt(((points[u]-points[w])**2+(points[u+1]-points[w+1])**2+(points[u+2]-points[w+2])**2)*list[j+2])
      if(ratio>1.5)stretch[group]++
      if(ratio<.5)compress[group]++
      if(ratio<.1)tiny++
      if(ratio>peak){peak=ratio;location=a.fromBufferAttribute(pos,u/3).toArray()}
      rms[group]+=(ratio-1)**2
     }
     samples.push({id,tick,lead:s[8],mask:s[15],stretch,compress,rms:rms.map((n,i)=>totals[i]?Math.sqrt(n/totals[i]):0),peak,location,tiny})
    }
   }
   results.push({mode,names,totals,samples})
  }
  return results
 },[other,detail])
 console.log(JSON.stringify(data))
 for(const r of data){
  assert.equal(r.samples.length,other?616:198)
  if(other){
   const limit={Cinematic:90,Balanced:16,Performance:3}[r.mode]
   const tiny=r.samples.reduce((n,s)=>n+s.tiny,0)
   assert(tiny<=limit,r.mode+' rear edges below 10% of rest length: '+tiny+' > '+limit)
  }
  assert(r.totals.slice(6,8).every(n=>n>0))
  for(const s of r.samples)assert(s.rms.every(Number.isFinite))
 }
}finally{await b.close()}
