import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await b.newPage()
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await page.waitForFunction(()=>!!window.inspect)
 const report=await page.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,dressage}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  const rows=[]
  for(const low of [false,true]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   for(const id of ['balanced','deep','test','xc']){
    const course=id==='test'?dressage('test','Schooling test'):id==='xc'?xc:schooling
    const lesson=lessons.find(d=>d.id===id),d=lesson||await (await fetch('/tests/traces/'+id+'.json')).json()
    d.c=course
    if(lesson)d.version=14
    const actor=withDetail(low,()=>pair(model,0,course.mode,low,course))
    const run=new Run(wasm,course,0,d.help,0,0,d)
    const neck=actor.rider.getObjectByName('Rider neck'),skin=actor.face.getObjectByName('Complexion')
    const g=neck.geometry,p=g.attributes.position,idx=g.index.array,point=V(),a=V(),b=V(),c=V()
    const start=id==='xc'?21100:lesson?730:100,end=id==='xc'?21550:lesson?d.ticks:370
    const tracks=[],landmarks=[]
    let maxStep=0,minMM2=Infinity,upper=0,lower=0
    const first=V(),last=V(),sides=neck.userData.sides
    function pose(){
     const s=run.s
     actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt(s))
     return [...skin.morphTargetInfluences,skin.userData.opening.x,...actor.face.position.toArray(),...actor.face.quaternion.toArray(),...first.fromBufferAttribute(p,0).toArray(),...last.fromBufferAttribute(p,p.count-1).toArray()]
    }
    run.seek(start)
    for(let tick=start;tick<=end;tick++){
     if(run.s[0]!==tick)throw Error('Pose outside replay')
     const data=pose()
     if(tracks.length)for(let i=0;i<3;i++)maxStep=Math.max(maxStep,Math.abs(data[i]-tracks.at(-1)[i]))
     if(lesson&&[746,803,833,860,875,894,910,940].includes(tick))landmarks.push([tick,data[0],data[1]])
     tracks.push(data)
     for(let i=0;i<idx.length;i+=3){
      a.fromBufferAttribute(p,idx[i]);b.fromBufferAttribute(p,idx[i+1]);c.fromBufferAttribute(p,idx[i+2])
      minMM2=Math.min(minMM2,b.sub(a).cross(c.sub(a)).length()*5e5)
     }
     const ring=(j)=>{point.set(0,0,0);for(let i=0;i<sides;i++)point.add(a.fromBufferAttribute(p,j+i));return point.divideScalar(sides)}
     upper=Math.max(upper,ring(p.count-sides).distanceTo(a.set(-.026,-.024,0).applyQuaternion(actor.face.quaternion).add(actor.face.position))*1000)
     lower=Math.max(lower,ring(0).distanceTo(a.set(.013,.47,0).applyMatrix4(actor.back.thoracic).applyQuaternion(actor.torso.quaternion).add(actor.torso.position))*1000)
     if(tick<end)run.step(new Float32Array(9))
    }
    let drift=0
    for(let tick=end;tick>=start;tick-=17){
     run.seek(tick)
     pose().forEach((v,i)=>drift=Math.max(drift,Math.abs(v-tracks[tick-start][i])))
    }
    rows.push({id,low,start,end,frames:tracks.length,minMM2,upper,lower,maxStep,drift,landmarks})
   }
  }
  return rows
 })
 console.log(JSON.stringify(report,null,2))
 for(const row of report){
  assert(row.minMM2>.01&&row.upper<.001&&row.lower<.001)
  assert(row.drift<1e-6&&row.maxStep<.12)
 }
}finally{await b.close()}
