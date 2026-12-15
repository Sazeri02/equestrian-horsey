import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const page=await b.newPage()
 await page.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await page.waitForFunction(()=>!!window.inspect)
 const report=await page.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  const rows=[]
  for(const low of [false,true]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   {
    const course=schooling,d={...lessons.find(d=>d.id==='balanced'),version:14,c:course}
    const actor=withDetail(low,()=>pair(model,0,course.mode,low,course))
    const run=new Run(wasm,course,0,d.help,0,0,d)
    const neck=actor.rider.getObjectByName('Rider neck'),skin=actor.face.getObjectByName('Complexion')
    const p=neck.geometry.attributes.position,sides=neck.userData.sides
    const {Raycaster,Vector3}=await import('/node_modules/three/build/three.module.js')
    const ray=new Raycaster(),v=()=>new Vector3(),a=v(),b=v(),na=v(),nb=v()
    const angles=[]
    // Locate the crossing on each neck meridian against the morphed skull.
    // Refine the initial ray along the corresponding bent ring edge.
    for(const tick of [0,746,788,803,815,833,860,875,894,910,940]){
     run.seek(tick)
     const s=run.s
     actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt(s))
     const inv=actor.face.quaternion.clone().invert(),n=neck.geometry.attributes.normal
     // Raycast in head space, keeping the skin mesh's local identity.
     skin.matrixWorld.identity()
     const local=(i)=>v().fromBufferAttribute(p,i).sub(actor.face.position).applyQuaternion(inv)
     for(let i=0;i<sides;i++){
      a.copy(local(i))
      b.copy(local(p.count-sides+i))
      ray.set(a,b.sub(a).normalize())
      const hit=ray.intersectObject(skin,false)[0]
      if(!hit||hit.point.y>-.027||hit.point.x>.022||Math.abs(hit.point.z)<.022)continue
      let near=Infinity,edge=-1
      for(let j=i;j<p.count-sides;j+=sides){
       a.copy(local(j))
       const length=b.copy(local(j+sides)).sub(a).length()
       if(length<1e-6)continue
       const u=b.normalize().dot(v().copy(hit.point).sub(a))
       if(u<0||u>length)continue
       const gap=a.addScaledVector(b,u).distanceTo(hit.point)
       if(gap>=near)continue
       near=gap
       edge=j
      }
      if(edge<0)continue
      // A straight ray across the entire neck only estimates the
      // crossing. A flexed neck can meet the jaw on an adjacent edge.
      for(const offset of [0,1,-1,2,-2]){
       const j=edge+offset*sides
       if(j<0||j+sides>=p.count)continue
       a.copy(local(j));b.copy(local(j+sides)).sub(a)
       const length=b.length()
       ray.set(a,b.normalize())
       const exact=ray.intersectObject(skin,false)[0]
       if(!exact||exact.distance>length)continue
       na.fromBufferAttribute(n,j).lerp(nb.fromBufferAttribute(n,j+sides),exact.distance/length).normalize().applyQuaternion(inv)
       angles.push(na.angleTo(exact.normal)*180/Math.PI)
       break
      }
     }
    }
    angles.sort((a,b)=>a-b)
    rows.push({low,count:angles.length,median:angles[Math.floor(.5*angles.length)],p90:angles[Math.floor(.9*angles.length)],peak:angles.at(-1)})
   }
  }
  return rows
 })
 console.log(report)
 for(const r of report)assert(r.count>90&&r.median<3&&r.p90<6&&r.peak<10)
}finally{await b.close()}
