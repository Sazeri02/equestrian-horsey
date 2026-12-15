// Measure the landing angle and hoof anchors on every Challenge course.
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
  const {landmarks}=await import('/web/limb.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=(await new GLTFLoader().loadAsync('/thalia.glb')).scene
  const results=[]
  for(let site=0;site<limit;site++){
   const c=visit(coursesAt(site)[3],site,site%6,!!(site%2))
   const guide=new Run(wasm,c,site%3,0),zones=paceSections(c)
   const actor=pair(model,site%3,c.mode,site%2===1,c)
   while(!guide.finished&&guide.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[guide.j]===Pace.Extend)
    if(guide.s[0]<3)cmd[5]=1
    if(site%2===1&&guide.s[0]===180)cmd[5]=16
    guide.step(cmd)
   }
   const rec=guide.finish()
   if(rec.result.score||rec.result.status!==1)throw Error('Guide failed '+site)
   {
    const version=17
    const run=new Run(wasm,c,site%3,0,0,0,{...rec,version})
    const p=landmarks(0)[0]
    const anchor=(bone,x,y)=>p.clone().set(x,y,0).applyMatrix4(actor.bones[bone].matrix)
    const rows=[]
    let last
    while(!run.finished&&run.s[0]<rec.ticks){
     run.step(empty())
     const s=run.s,air=s[19]>0,landing=run.landingAt(s),time=air?(s[19]-1)*s[43]:landing
     if(time<-.194||time>.235||!Number.isFinite(time))continue
     actor.pose(s,s[0]/120,0,landing,false,run.prepared,run.leanAt(s),run.lookAt(),version)
     const rump=anchor(0,-.735,1.61),withers=anchor(0,.39,1.63),poll=anchor(2,1.08,1.969)
     const seat=actor.torso.position.clone()
     let error=0,strain=0,fold=180,high=-10
     for(let i=0;i<4;i++){
      const bind=landmarks(i)
      const q=bind.map((v,j)=>v.clone().applyMatrix4(actor.bones[3+i*4+Math.min(j,3)].matrix))
      error=Math.max(error,q[4].distanceTo(p.clone().fromArray(s,48+i*4)))
      for(let j=1;j<4;j++)strain=Math.max(strain,Math.abs(q[j].distanceTo(q[j-1])-bind[j].distanceTo(bind[j-1])))
      if(i%2===0){
       fold=Math.min(fold,q[1].clone().sub(q[2]).angleTo(q[3].clone().sub(q[2]))*180/Math.PI)
       high=Math.max(high,q[2].y-q[0].y)
      }
     }
     const points=[rump,withers,poll,seat]
     const v=last&&last.tick+1===s[0]?points.map((p,j)=>p.clone().sub(last.points[j])):null
     const delta=v&&last.v?v.map((u,j)=>u.distanceTo(last.v[j])*120):[0,0,0,0]
     rows.push({tick:s[0],i:s[46],time,flight:s[43],angle:Math.atan2(rump.y-withers.y,withers.x-rump.x)*180/Math.PI,
      rump:rump.y,withers:withers.y,poll:poll.y,seat:seat.y,error,strain,fold,high,delta})
     last={tick:s[0],points,v}
    }
    results.push(rows)
   }
  }
  return results
 },Number(process.env.SITES||10))
 const windows=data.flat()
 const touch=windows.map((r,i)=>r.time===0?i:-1).filter(i=>i>=0)
 assert(touch.length>=20*data.length)
 const median=values=>(values[Math.floor((values.length-1)/2)]+values[Math.floor(values.length/2)])/2
 const summary={venues:data.length,efforts:touch.length,samples:windows.length}
 for(const k of ['withers','rump','poll','seat']){
  let stalls=0
  const changes=touch.map(i=>{
   const sample=windows.slice(i-6,i+7)
   const v=sample.slice(1).map((s,j)=>120*(s[k]-sample[j][k]))
   if(Math.max(...v)>0)stalls++
   return Math.max(...v.slice(1).map((q,j)=>Math.abs(q-v[j])))
  }).sort((a,b)=>a-b)
  summary[k]={stalls,median:median(changes),max:changes.at(-1)}
 }
 for(const k of ['error','strain','high'])summary[k]=Math.max(...windows.map(r=>r[k]))
 summary.angle=median(touch.map(i=>windows[i].angle).sort((a,b)=>a-b))
 for(const rows of data)assert.ok(rows.length>400&&rows.every(r=>r.error<1e-6&&r.strain<1e-6&&Number.isFinite(r.angle)))
 if(!process.env.BASELINE){
  assert.equal(summary.withers.stalls,0)
  assert.ok(summary.withers.median<.55&&summary.withers.max<1.5)
  assert.ok(summary.poll.max<1.8&&summary.high<0)
 }
 if(process.env.RAW)console.log(JSON.stringify(data))
 else console.log(JSON.stringify(summary,null,2))
}finally{await b.close()}
