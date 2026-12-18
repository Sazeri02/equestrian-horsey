// Trace both physical rein meshes during a clear round of Aegean lines.
// Use MOUNT=0..5, RICH=1 for Cinematic and FROM / TO for other windows.
// CORNER=1 selects Selene in the floodlit Athens Challenge turn.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const corner=!!process.env.CORNER
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const result=await p.evaluate(async ({mount,rich,from,to,corner})=>{
  const {pair}=await import('/web/pair.ts'),{visit,coursesAt}=await import('/content/circuit.ts')
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {cinematicModel}=await import('/web/detail.ts')
  const {V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const {paceSections,Pace}=await import('/content/pace.ts')
  const course=visit(coursesAt(0)[corner?3:5],0,mount,false,corner)
  const zones=corner?paceSections(course):null
  const ride=new Run(wasm,course,mount%3,0)
  while(!ride.finished&&ride.s[0]<course.limit*120){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(zones?.[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const data=ride.finish()
  if(data.result.status!==1||data.result.score)throw Error('Clear round expected')
  const r=new Run(wasm,course,mount%3,0,0,0,data)
  const model=(await new GLTFLoader().loadAsync(rich?'/thalia.glb':'/thalia-lite.glb')).scene
  const a=withDetail(!rich,()=>pair(rich?cinematicModel(model):model,mount%3,course.mode,!rich,course))
  const sample=()=>{
   const s=r.s,t=s[0]
   a.pose(s,t/120,0,r.landingAt(),false,r.prepared,r.leanAt(),r.lookAt())
   const lines=a.reins.map(([{first,last,leather}],j)=>{
    const p=leather.geometry.attributes.position
    const at=i=>V().fromBufferAttribute(p,i).add(V().fromBufferAttribute(p,i+3)).multiplyScalar(.5)
    let prev=at(0),length=0
    for(let i=6;i<p.count;i+=6){
     const pt=at(i)
     length+=pt.distanceTo(prev)
     prev=pt
    }
    const {arm,sleeve,hand}=a.limbs[j]
    const elbow=arm.position.clone().sub(sleeve.position).angleTo(hand.position.clone().sub(sleeve.position))*180/Math.PI
    const error=Math.max(first.distanceTo(at(0)),last.distanceTo(prev),prev.distanceTo(hand.position))
    const sag=(first.y+last.y)*.5-at(60).y
    return {bit:first.toArray(),hand:last.toArray(),length,sag,error,elbow}
   })
   const poll=corner?{poll:V(1.08,1.969,0).applyMatrix4(a.head.matrix).y}:{}
   return {...poll,tick:t,speed:s[4],phase:s[7],turn:r.leanAt(),landing:r.landingAt(),arc:s[19],ready:s[36],collect:s[13],lines}
  }
  const rows=[]
  r.seek(from)
  for(;r.s[0]<=to;r.step(empty())){
   if(r.finished)throw Error("Window extends beyond finish")
   rows.push(sample())
  }
  for(const i of [rows.length-1,Math.floor(rows.length/2),1,0]){
   r.seek(rows[i].tick)
   if(JSON.stringify(sample())!==JSON.stringify(rows[i]))throw Error('Seek mismatch')
  }
  return rows
 },corner?{corner,mount:3,rich:true,from:2028,to:2184}:{corner,mount:Number(process.env.MOUNT||3),rich:!!process.env.RICH,from:Number(process.env.FROM||1710),to:Number(process.env.TO||2030)})
 assert.deepEqual(errors,[])
 assert(result.every(r=>r.lines.every(l=>l.error<1e-6&&l.elbow>25&&l.elbow<166)))
 if(corner){
  const y=result.map(r=>r.poll)
  const travel=Math.max(...y)-Math.min(...y)
  console.log('Turn poll height and travel in metres',Math.min(...y),Math.max(...y),travel)
  // Guard against both the deep straight stride and an almost rigid neck.
  assert.ok(Math.min(...y)>1.94&&travel>.019&&travel<.039)
 }
 writeFileSync(process.env.OUT||'../contact.json',JSON.stringify(result))
}finally{await b.close()}
