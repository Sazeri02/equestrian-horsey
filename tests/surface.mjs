import {chromium} from 'playwright'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const tag=process.env.VERSION||'current'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring,dressage}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
  const {V}=await import('/web/mesh.ts'),{landmarks}=await import('/web/limb.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const range=(a,b,h)=>Array.from({length:1+(b-a)/h},(_,i)=>a+i*h)
  const samples={school:range(595,765,5),contact:range(1240,1350,5),c:range(2700,2900,10),xc:range(21310,21480,10),test:range(4060,4240,10)}
  const rows=[]
  for(const low of [false,true]){
   const model=await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')
   for(const [id,ticks] of Object.entries(samples)){
    const c=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
    const tr=await (await fetch('/tests/traces/'+id+'.json')).json()
    tr.c=c
    const run=new Run(wasm,c,0,tr.help,0,0,tr),actor=pair(model.scene,0,c.mode,low,c)
    const {index,attributes:{position}}=actor.horse.geometry
    const v=Array.from({length:position.count},(_,i)=>V().fromBufferAttribute(position,i))
    const u=V(),w=V(),centroid=V()
    const area=(a,b,d)=>u.subVectors(v[b],v[a]).cross(w.subVectors(v[d],v[a])).length()
    const regions={chest:[],carpus:[]},used=new Set()
    for(let i=0;i<index.count;i+=3){
     const [a,b,d]=[0,1,2].map(j=>index.getX(i+j))
     centroid.copy(v[a]).add(v[b]).add(v[d]).multiplyScalar(1/3)
     const A=area(a,b,d)
     if(centroid.x<=.25||centroid.y<.39||centroid.y>=1.395||A<=.000025)continue
     regions[centroid.y<.66?'carpus':'chest'].push([a,b,d,A])
     used.add(a).add(b).add(d)
    }
    for(const tick of ticks){
     run.seek(tick);actor.pose(run.s);actor.root.updateMatrixWorld(true)
     if(run.s[0]!==tick)throw Error('Trace too short for '+id+' '+tick)
     const {horse,bones,feet}=actor
     let pivot=0
     for(const [leg,first,joint] of [[1,8,19],[3,16,20]]){
      const anchor=i=>landmarks(leg)[2].applyMatrix4(bones[i].matrix)
      for(const j of [first+1,joint])if(bones[j])pivot=Math.max(pivot,anchor(first).distanceTo(anchor(j)))
     }
     used.forEach(i=>horse.getVertexPosition(i,v[i]))
     const row={id,low,tick,pivot,joints:bones.length,shoes:feet.flatMap(f=>f.matrix.toArray())}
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
 })
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/surface-'+tag+'.json',JSON.stringify(data))
 assert.equal(data.length,232)
 for(const row of data){
  assert.equal(row.joints,tag==='093'?19:21)
  assert.ok(row.pivot<1e-6,'Carpal separation '+JSON.stringify([row.id,row.tick,row.low,row.pivot]))
  assert.ok(row.shoes.length===64&&row.shoes.every(Number.isFinite))
 }
 const baseline=process.env.REFERENCE||'../review/surface-093.json'
 const prior=tag!=='093'&&existsSync(baseline)?JSON.parse(readFileSync(baseline)):null
 if(prior){
  assert.equal(data.length,prior.length)
  for(const [i,d] of data.entries()){
   const old=prior[i]
   assert.deepEqual([d.id,d.tick,d.low],[old.id,old.tick,old.low])
   // JSON serialises -0 as 0. Compare numeric values with no tolerance.
   assert.ok(d.shoes.every((x,j)=>x===old.shoes[j]),'Shoe placement changed at '+d.id+' '+d.tick)
  }
 }
 console.log(data.length,'samples. Maximum carpal pivot error (m)',Math.max(...data.map(d=>d.pivot)),prior?'All shoe matrices identical':'No earlier comparison')
 for(const low of [false,true])for(const id of new Set(data.map(r=>r.id))){
  for(const area of ['chest','carpus']){
   const stats=rows=>{
    const v=rows.filter(r=>r.low===low&&r.id===id).map(r=>r[area])
    return [v[0].count,100*v.reduce((s,r)=>s+r.tail,0)/v.length,100*Math.max(...v.map(r=>r.tail)),v.reduce((s,r)=>s+r.flat,0)]
   }
   const report=rows=>stats(rows).map(x=>+x.toFixed(4)).join(' ')
   console.log(low?'Compact':'Full',id,area,'faces / mean % / worst % / <.2 count',prior?report(prior)+' ->':'',report(data))
   if(prior&&id==='school')assert.ok(stats(data)[1]<stats(prior)[1],area+' mean distortion did not improve')
  }
 }
}finally{await b.close()}
