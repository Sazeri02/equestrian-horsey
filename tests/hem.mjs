import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const version=process.env.VERSION||'trial'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5197/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const rows=await p.evaluate(async([version,dense])=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring,dressage}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import(version==='096'?'/node_modules/three/examples/jsm/loaders/GLTFLoader.js':'/tests/hem-model.ts')
  const {V}=await import('/web/mesh.ts'),{saluteAt}=await import('/web/grip.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const range=(a,b,h)=>Array.from({length:1+Math.floor((b-a)/h)},(_,i)=>a+i*h)
  const rows=[]
  for(const low of [false,true]){
   const model=await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')
   for(const [id,ticks] of Object.entries({school:[0,...range(560,760,5),...range(2998,5360,51)],test:[...range(1600,1930,5),4150,7520],xc:range(21300,21480,10),c:range(2700,2890,10),contact:range(1215,1355,10)})){
    const c=id==='xc'?xc:id==='c'?ring[2]:id==='test'?dressage('test','Schooling test'):schooling
    const tr=id==='test'?(await (await fetch('/rounds.json')).json()).find(q=>q.id==='salute'):await (await fetch('/tests/traces/'+id+'.json')).json()
    tr.c=c
    const run=new Run(wasm,c,0,tr.help,0,0,tr),actor=pair(model.scene,0,c.mode,low,c)
    const hem=actor.torso.children[0].children.at(-1).geometry
    const buf=hem.attributes.position
    const pts=Array.from({length:buf.count},()=>V())
    const prev=new Float32Array(buf.array.length)
    let prevTick=-1
    const all=dense?({school:range(525,792,1),test:range(1640,1928,1),xc:range(21310,21480,1),c:range(2700,2900,1),contact:range(1240,1350,1)})[id]:ticks
    for(const tick of all){
     run.seek(tick)
     const s=run.s
     const last=tr.events.findLast(e=>e.type===12&&e.tick<=tick)
     actor.pose(s,tick/120,run.judge?saluteAt(tick,run.judge.saluteTick,run.judge.done):0,last?(tick-last.tick)/120:Infinity)
     actor.torso.updateMatrix()
     let inside=0,deep=0,worst=[],samples=0
     for(let i=0;i<pts.length;i++)pts[i].fromBufferAttribute(buf,i).applyMatrix4(actor.torso.matrix)
     for(const [j,l] of actor.limbs.entries()){
      const leg=l.legFabric.cloth.geometry
      const v=leg.attributes.position,n=l.legFabric.n
      // Surface of the actual breeches. Project each test point onto
      // the upper leg in the rider's frame and keep both depth limits.
      const tris=[]
      for(let k=0;k<6*n*(low?9:36);k+=3){
       const a=V().fromBufferAttribute(v,leg.index.getX(k)),b=V().fromBufferAttribute(v,leg.index.getX(k+1)),d=V().fromBufferAttribute(v,leg.index.getX(k+2))
       const min=Math.min(a.y,b.y,d.y),max=Math.max(a.y,b.y,d.y)
       const x=Math.min(a.x,b.x,d.x),u=Math.max(a.x,b.x,d.x)
       b.sub(a);d.sub(a)
       const inv=1/(b.x*d.y-b.y*d.x)
       if(isFinite(inv))tris.push({a,b,d,min,max,x,u,inv})
      }
      const test=(p,i)=>{
       samples++
       let lo=Infinity,hi=-Infinity
       for(const t of tris){
        if(p.y<t.min||p.y>t.max||p.x<t.x||p.x>t.u)continue
        const {a,b,d,inv}=t,px=p.x-a.x,py=p.y-a.y
        const h=(px*d.y-py*d.x)*inv,g=(py*b.x-px*b.y)*inv
        if(h<0||g<0||h+g>1)continue
        const z=a.z+h*b.z+g*d.z
        lo=Math.min(lo,z);hi=Math.max(hi,z)
       }
       const depth=Math.min(p.z-lo,hi-p.z)
       if(depth>0)inside++
       if(depth>deep){deep=depth;worst=[j,i,p.x,p.y,p.z]}
      }
      for(let i=j*buf.count/2;i<(j+1)*buf.count/2;i++)test(pts[i],i)
      const centroid=V()
      for(let k=j*hem.index.count/2;k<(j+1)*hem.index.count/2;k+=3){
       centroid.copy(pts[hem.index.getX(k)]).add(pts[hem.index.getX(k+1)]).add(pts[hem.index.getX(k+2)]).multiplyScalar(1/3)
       test(centroid,-k)
      }
     }
     let step=0
     if(prevTick>=0&&tick===prevTick+1){
      for(let i=0;i<buf.array.length;i+=3)step=Math.max(step,Math.hypot(prev[i]-buf.array[i],prev[i+1]-buf.array[i+1],prev[i+2]-buf.array[i+2]))
     }
     prev.set(buf.array)
     prevTick=tick
     rows.push({id,tick,low,inside,samples,deep,step,worst})
    }
   }
  }
  return rows
 },[version,!!process.env.DENSE])
 mkdirSync('../fitting',{recursive:true})
 writeFileSync('../fitting/hem-'+version+(process.env.DENSE?'-dense':'')+'.json',JSON.stringify(rows))
 for(const id of new Set(rows.map(r=>r.id))){
  const l=rows.filter(r=>r.id===id),worst=l.sort((a,b)=>b.deep-a.deep)[0],sum=k=>l.reduce((n,t)=>n+t[k],0)
  console.log(id,l.length,'poses',sum('inside'),'of',sum('samples'),'inside',Math.round(100000*worst.deep)/100,'mm at',worst.tick,worst.worst,'largest local step in mm',Math.max(...l.map(q=>q.step))*1000)
 }
 if(process.env.CLEAR)assert.equal(rows.reduce((n,t)=>n+t.inside,0),0,'Visible hem entered thigh')
}finally{await b.close()}
