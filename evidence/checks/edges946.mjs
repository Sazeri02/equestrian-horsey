import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
const tag='edge946'
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const results=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring,dressage}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {V}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rows=[],range=(a,b,h)=>Array.from({length:1+Math.floor((b-a)/h)},(_,i)=>a+i*h)
  for(const low of [true,false]){
   const model=await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')
   for(const [id,ticks] of Object.entries({school:range(619,775,1).concat(range(1650,1720,1)),c:range(3660,3705,1).concat(range(5660,5779,1)).concat(range(6771,6940,1)),contact:range(1260,1310,1),xc:[...range(21320,21410,2),...range(45774,45820,1),...range(65500,65662,1),...range(67689,67855,1)]})){
    const c=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
    const tr=id==='test'?(await (await fetch('/rounds.json')).json()).find(q=>q.id==='salute'):await (await fetch('/tests/traces/'+id+'.json')).json()
    tr.c=c;tr.version=15
    const actor=pair(model.scene,0,c.mode,low,c),r=new Run(wasm,c,0,tr.help,0,0,tr)
    const {horse}=actor,{index,attributes:{position}}=horse.geometry
    const pts=Array.from({length:position.count},(_,i)=>V().fromBufferAttribute(position,i)),faces=[],use=new Set()
    for(let f=0;f<index.count;f+=3){
     const a=index.getX(f),b=index.getX(f+1),d=index.getX(f+2)
     if(pts[a].x<.2||pts[a].y<1.12)continue
     faces.push([a,b,d]);use.add(a).add(b).add(d)
    }
    for(const tick of ticks){
     r.seek(tick)
     const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
     actor.pose(r.s,tick/120,id==='test'?ease((tick-1710)/77)*ease((1902-tick)/78):0,r.landingAt(),false,r.prepared,r.leanAt())
     actor.root.updateMatrixWorld(true)
     for(const i of use)horse.getVertexPosition(i,pts[i])
     // Index projected triangles in 5 cm cells. Each query casts across
     // the neck, just like tests/give-fit.mjs. Test all six seam lines.
     const grid=new Map()
     const cell=v=>Math.floor(20*v)
     for(const face of faces){
      const [a,b,d]=face.map(i=>pts[i])
      const xmax=cell(Math.max(a.x,b.x,d.x)),ymax=cell(Math.max(a.y,b.y,d.y))
      for(let x=cell(Math.min(a.x,b.x,d.x));x<=xmax;x++)
       for(let y=cell(Math.min(a.y,b.y,d.y));y<=ymax;y++){
        const key=1024*x+y
        if(!grid.has(key))grid.set(key,[])
        grid.get(key).push(face)
       }
     }
     let deepest=0,hit=0,total=0,where=[],spread=0
     for(const [side,straps] of actor.reins.entries())for(const [which,strap] of straps.entries()){
      const pos=strap.leather.geometry.attributes.position
      for(let seam=0;seam<6;seam++){
       const path=Array.from({length:21},(_,i)=>V().fromBufferAttribute(pos,i*6+seam))
       for(let i=1;i<40;i++){
        const t=i/2,j=Math.floor(t),v=V().lerpVectors(path[j],path[j+1],t-j)
        let max=-Infinity,min=Infinity
        for(const face of grid.get(cell(v.x)*1024+cell(v.y))||[]){
         const a=pts[face[0]],b=pts[face[1]],d=pts[face[2]]
         if(v.x<a.x&&v.x<b.x&&v.x<d.x||v.x>a.x&&v.x>b.x&&v.x>d.x||v.y<a.y&&v.y<b.y&&v.y<d.y||v.y>a.y&&v.y>b.y&&v.y>d.y)continue
         const x1=b.x-a.x,y1=b.y-a.y,x2=d.x-a.x,y2=d.y-a.y,den=x1*y2-y1*x2
         if(Math.abs(den)<1e-10)continue
         const u=((v.x-a.x)*y2-(v.y-a.y)*x2)/den,w=((v.y-a.y)*x1-(v.x-a.x)*y1)/den
         if(u<0||w<0||w+u>1)continue
         const z=a.z+u*(b.z-a.z)+w*(d.z-a.z)
         min=Math.min(z,min);max=Math.max(z,max)
        }
        total++
        const depth=Math.min(max-v.z,v.z-min)
        if(depth>0){
         hit++
         if(depth>deepest){deepest=depth;where=[side,which,seam,i,...v.toArray(),min,max]}
        }
        spread=Math.max(spread,Math.abs(v.z))
       }
      }
     }
     rows.push({low,id,tick,deepest,hit,total,where,spread})
    }
   }
  }
  return rows
 })
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/strap-'+tag+'.json',JSON.stringify(results))
 for(const id of new Set(results.map(q=>q.id))){
  const rows=results.filter(q=>q.id===id),sum=n=>rows.reduce((a,b)=>a+b[n],0)
  const w=rows.sort((a,b)=>b.deepest-a.deepest)[0]
  console.log(id,sum('hit'),'of',sum('total'),'inside. Peak mm',+(1000*w.deepest).toFixed(2),'at',w.tick,JSON.stringify(w.where.map(x=>+x.toFixed(4))))
 }
 assert.equal(results.length,2076)
 assert.equal(results.reduce((a,b)=>a+b.total,0),971568)
 console.log('Interior samples by detail, maximum depth in mm')
 for(const low of [true,false]){
  const hits=results.filter(r=>r.low===low&&r.hit>0)
  console.log(low?'Compact':'Full',hits.length,'poses',hits.reduce((n,r)=>n+r.hit,0),'samples',Math.max(0,...hits.map(r=>r.deepest*1000)))
 }
}finally{await b.close()}
