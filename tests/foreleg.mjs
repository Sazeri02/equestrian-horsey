import {chromium} from 'playwright'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.env.VERSION||'current'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const archived=process.argv.includes('--legacy')
 const data=await p.evaluate(async archived=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring,dressage}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {V}=await import('/web/mesh.ts'),{landmarks}=await import('/web/limb.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const range=(a,b,h)=>Array.from({length:1+(b-a)},(_,i)=>a+i)
  const samples={school:range(595,765,5),contact:range(1240,1350,5),c:range(2700,2900,10),xc:range(21310,21480,10),test:range(4060,4240,10)}
  const rows=[]
  for(const low of [false,true]){
   const model=await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')
   for(const [id,ticks] of Object.entries(samples)){
    const c=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
    const tr=await (await fetch('/tests/traces/'+id+'.json')).json()
    tr.c=c;if(archived)tr.version=7
    const run=new Run(wasm,c,0,tr.help,0,0,tr),actor=pair(model.scene,0,c.mode,low,c)
    const {index,attributes:{position}}=actor.horse.geometry
    const v=Array.from({length:position.count},(_,i)=>V().fromBufferAttribute(position,i))
    const u=V(),w=V(),centroid=V()
    const area=(a,b,d)=>u.subVectors(v[b],v[a]).cross(w.subVectors(v[d],v[a])).length()
    const regions={carpus:[]},used=new Set()
    for(let i=0;i<index.count;i+=3){
     const [a,b,d]=[0,1,2].map(j=>index.getX(i+j))
     centroid.copy(v[a]).add(v[b]).add(v[d]).multiplyScalar(1/3)
     const A=area(a,b,d)
     if(centroid.x<=.25||centroid.y<.39||centroid.y>=.66||A<=.000025)continue
     regions.carpus.push([a,b,d,A])
     used.add(a).add(b).add(d)
    }
    for(const tick of ticks){
     run.seek(tick);actor.pose(run.s,tick/120,0,archived?Infinity:run.landingAt());actor.root.updateMatrixWorld(true)
     if(run.s[0]!==tick)throw Error('Trace too short for '+id+' '+tick)
     const {horse,bones,feet}=actor
     let pivot=0
     for(const [leg,first,joint] of [[1,8,19],[3,16,20]]){
      const anchor=i=>landmarks(leg)[2].applyMatrix4(bones[i].matrix)
      for(const j of [first+1,joint])if(bones[j])pivot=Math.max(pivot,anchor(first).distanceTo(anchor(j)))
     }
     used.forEach(i=>horse.getVertexPosition(i,v[i]))
     const row={xf:tick%20===0?bones.map(b=>b.matrix.toArray()):undefined,id,low,tick,pivot,joints:bones.length,shoes:feet.flatMap(f=>f.matrix.toArray())}
     for(const [name,triangles] of Object.entries(regions)){
      let small=0,large=0,flat=0,min=Infinity,max=0
      for(const [a,b,d,A] of triangles){
       const r=area(a,b,d)/A
       if(!Number.isFinite(r))throw Error('Nonfinite triangle '+id+' '+tick)
       if(r<.5)small++
       if(r>1.5)large++
       if(r<.2)flat++
       min=Math.min(min,r);max=Math.max(max,r)
      }
      row[name]={count:triangles.length,small,large,flat,min,max,tail:(small+large)/triangles.length}
     }
     rows.push(row)
    }
   }
  }
  return rows
 },archived)
 mkdirSync('../review/foreleg',{recursive:true})
 writeFileSync('../review/foreleg/surface-'+tag+'.json',JSON.stringify(data))
 assert.equal(data.length,1670)
 const poses=data.filter(r=>r.xf).map(({low,id,tick,xf})=>({low,id,tick,xf}))
 assert.equal(poses.length,90)
 if(tag==='prior'){
   writeFileSync('../review/foreleg/poses.json',JSON.stringify(poses))
 }else if(archived){
   // Keep the original sculpt fitting corpus intact. In the new poses
   // the upper forelimbs, head, neck and carpal helpers can move.
   const fit=JSON.parse(readFileSync('tools/fold/poses.json','utf8'))
   for(const [i,row] of poses.entries())for(const j of [0,3,4,5,6,10,11,12,13,14,18]){
    assert.deepEqual(row.xf[j],fit[i].xf[j],'Spine, hind limb or shoe changed at '+row.tick)
   }
   assert.deepEqual(poses,JSON.parse(readFileSync('tests/traces/reach-poses.json','utf8')),'Bone transform changed, review the fit')
   assert.equal(data.reduce((s,r)=>s+r.carpus.flat,0),0,'A fore knee face collapsed below 20%')
 }
 if(!archived&&tag!=='prior'){
   // New landing motion changes the shoulder and limb rotations, but
   // not a forefoot support. Check the skin in every presented pose.
   assert.equal(data.reduce((s,r)=>s+r.carpus.flat,0),0,'A fore knee face collapsed below 20%')
 }
 for(const row of data){
  assert.equal(row.joints,21)
  assert.ok(row.pivot<1e-6,'Carpal separation '+JSON.stringify([row.id,row.tick,row.low,row.pivot]))
  assert.ok(row.shoes.length===64&&row.shoes.every(Number.isFinite))
 }
 const baseline=process.env.REFERENCE||'../review/foreleg/surface-prior.json'
 const prior=tag!=='prior'&&existsSync(baseline)?JSON.parse(readFileSync(baseline)):null
 if(prior){
  assert.equal(data.length,prior.length)
  for(const [i,d] of data.entries()){
   const old=prior[i]
   assert.deepEqual([d.id,d.tick,d.low],[old.id,old.tick,old.low])
   // JSON serialises -0 as 0. Compare numeric values with no tolerance.
   const expected=archived||!['school','contact','c'].includes(d.id)
   assert.ok(d.shoes.every((x,j)=>x===old.shoes[j]||(!expected&&Math.floor(j/16)%2===0)),'Shoe placement changed at '+d.id+' '+d.tick)
  }
 }
 console.log(data.length,'samples. Maximum carpal pivot error (m)',Math.max(...data.map(d=>d.pivot)),prior?archived?'All shoe matrices identical':'All forefeet and non-stadium shoes identical':'No earlier comparison')
 for(const low of [false,true])for(const id of new Set(data.map(r=>r.id))){
  for(const area of ['carpus']){
   const stats=rows=>{
    const v=rows.filter(r=>r.low===low&&r.id===id).map(r=>r[area])
    return [v[0].count,100*v.reduce((s,r)=>s+r.tail,0)/v.length,100*Math.max(...v.map(r=>r.tail)),v.reduce((s,r)=>s+r.flat,0)]
   }
   const report=rows=>stats(rows).map(x=>+x.toFixed(4)).join(' ')
   console.log(low?'Compact':'Full',id,area,'faces / mean % / worst % / <.2 count',prior?report(prior)+' ->':'',report(data))
   if(!archived&&tag!=='prior'){
    // Preserve the measured surface as well as the pivot. A slimmer
    // limb should not make troublesome faces vanish from this test.
    const [faces,mean,peak]=stats(data)
    assert.equal(faces,low?649:2702)
    assert.ok(mean<(low?.8:.5)&&peak<(low?5.8:3.7),id+' knee fold exceeds the regional strain budget')
   }
   if(prior){
    const [n,mean,peak,flat]=stats(data),ref=stats(prior)
    assert.equal(n,ref[0])
    assert.equal(flat,0,id+' face below 20% of rest area')
    assert.ok(mean<=ref[1]&&peak<=ref[2],id+' regional distortion increased')
   }
  }
 }
}finally{await b.close()}