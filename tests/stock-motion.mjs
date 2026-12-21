// Measure the collar in the rider head coordinate system.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 // Run the inspection in isolation from Vite's live reload client.
 await p.route('**/fitting.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'fitting.html')
 const data=await p.evaluate(async ([limit,baseline])=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const results=[]
  for(let site=0;site<limit;site++){
   const c=visit(coursesAt(site)[3],site,site%6,!!(site%2))
   const run=new Run(wasm,c,site%3,0),zones=paceSections(c)
   const actor=pair(model,site%3,c.mode,site%2===1,c)

   const {V}=await import('/web/mesh.ts')

   const hair=actor.face.getObjectByName('Coiled hair')?.geometry.attributes.position
   const swept=actor.face.getObjectByName('Swept hair')?.geometry.attributes.position
   const temple=actor.face.getObjectByName('Temple hair')?.geometry.attributes.position
   if(!swept&&!baseline)throw Error('Missing hair along the nape')
   const sample=V()
   let clearance=Infinity,breaches=0,checked=0,largest=0,secondDifference=0,last,prior,jumps=0,inFlight=false
   const dot=(p,n,i)=>p.getX(i)*n.x+p.getY(i)*n.y+p.getZ(i)*n.z
   while(!run.finished&&run.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
    if(run.s[0]<3)cmd[5]=1
    if(site%2===1&&run.s[0]===180)cmd[5]=16
    run.step(cmd)
    const s=run.s
    if(s[19]>=0&&!inFlight)jumps++
    inFlight=s[19]>=0
    if(!inFlight&&run.landingAt(s)>.085&&s[0]%30)continue
    actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
    const {torso,face,back}=actor
    const q=face.quaternion.clone().invert()
    const top=V(.016,.514,0).applyMatrix4(back.thoracic).applyQuaternion(torso.quaternion).add(torso.position).sub(face.position).applyQuaternion(q)
    const normal=V(0,1,0).transformDirection(back.thoracic).applyQuaternion(torso.quaternion).applyQuaternion(q)
    let min=Infinity
    if(hair||swept){
     for(const p of [hair,swept,temple])if(p)for(let i=0;i<p.count;i++)min=Math.min(min,dot(p,normal,i))
    }else{
     // Support point of the earlier ellipsoid, excluding the lock tubes.
     min=sample.set(-.118,-.034,0).dot(normal)-Math.hypot(normal.x*.047,normal.y*.041,normal.z*.049)
    }
    min-=top.dot(normal)
    checked++
    if(min<0)breaches++
    clearance=Math.min(clearance,min)
    const current={p:face.position.clone(),t:s[0]}
    if(last&&last.t+1===current.t){
     largest=Math.max(largest,last.p.distanceTo(current.p))
     if(prior&&prior.t+1===last.t){
      const delta=sample.copy(current.p).add(prior.p).addScaledVector(last.p,-2)
      secondDifference=Math.max(secondDifference,delta.length())
     }
    }
    prior=last;last=current
   }
   const rec=run.finish()
   results.push({site,jumps,checked,breaches,clearance,largest,secondDifference,score:rec.result.score,status:rec.result.status})
  }
  return results
 },[Number(process.env.SITES||10),!!process.env.BASELINE])
 console.table(data)
 if(data.length===10)assert.equal(data.reduce((n,a)=>n+a.jumps,0),216)
 for(const row of data){
  assert(row.score===0&&row.status===1)
  assert(row.largest<.037&&row.secondDifference<.015)
  if(!process.env.BASELINE)assert(row.breaches===0&&row.clearance>.001)
 }
}finally{await b.close()}
