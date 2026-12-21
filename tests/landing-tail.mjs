// Check all visible ends through first support and the next combination entry.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.route('**/landing.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'landing.html')
 const data=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const results=[]
  for(let site=0;site<10;site++){
   const c=visit(coursesAt(site)[3],site,site%6,!!(site%2))
   const run=new Run(wasm,c,site%3,0),zones=paceSections(c)
   const actor=pair(model,site%3,c.mode,false,c)
   const {tail}=actor,p=tail.mesh.geometry.attributes.position
   const v=tail.ends[0].clone(),w=v.clone(),base=v.clone(),prev=tail.ends.map(()=>v.clone())
   let step=0,onset=0,completed=0,maxAge=-1,minAge=1,top=-2,lowest=Infinity,peak=-2,at=0,frames=0,last=-2,jumps=0,where=0

   while(!run.finished&&run.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
    if(run.s[0]<3)cmd[5]=1
    if(site%2===1&&run.s[0]===180)cmd[5]=16
    run.step(cmd)
    const s=run.s

    const touch=s[19]>=0?(s[19]-1)*s[43]:run.landingAt(s)
    if(touch<-.32&&s[19]>.04||touch>.65)continue
    actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
    const back=actor.bones[0].matrix
    base.fromBufferAttribute(p,0).add(v.fromBufferAttribute(p,1)).add(v.fromBufferAttribute(p,2)).divideScalar(3).applyMatrix4(back)
    if(s[19]>=0&&s[19]<.01){peak=-2;jumps++}
    for(let i=0;i<tail.ends.length;i++){
     w.copy(tail.ends[i]).applyMatrix4(back)
     if(s[0]===last+1){
      const dist=prev[i].distanceTo(w)
      if(s[19]>=0&&s[19]<.01)onset=Math.max(onset,dist)
      if(dist>step){step=dist;where=s[0]}
     }
     prev[i].copy(w)
    }
    if(touch>=-.22&&touch<.29){
     const rise=prev[0].y-base.y
     if(rise>peak){peak=rise;at=touch}
     top=Math.max(top,rise)
    }
    if(touch>=.29&&touch<.29+1/120){
     lowest=Math.min(lowest,peak)
     maxAge=Math.max(maxAge,at);minAge=Math.min(minAge,at);completed++
    }
    frames++;last=s[0]
   }
   const rec=run.finish()
   results.push({site,frames,jumps,score:rec.result.score,status:rec.result.status,step,onset,where,lowest,top,minAge,maxAge,completed})
  }
  return results
 })
 console.log(JSON.stringify(data))
 assert.equal(data.reduce((n,r)=>n+r.jumps,0),216)
 for(const r of data){
  assert.equal(r.score,0);assert.equal(r.status,1)
  assert.equal(r.completed,r.jumps)
  assert(r.top<1&&r.lowest>-.53)
  assert(r.minAge>0&&r.maxAge<.25)
  assert(r.step<.13)
 }
}finally{await b.close()}
