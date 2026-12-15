// Inspect every undirected edge once. All dimensions in local horse space.
// The same lesson and field ticks are used at the three levels of detail.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const haunch=!!process.env.HAUNCH
const stifle=!!process.env.STIFLE||haunch
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async ([landing,mute,locked,stifle,lockHind,haunch])=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{cinematicModel}=await import('/web/detail.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const lite=(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene
  const results=[]
  for(const [mode,asset] of [['Cinematic',cinematicModel(model)],['Balanced',model],['Performance',lite]]){
   const low=mode==='Performance'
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
    if(haunch&&(mid.x>=-.625||h<.712||h>1.325||Math.abs(mid.z)<.03))continue
    if(stifle&&group!==6&&group!==7&&group!==9)continue
    if(!stifle&&landing&&(group<3||group>5))continue
    if(landing){used.add(x);used.add(y)}
    edges.push(x*3,y*3,1/a.distanceToSquared(b),group)
    totals[group]++
   }
   const list=new Float64Array(edges)
   const vertices=landing?Array.from(used):Array.from({length:pos.count},(_,i)=>i)
   for(const id of landing?['balanced','deep','balanced-left','deep-left']:['balanced','deep','xc']){
    const course=id==='xc'?xc:schooling,lesson=structuredClone(lessons.find(d=>d.id===id.split("-")[0]))
    const d=lesson||await (await fetch('/tests/traces/'+id+'.json')).json()
    d.c=course;d.version=lesson?14:15
    // Request a change on the approach and release the button one tick later.
    if(id.endsWith('-left')){
     const input=d.steps.findLast(e=>e.tick<=500).input
     d.steps.push({tick:500,input:input.map((x,i)=>i===5?16:x)},{tick:501,input})
     d.steps.sort((a,b)=>a.tick-b.tick)
    }
    const actor=withDetail(low,()=>pair(asset,0,course.mode,low,course)),horse=actor.horse
    const run=new Run(wasm,course,0,d.help,0,0,d)
    const ticks=stifle?Array.from({length:haunch?33:65},(_,i)=>707+(haunch?6:3)*i):landing?Array.from({length:77},(_,i)=>840+i):id==='xc'?[20500,20800,21200,21600]:[0,59,128,146,162,289,520,676,746,776,797,810,833,852,874,875,878,889,907,929]
    for(const tick of ticks){
     if(!stifle&&landing&&tick>840)run.step([])
     else run.seek(tick)
     if(run.s[0]!==tick)throw Error(id+" stopped before "+tick)
     const s=run.s
     actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s))
     if(mute)horse.morphTargetInfluences.fill(0,3,5)
     if(locked)horse.morphTargetInfluences.fill(0,5,7)
     if(lockHind)horse.morphTargetInfluences.fill(0,7,9)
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
     samples.push({id,tick,...(landing?{lead:s[8],mask:s[15]}:{}),stretch,compress,rms:rms.map((n,i)=>totals[i]?Math.sqrt(n/totals[i]):0),peak,location,tiny})
    }
   }
   results.push({mode,names,totals,samples})
  }
  return results
 },[!!process.env.LANDING||stifle,!!process.env.MUTE_BLADES,!!process.env.MUTE_ELBOW,stifle,!!process.env.MUTE_STIFLE,haunch])
 console.log(JSON.stringify(data))
 for(const r of data){
  if(stifle){
   assert.equal(r.samples.length,haunch?132:260)
   assert(r.totals.slice(6,8).every(n=>n>0))
   if(haunch){
    // Count each edge in every pose. Do not mask local collapses by
    // averaging them together with the remaining body or the other LODs.
    const cap={Cinematic:[29277,20711,22],Balanced:[5460,4685,7],Performance:[1201,1340,0]}[r.mode]
    const total=key=>r.samples.reduce((n,t)=>n+t[key].reduce((a,b)=>a+b,0),0)
    assert(total('stretch')<cap[0]&&total('compress')<cap[1])
    assert(r.samples.reduce((n,t)=>n+t.tiny,0)<=cap[2])
   }
   for(const s of r.samples)assert.equal(s.lead,s.id.endsWith('-left')?-1:1)
  }else if(process.env.LANDING){
   assert.equal(r.samples.length,308)
   for(const s of r.samples){
    assert.equal(s.lead,s.id.endsWith('-left')?-1:1)
    if(s.tick===874)assert.equal(s.mask,s.lead===1?2:8)
   }
   assert(r.totals.slice(3,6).every(n=>n>0))
  }else{
   assert.equal(r.samples.length,44)
   assert.equal(r.totals.reduce((a,b)=>a+b),{Cinematic:525000,Balanced:120000,Performance:27000}[r.mode])
  }
  for(const s of r.samples)assert(s.rms.every(Number.isFinite))
 }
}finally{await b.close()}
