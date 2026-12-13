// Run with the development server on localhost:5330. Check loaded shoe
// vertices against terrain, plus two contact points on each rider's boot.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await page.waitForFunction(()=>!!window.inspect)
 const report=await page.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,terrain}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{cinematicModel}=await import('/web/detail.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  const full=cinematicModel((await new GLTFLoader().loadAsync('/thalia.glb')).scene)
  const results=[]
  for(const id of ['balanced','deep','xc']){
   const course=id==='xc'?xc:schooling
   const lesson=lessons.find(d=>d.id===id)
   const d=lesson||await (await fetch('/tests/traces/xc.json')).json()
   d.c=course;d.version=lesson?14:15
   const actor=pair(full,0,course.mode,false,course)
   const run=new Run(wasm,course,0,d.help,0,0,d)
   const start=lesson?550:20500,end=lesson?940:21600
   run.seek(start)
   const gaps=[],v=V(),iron=V(),q=V()
   let reinMM=0,strapMM=0,treadMM=0,peak={tick:0,limb:0,mm:0}
   for(let t=start;t<=end;t++){
    const s=run.s
    if(t!==s[0])throw Error('Unexpected end of ride')
    actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s))
    actor.root.updateMatrixWorld(true)
    for(const [i,leg] of actor.limbs.entries()){
     const {shoe,hand,leather,footwearSet:f}=leg
     const sole=f.soleGeometry.attributes.position,tread=f.treadGeometry.attributes.position
     let base=Infinity,top=-Infinity
     for(let j=0;j<sole.count;j++)base=Math.min(base,sole.getY(j))
     for(let j=0;j<tread.count;j++)top=Math.max(top,tread.getY(j)*f.treadScale.y+f.treadOrigin.y)
     for(const z of [-.035,.035]){
      v.set(f.treadOrigin.x,base,z).applyMatrix4(shoe.matrixWorld)
      iron.set(f.treadOrigin.x,top,z).applyMatrix4(shoe.matrixWorld)
      treadMM=Math.max(treadMM,1000*v.distanceTo(iron))
     }
     strapMM=Math.max(strapMM,1000*v.set(0,1,0).applyMatrix4(leather.matrixWorld).distanceTo(q.copy(f.loop).applyMatrix4(shoe.matrixWorld)))
     reinMM=Math.max(reinMM,1000*actor.reins[i][0].last.distanceTo(hand.position))
    }
    for(let i=0;i<4;i++)if(s[15]&(1<<i)){
     const shoe=actor.feet[i].children.find(c=>c.isMesh)
     const points=shoe.geometry.attributes.position
     let min=Infinity
     for(let j=0;j<points.count;j++)if(Math.abs(points.getY(j))<1e-6){
      v.fromBufferAttribute(points,j).applyMatrix4(shoe.matrixWorld)
      min=Math.min(min,1000*(v.y-(lesson?0:terrain(v.x,-v.z))))
     }
     gaps.push(min)
     if(Math.abs(min)>Math.abs(peak.mm))peak={tick:t,limb:i,mm:min}
    }
    run.step(new Float32Array(9))
   }
   const sorted=gaps.map(Math.abs).sort((a,b)=>a-b)
   results.push({id,start,end,poses:end-start+1,loadedShoes:gaps.length,minMM:Math.min(...gaps),maxMM:Math.max(...gaps),p95absoluteMM:sorted[Math.floor(.95*sorted.length)],peak,reinMM,strapMM,treadMM})
  }
  return results
 })
 console.log(JSON.stringify(report,null,2))
 for(const r of report){
  assert(r.loadedShoes>0&&r.treadMM<.001&&r.strapMM<.001&&r.reinMM<.001)
  assert(Number.isFinite(r.p95absoluteMM))
 }
}finally{await browser.close()}
