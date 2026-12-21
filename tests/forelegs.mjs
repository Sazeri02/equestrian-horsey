// Sample the rendered bone transforms at every simulation tick in flight.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.route('**/forelegs.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'forelegs.html')
 const data=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {landmarks}=await import('/web/limb.ts'),{GLTFLoader}=await import('/tests/hem-model.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const results=[]
  for(let site=0;site<10;site++){
   const c=visit(coursesAt(site)[3],site,site%6,!!(site%2))
   const run=new Run(wasm,c,site%3,0),zones=paceSections(c)
   const actor=pair(model,site%3,c.mode,false,c)
   let elbowAngle=0,angle=0,gap=Infinity,error=0,pivot=0,deflection=0,length=0,peak=0,matched=0,poses=0,prev
   const leads=new Set()
   let difference=0,folded=0
   while(!run.finished&&run.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
    if(run.s[0]<3)cmd[5]=1
    if(site%2===1&&run.s[0]===180)cmd[5]=16
    run.step(cmd)
    const s=run.s
    if(s[19]<0){prev=null;continue}
    actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
    const knees=[1,3].map(i=>{
     const bind=landmarks(i),leg=bind.map((v,j)=>v.clone().applyMatrix4(actor.bones[3+i*4+Math.min(3,j)].matrix))
     for(let j=0;j<4;j++)length=Math.max(length,Math.abs(leg[j].distanceTo(leg[j+1])-bind[j].distanceTo(bind[j+1])))
     // The pastern yields on landing. The rigid shoe follows the
     // simulation, the last skin bone turns about the coronet.
     const base=bind[4],sole=actor.feet[i].matrix
     const point=base.clone().setFromMatrixPosition(sole)
     error=Math.max(error,point.distanceTo(base.clone().fromArray(s,48+i*4)))
     const joint=base.clone().set(.669,.078,base.z)
     const skin=joint.clone().applyMatrix4(actor.bones[6+i*4].matrix)
     pivot=Math.max(pivot,skin.distanceTo(joint.sub(base).applyMatrix4(sole)))
     deflection=Math.max(deflection,leg[4].distanceTo(point))
     const [upper,elbow,knee,ankle]=leg
     if(s[19]>.28&&s[19]<.56){
      difference+=Math.abs(knee.y-elbow.y)
      folded++
     }
     if(s[19]>.18&&s[19]<.72){
      elbowAngle=Math.max(elbowAngle,elbow.clone().sub(upper).angleTo(knee.clone().sub(elbow))*180/Math.PI)
      angle=Math.max(angle,knee.clone().sub(elbow).angleTo(ankle.clone().sub(knee))*180/Math.PI)
      gap=Math.min(gap,elbow.distanceTo(ankle))
      if(prev)peak=Math.max(peak,knee.distanceTo(prev[i>>1])*120)
     }
     return knee
    })
    if(s[19]>.32&&s[19]<.52){
     leads.add(s[8])
     const [a,b]=knees
     if(Math.hypot(a.x-b.x,a.y-b.y)<.005)matched++
     poses++
    }
    prev=knees
   }
   const rec=run.finish()
   results.push({site,leads:[...leads],score:rec.result.score,status:rec.result.status,jumps:rec.events.filter(e=>e.type===4).length,angle,elbowAngle,gap,peak,matched,poses,error,pivot,deflection,length,folded,meanOffset:difference/folded})
  }
  return results
 })
 console.log(JSON.stringify(data))
 for(const a of data){
  assert.equal(a.status,1)
  assert.equal(a.score,0)
  assert(a.jumps>=21&&a.poses>300)
  assert(a.error<1e-6&&a.pivot<1e-6&&a.length<1e-6)
  assert(a.deflection>.015&&a.deflection<.020)
  assert.deepEqual(a.leads,[a.site%2?-1:1])
  assert(a.angle<154&&a.elbowAngle<152&&a.gap>.23)
  assert(a.folded>1200&&a.meanOffset<.046)
  assert(a.matched<a.poses*.12&&a.peak<10.2)
 }
}finally{await b.close()}
