// Inspect trunk, rider and the four IK chains at 120 Hz, including water.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async limit=>{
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
   const actor=pair(model,site%3,c.mode,false,c)

   const {landmarks}=await import('/web/limb.ts'),{V}=await import('/web/mesh.ts')
   let prev,prior
   const rows=[]
   let jump
   while(!run.finished&&run.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
    if(run.s[0]<3)cmd[5]=1
    if(site%2===1&&run.s[0]===180)cmd[5]=16
    run.step(cmd)
    const s=run.s
    const t=s[19]>=0?(s[19]-1)*s[43]:run.landingAt(s)
    if(t<-.195||t>.255)continue
    actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
    const back=actor.bones[0].matrix
    const croup=V(-.735,1.61,0).applyMatrix4(back)
    const withers=V(.46,1.63,0).applyMatrix4(back)
    let error=0,length=0,hip=0,shoulder=0
    for(let i=0;i<4;i++){
     const bind=landmarks(i),leg=bind.map((v,j)=>v.clone().applyMatrix4(actor.bones[3+i*4+Math.min(3,j)].matrix))
     const socket=leg[0].distanceTo(bind[0].clone().applyMatrix4(back))
     if(i%2)shoulder=Math.max(shoulder,socket)
     else hip=Math.max(hip,socket)
     for(let j=0;j<4;j++)length=Math.max(length,Math.abs(leg[j].distanceTo(leg[j+1])-bind[j].distanceTo(bind[j+1])))
     error=Math.max(error,leg[4].distanceTo(bind[4].fromArray(s,48+i*4)))
    }
    const current={tick:s[0],croup,head:actor.face.position.clone(),hand:actor.limbs[0].hand.position.clone()}
    if(!prev||current.tick!==prev.tick+1){
     jump={gate:s[46],pole:c.g[s[46]].k===1,penalty:s[44],step:0,change:0,rise:0,hip:0,shoulder:0,head:0,hand:0,foot:0,length:0}
     rows.push(jump)
     prior=prev=undefined
    }
    if(!t)Object.assign(jump,{tick:s[0],height:croup.y,withers:withers.y})
    if(prev){
     const dy=croup.y-prev.croup.y
     jump.step=Math.max(jump.step,Math.abs(dy))
     jump.rise=Math.max(jump.rise,dy)
     if(prior){
      jump.change=Math.max(jump.change,Math.abs(dy-prev.croup.y+prior.croup.y))
      for(const k of ['hand','head']){
       const delta=current[k].clone().add(prior[k]).addScaledVector(prev[k],-2)
       jump[k]=Math.max(jump[k],delta.length())
      }
     }
    }
    jump.hip=Math.max(jump.hip,hip)
    jump.shoulder=Math.max(jump.shoulder,shoulder)
    jump.foot=Math.max(jump.foot,error)
    jump.length=Math.max(jump.length,length)
    prior=prev;prev=current
   }
   const rec=run.finish()
   results.push({site,rows,score:rec.result.score,status:rec.result.status})
  }
  return results
 },Number(process.env.SITES||10))
 console.log(JSON.stringify(data))
 const jumps=data.flatMap(r=>r.rows)
 if(data.length===10)assert.equal(jumps.length,216)
 for(const r of data){
  assert.equal(r.status,1);assert.equal(r.score,0)
  for(const a of r.rows){
   assert(a.tick>0&&a.foot<1e-6&&a.length<1e-6)
   assert(a.hip<.06&&a.shoulder<.24)
   if(!process.env.BASELINE){
    const lifted=a.pole&&a.penalty<.08
    assert(a.height>(lifted?1.96:1.75)&&a.height<2.18)
    assert(a.step<(lifted?.03:.044)&&a.change<.015&&a.rise<.006)
    assert(a.head<.014&&a.hand<.015)
   }
  }
 }
}finally{await b.close()}
