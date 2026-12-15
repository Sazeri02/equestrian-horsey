import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{cinematicModel}=await import('/web/detail.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const start=performance.now(),full=cinematicModel(model),setup=performance.now()-start
  const samples=[],peak={},attachments={},original=full.getObjectByName('Thalia')
  const g=original.geometry,idx=g.index.array,{position:pos,skinIndex,skinWeight}=g.attributes
  const weights=new Float64Array(205)
  for(let j=0;j<skinIndex.array.length;j++)weights[skinIndex.array[j]]=Math.max(weights[skinIndex.array[j]],skinWeight.array[j])
  const a=V(),b=V(),c=V(),v=V()
  const points=new Float32Array(3*pos.count),faces=idx.length/3
  let grip=0,shoe=0,rig=0
  for(const id of ['balanced','deep','xc']){
   const course=id==='xc'?xc:schooling,lesson=lessons.find(d=>d.id===id)
   const d=lesson||await (await fetch('/tests/traces/'+id+'.json')).json()
   d.c=course;d.version=lesson?14:15
   const actors=[model,full].map(m=>pair(m,0,course.mode,false,course))
   const run=new Run(wasm,course,0,d.help,0,0,d)
   const horse=actors[1].horse,rest=horse.geometry.attributes.position
   if(id==='balanced'){
    const {mane,ears,nose,feet,tail}=actors[1]
    for(const [key,objects] of Object.entries({mane:[mane],ears,nose,feet,tail:[tail.mesh]})){
     let vertices=0,triangles=0
     for(const object of objects)object.traverse(o=>{
      if(!o.isMesh)return
      const g=o.geometry,n=g.attributes.position.count
      vertices+=n;triangles+=(g.index?.count||n)/3
     })
     attachments[key]={vertices,triangles}
    }
   }
   const ticks=id==='xc'?[20500,20800,21200,21600]:[0,59,128,146,162,289,520,676,746,776,797,810,833,852,874,875,878,889,907,929]
   for(const tick of ticks){
    run.seek(tick)
    const s=run.s
    for(const actor of actors){
     actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s))
     actor.root.updateMatrixWorld(true)
     for(const [i,leg] of actor.limbs.entries())grip=Math.max(grip,actor.reins[i][0].last.distanceTo(leg.hand.position))
    }
    for(let i=0;i<4;i++)for(let j=0;j<16;j++)shoe=Math.max(shoe,Math.abs(actors[0].feet[i].matrix.elements[j]-actors[1].feet[i].matrix.elements[j]))
    for(let i=0;i<21;i++)for(let j=0;j<16;j++)rig=Math.max(rig,Math.abs(actors[0].bones[i].matrix.elements[j]-actors[1].bones[i].matrix.elements[j]))
    for(const [i,joint] of horse.skeleton.bones.entries()){
     const driver=horse.skeleton.getBoneByName(joint.userData.driver)
     if(!driver)continue
     const delta=v.setFromMatrixPosition(joint.matrix).distanceTo(a.setFromMatrixPosition(driver.matrix))*1000
     peak[joint.name]=Math.max(peak[joint.name]||0,weights[i]*delta)
    }
    for(let j=0;j<pos.count;j++)horse.getVertexPosition(j,v).toArray(points,j*3)
    let min=Infinity,extreme=0,collapsed=0
    for(let j=0;j<idx.length;j+=3){
     a.fromArray(points,idx[j]*3);b.fromArray(points,idx[j+1]*3);c.fromArray(points,idx[j+2]*3)
     const area=b.sub(a).cross(c.sub(a)).length()*5e5
     min=Math.min(min,area)
     if(area<.01)collapsed++
     a.fromBufferAttribute(rest,idx[j]);c.fromBufferAttribute(rest,idx[j+2])
     const stretch=v.fromArray(points,idx[j]*3).distanceToSquared(b.fromArray(points,idx[j+2]*3))/a.distanceToSquared(c)
     if(stretch>2.25||stretch<.25)extreme++
    }
    samples.push({id,tick,mask:s[15],arc:s[19],minMM2:min,collapsed,extreme:extreme/faces})
   }
  }
  return {samples,peak,setup,grip,shoe,rig,attachments}
 })
 console.log(JSON.stringify(data))
 assert.equal(Object.keys(data.peak).length,184)
 assert(Math.min(...Object.values(data.peak))>.001)
 assert(data.samples.every(s=>s.minMM2>0))
 assert(data.grip<1e-6&&data.shoe===0&&data.rig===0)
}finally{await b.close()}
