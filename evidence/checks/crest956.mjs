// Inspect the live bound locks, including the dressage knots and the
// lighter mesh used for comparison ghosts. No camera or GPU needed.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const rows=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,dressage}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{cinematicModel}=await import('/web/detail.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const base=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const lite=(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene
  const result=[]
  for(const [name,asset] of [['Performance',lite],['Balanced',base],['Cinematic',cinematicModel(base)]]){
   const low=name==='Performance'
   for(const id of ['school','test']){
    const course=id==='school'?schooling:dressage('test','Schooling test')
    const d=await (await fetch('/tests/traces/'+id+'.json')).json()
    d.c=course
    const actor=withDetail(low,()=>pair(asset,0,course.mode,low,course))
    const ride=new Run(wasm,course,0,d.help,0,0,d)
    let err=0,vertices=0,travel=0,shared=true,spread=0
    const sum=V(),v=V(),prev=V(),q=V(),local=V()
    const ticks=id==='test'?[0,200,550,1200,2400]:[620,730,800,850,875,914]
    for(const tick of ticks){
     ride.seek(tick)
     const s=ride.s
     actor.pose(s,s[0]/120,0,ride.landingAt(s))
     actor.root.updateMatrixWorld(true)
     sum.set(0,0,0)
     let count=0
     for(const lock of actor.mane.children){
      shared=shared&&lock.skeleton===actor.horse.skeleton
      const {position,skinIndex,skinWeight}=lock.geometry.attributes
      for(let i=0;i<position.count;i++){
       let total=0
       for(let j=4*i;j<4*i+4;j++){
        const w=skinWeight.array[j]
        if(w<0||!Number.isFinite(w)||skinIndex.array[j]>2)throw Error('Unexpected mane influence')
        total+=w
       }
       err=Math.max(err,Math.abs(total-1))
       lock.getVertexPosition(i,v)
       local.copy(v).applyMatrix4(lock.matrixWorld)
       actor.root.worldToLocal(local)
       sum.add(local)
       q.fromBufferAttribute(position,i).applyMatrix4(actor.bones[1].matrix)
       spread=Math.max(spread,q.distanceTo(local))
       count++
      }
     }
     vertices=count;sum.divideScalar(count)
     if(tick!==ticks[0])travel=Math.max(travel,sum.distanceTo(prev))
     prev.copy(sum)
    }
    result.push({name,id,ticks,vertices,shared,maxWeightError:err,peakCentroidTravelM:travel,peakDifferenceFromRigidNeckM:spread})
   }
  }
  return result
 })
 assert.equal(rows.length,6)
 for(const r of rows)assert(r.shared&&r.maxWeightError<1e-6&&r.vertices>0&&r.peakCentroidTravelM>.001&&r.peakDifferenceFromRigidNeckM>.001&&r.peakDifferenceFromRigidNeckM<.5)
 console.log(JSON.stringify(rows,null,2))
}finally{await b.close()}
