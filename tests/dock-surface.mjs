// Check the seating of every lock against the animated croup. Units in mm.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {cinematicModel}=await import('/web/detail.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const results=[]
  const {V}=await import('/web/mesh.ts')
  const rich=cinematicModel(model)
  const {Ray}=await import('/node_modules/three/build/three.module.js')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const c=visit(coursesAt(0)[3],0,0,false)
  const sim=new Run(wasm,c,0,0)
  const zones=paceSections(c)
  while(!sim.finished&&sim.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0
   cmd[2]=Number(zones[sim.j]===Pace.Extend)
   if(sim.s[0]<3)cmd[5]=1
   sim.step(cmd)
  }
  const rec=sim.finish(),take=rec.events.find(e=>e.type===3&&e.index===11).tick
  for(const [mode,asset] of [['Compact',(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene],['Regular',model],['Cinematic',rich]]){
   const run=new Run(wasm,c,0,0,0,0,rec),actor=pair(asset,0,c.mode,mode==='Compact',c)
   const {horse,tail}=actor
   const p=horse.geometry.attributes.position,idx=horse.geometry.index.array
   const ids=new Set(),tri=[]
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i]
    if(p.getX(a)>-.615||p.getY(a)<1.175||Math.abs(p.getZ(a))>.21)continue
    for(let j=i;j<i+3;j++){ids.add(idx[j]);tri.push(idx[j])}
   }
   const hair=tail.mesh.geometry.attributes.position,points=Array.from({length:p.count},()=>V())
   const ray=new Ray(V(),V(1,0,0)),pt=V(),inv=horse.matrixWorld.clone()
   const samples=[]
   for(const tick of [0,420,take-20,take,take+16,take+44,take+76,take+90,take+110,take+125,take+140,take+170]){
    run.seek(tick)
    actor.pose(run.s,tick/120,0,run.landingAt(run.s),false,run.prepared,run.leanAt(run.s),run.lookAt())
    actor.root.updateMatrixWorld(true)
    inv.copy(tail.mesh.matrixWorld).invert().multiply(horse.matrixWorld)
    for(const j of ids)horse.getVertexPosition(j,points[j]).applyMatrix4(inv)
    const stride=hair.count/tail.ends.length,a=V(),depth=[],width=[]
    for(let i=0;i<tail.ends.length;i++){
     a.set(0,0,0)
     for(let k=0;k<3;k++)a.add(pt.fromBufferAttribute(hair,stride*i+k))
     a.multiplyScalar(1/3)
     ray.origin.set(-2,a.y,a.z)
     let x=Infinity
     for(let j=0;j<tri.length;j+=3)
      if(ray.intersectTriangle(points[tri[j]],points[tri[j+1]],points[tri[j+2]],false,pt))x=Math.min(x,pt.x)
     if(!Number.isFinite(x))throw Error('Outside croup')
     depth.push(Math.round((a.x-x)*1000))
     width.push(a.z)
    }
    samples.push({tick,centre:depth[0],min:Math.min(...depth),outside:depth.filter(d=>d<0).length,
     width:Math.round(1000*(Math.max(...width)-Math.min(...width)))})
   }
   results.push({mode,take,samples})
  }
  return results
 })
 console.log(JSON.stringify(data))
 for(const r of data){
  assert.equal(r.take,8627)
  if(!process.argv.includes('--baseline'))for(const s of r.samples){
   assert.ok(s.min>=1)
   assert.ok(s.width>105&&s.width<170)
  }
 }
}finally{await b.close()}
