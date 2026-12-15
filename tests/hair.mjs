// Measure the actual moving geometry perpendicular to the central lock.
// Projecting a fixed world-space box would miss a collapse during a flick.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const tag=process.env.VERSION||'current'
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const out=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring,dressage}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {V}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const report=[]
  for(const low of [false,true]){
   const model=await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')
   for(const [id,start,end] of [['school',564,840],['contact',1215,1350],['c',2730,2940],['xc',21300,21540],['test',4080,4220]]){
    const c=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
    const data=await (await fetch('/tests/traces/'+id+'.json')).json();data.c=c
    const run=new Run(wasm,c,0,data.help,0,0,data),actor=pair(model.scene,0,c.mode,low,c)
    const tail=actor.tail,pos=tail.mesh.geometry.getAttribute('position'),count=tail.ends.length,n=pos.count/(3*count)-1
    const stations=[.26,.46,.65,.82].map(f=>Math.round(f*n))
    const point=(i,j)=>{
     const at=(i*(n+1)+j)*3
     return V().fromBufferAttribute(pos,at).add(V().fromBufferAttribute(pos,at+1)).add(V().fromBufferAttribute(pos,at+2)).multiplyScalar(1/3)
    }
    const rows=[],cache=new Map(),step=new Float32Array(9)
    const pose=()=>actor.pose(run.s,run.s[0]/120,0,run.landingAt())
    let prev,tipStep=0
    run.seek(start)
    for(let t=start;t<=end;t++){
     pose()
     if(t===start||t===end||t===((start+end)>>1)||t===723)cache.set(t,pos.array.slice())
     const back=actor.bones[0].matrix
     const tip=point(0,n).applyMatrix4(back),root=point(0,0).applyMatrix4(back)
     if(prev)for(let i=0;i<count;i++)tipStep=Math.max(tipStep,prev[i].distanceTo(tail.ends[i].clone().applyMatrix4(back)))
     prev=tail.ends.map(x=>x.clone().applyMatrix4(back))
     const widths=stations.map(j=>{
      const T=point(0,j+1).sub(point(0,j-1)).normalize(),u=V(-T.y,T.x,0).normalize(),v=V().crossVectors(T,u)
      const ps=Array.from({length:count},(_,i)=>point(i,j))
      const diameters=Array.from({length:12},(_,k)=>{
       const a=Math.PI*k/12,axis=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
       const proj=ps.map(p=>p.dot(axis))
       return Math.max(...proj)-Math.min(...proj)
      })
      return Math.min(...diameters)
     })
     rows.push({t,widths,height:tip.y-root.y,lateral:tip.z-root.z})
     if(t<end)run.step(step)
    }
    for(const [t,buf] of [...cache].reverse()){
     run.seek(t);pose()
     if(buf.some((v,i)=>v!==pos.array[i]))throw Error('Tail failed to scrub at '+id+' '+t)
    }
    report.push({id,low,count,steps:n,tipStep,rows})
   }
  }
  return report
 })
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/hair-'+tag+'.json',JSON.stringify(out))
 for(const d of out){
  const w=d.rows.map(r=>Math.min(...r.widths)),min=Math.min(...w),t=d.rows[w.indexOf(min)].t
  const low=w.filter(v=>v<.08).length
  const peak=Math.max(...d.rows.map(r=>r.height))
  console.log(d.id,d.low?'compact':'full',d.rows.length,'min mm',(min*1000).toFixed(2),'at',t,'below 80 mm',low,'peak m',peak.toFixed(3),'max tip step m',d.tipStep.toFixed(4))
  if(process.argv.includes('--check')){
   assert.ok(min>.085,d.id+' lost hair volume at '+t)
   assert.ok(d.tipStep<.069,d.id+' abrupt tip movement')
   if(d.id==='school'){
    assert.ok(peak>-.65&&peak<-.2&&d.rows.at(-1).height<-1,'Lift and settle')
    assert.ok(Math.max(...d.rows.filter(r=>r.t>719&&r.t<757).map(x=>Math.abs(x.lateral)))>.22,'No lateral release')
   }
  }
 }
}finally{await b.close()}
