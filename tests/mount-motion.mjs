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
  const {visit,mounts}=await import('/content/circuit.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const lite=(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene
  const full=cinematicModel(model),results=[]
  const d=lessons.find(r=>r.id==='balanced')
  d.c=schooling;d.version=14
  const run=new Run(wasm,schooling,0,d.help,0,0,d)
  const ticks=[0,146,520,676,748,776,781,797,810,828,852,874,875,878,889,907,929,828,748]
  for(const [level,m] of [lite,model,full].entries()){
   let reference
   for(const [mount,[name]] of mounts.entries()){
    const c=visit(schooling,0,mount,false)
    const actor=withDetail(level===0,()=>pair(m,mount%3,0,level===0,c))
    const {horse,feet,bones,limbs,saddle,reins}=actor
    const p=horse.geometry.attributes.position
    let maxAnchor=0,grip=0,delta=0
    const a=V(),samples=[],seen=new Map()
    for(const [index,tick] of ticks.entries()){
     run.seek(tick)
     const s=run.s
     actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s))
     actor.root.updateMatrixWorld(true)
     const row=[...feet,saddle,...bones].flatMap(o=>o.matrixWorld.elements)
     for(const [i,leg] of limbs.entries()){
      grip=Math.max(grip,reins[i][0].last.distanceTo(leg.hand.position))
      row.push(...leg.shoe.matrixWorld.elements,...reins[i][0].first.toArray())
     }
     let hash=0
     for(let j=0;j<p.count;j+=19){
      const x=p.getX(j),y=p.getY(j)
      horse.getVertexPosition(j,a)
      if(!Number.isFinite(a.length()))throw Error('Invalid pose at '+tick)
      if(y<.59||x>=.985||(x>=-.34&&x<=.36&&y>=1.125)||(x>=.16&&x<=.36))row.push(a.x,a.y,a.z)
      for(const f of a)hash=Math.imul(hash^Math.round(f*1e6),16777619)
     }
     if(seen.has(tick)&&hash!==seen.get(tick))throw Error('Seek failed for '+name+' at '+tick)
     seen.set(tick,hash)
     samples.push(row)
     if(reference){
      if(row.length!==reference[index].length)throw Error('Lost a contact sample')
      for(let i=0;i<row.length;i++){
       const error=Math.abs(row[i]-reference[index][i])
       if(i<416)delta=Math.max(delta,error)
       else maxAnchor=Math.max(maxAnchor,error)
      }
     }
    }
    if(!mount)reference=samples
    results.push({level,name,bones:horse.skeleton.bones.length,poses:ticks.length,grip,maxAnchor,delta})
   }
  }
  return results
 })
 console.log(JSON.stringify(data))
 assert.equal(data.length,18)
 for(const m of data){
  assert.equal(m.bones,m.level===2?100:21)
  assert.equal(m.delta,0)
  assert.ok(m.grip<1e-6)
  assert.ok(m.maxAnchor<1e-6)
 }
}finally{await b.close()}
