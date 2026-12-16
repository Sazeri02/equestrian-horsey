import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {V,withDetail}=await import('/web/mesh.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const model=(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,0,false)
  const ride=new Run(wasm,c,0,0)
  const zones=paceSections(c)
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0
   cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish()
  if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear round')
  const run=new Run(wasm,c,0,0,0,0,rec)
  const a=withDetail(true,()=>pair(model,0,0,true,c))
  const {landmarks}=await import("/web/limb.ts")
  const rows=[]
  for(const e of rec.events.filter(e=>e.type===3)){
   const effort=[]
   rows.push(effort)
   run.seek(e.tick-5)
   for(let n=-5;n<=22&&!run.finished;n++){
    const s=run.s
    a.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt(s))
    const poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
    const bit=V(1.336,1.5,0).applyMatrix4(a.head.matrix)
    const trunk=a.bones[0].matrix
    const croup=V(-.735,1.61,0).applyMatrix4(trunk),wither=V(.46,1.63,0).applyMatrix4(trunk)
    let error=0,socket=0,length=0
    for(let i=0;i<4;i++){
     const bind=landmarks(i),leg=bind.map((v,j)=>v.clone().applyMatrix4(a.bones[3+i*4+Math.min(3,j)].matrix))
     socket=Math.max(socket,leg[0].distanceTo(bind[0].clone().applyMatrix4(trunk)))
     for(let j=0;j<4;j++)length=Math.max(length,Math.abs(leg[j].distanceTo(leg[j+1])-bind[j].distanceTo(bind[j+1])))
     // The pastern yields under load. The rigid shoe stays on its
     // own anchor even when the lowest skin landmark moves.
     const toe=V().fromArray(s,48+i*4)
     if(V().setFromMatrixPosition(a.feet[i].matrix).distanceTo(toe)>1e-7)throw Error('Shoe drifted')
     error=Math.max(error,leg[4].distanceTo(toe))
    }
    effort.push({height:[poll.y,bit.y,croup.y,wither.y,a.face.position.y,a.limbs[0].hand.position.y],error,socket,length})
    run.step(empty())
   }
  }
  return rows
 })
 assert.equal(data.length,21)
 // Second difference of height in metres per tick squared. Check the
 // rider independently so a quieter shoulder cannot hide a wrist jerk.
 const limits=[.023,.024,.015,.019,.020,.013],peak=limits.map(()=>0)
 for(const effort of data){
  assert.equal(effort.length,28)
  for(const [j,r] of effort.entries()){
   assert(r.error<.016&&r.socket<.175&&r.length<1e-6)
   if(j<2)continue
   for(const [k,y] of r.height.entries()){
    const delta=Math.abs(y-2*effort[j-1].height[k]+effort[j-2].height[k])
    peak[k]=Math.max(delta,peak[k])
    assert(delta<limits[k])
   }
  }
 }
 console.log('Athens Challenge takeoffs',data.length,'peak changes in travel per tick in mm',peak.map(x=>+(1000*x).toFixed(2)))
}finally{await b.close()}
