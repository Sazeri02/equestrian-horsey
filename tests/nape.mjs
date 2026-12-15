// Compare neighbouring rings below the jaw through the first effort and a turn.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 const result=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json()
  data.c=schooling
  const rows=[]
  for(const low of [false,true]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   for(const rider of [0,1,2]){
    const actor=withDetail(low,()=>pair(model,rider,0,low,schooling))
    const r=new Run(wasm,schooling,0,data.help,0,0,data)
    const neck=actor.rider.getObjectByName('Rider neck'),sides=neck.userData.sides
    const p=neck.geometry.attributes.position
    const v=V(),u=V(),w=V(),inv=actor.face.quaternion.clone()
    const previous=new Float32Array(3*p.count),angles=[],speed=[]
    for(const start of [550,1790]){
     for(let tick=start;tick<=start+220;tick++){
      r.seek(tick);const s=r.s
      actor.pose(s,tick/120,0,r.landingAt(),false,r.prepared,r.leanAt(),r.lookAt())
      const normal=neck.geometry.attributes.normal
      inv.copy(actor.face.quaternion).invert()
      for(let i=0;i<p.count;i++){
       v.fromBufferAttribute(p,i).sub(actor.face.position).applyQuaternion(inv)
       u.fromBufferAttribute(normal,i)
       if(i+sides<p.count&&v.y<-.076&&Math.abs(v.z)>.032){
        angles.push(u.angleTo(w.fromBufferAttribute(normal,i+sides))*180/Math.PI)
        if(tick!==start)speed.push(u.angleTo(w.fromArray(previous,3*i))*180/Math.PI)
       }
       u.toArray(previous,3*i)
      }
     }
    }
    const stats=a=>{
     if(!a.every(Number.isFinite))throw Error('Invalid angle')
     a.sort((x,y)=>x-y)
     return [a[Math.floor(.95*a.length)],a[Math.floor(.99*a.length)],a.at(-1)]
    }
    const [p95,p99,max]=stats(angles),[,motion,peak]=stats(speed)
    rows.push({rider,low,samples:angles.length,p95,p99,max,motion,peak})
   }
  }
  return rows
 })
 console.table(result)
 for(const r of result)assert(r.samples>8000&&r.p95<(r.low?40:16)&&r.max<(r.low?65:23)&&r.motion<3.5&&r.peak<16)
}finally{await b.close()}
