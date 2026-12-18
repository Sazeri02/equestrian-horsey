// Track a long lock through landing at the Athens village fence.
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
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,0,false)
  const ride=new Run(wasm,c,0,0),zones=paceSections(c)
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish(),index=c.g.findIndex(g=>g.num===12&&g.k===1)
  const takeoff=rec.events.find(e=>e.type===3&&e.index===index).tick
  const run=new Run(wasm,c,0,0,0,0,rec)
  const rows=[]
  for(const low of [true,false]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   const actor=pair(model,0,c.mode,low,c)
   const {tail}=actor,p=tail.mesh.geometry.attributes.position
   const v=tail.ends[0].clone(),base=v.clone()
   function sample(dt){
    run.seek(takeoff+dt)
    const s=run.s
    actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
    const back=actor.bones[0].matrix
    base.fromBufferAttribute(p,0).add(v.fromBufferAttribute(p,1)).add(v.fromBufferAttribute(p,2)).divideScalar(3).applyMatrix4(back)
    return Math.round(1000*(v.copy(tail.ends[0]).applyMatrix4(back).y-base.y))
   }
   const offsets=[90,110,125,140,165]
   const forward=offsets.map(sample),reverse=offsets.reverse().map(sample).reverse()
   rows.push({low,forward,reverse})
  }
  return rows
 })
 for(const {low,forward,reverse} of data){
  console.log(low?'Compact':'Full',forward)
  assert.deepEqual(forward,reverse)
  const [approach,contact,peak,carry,settled]=forward
  assert(approach< -400&&contact>0&&contact<300)
  assert(peak>500&&peak<800&&carry>175&&carry<400)
  assert(settled< -850)
 }
}finally{await b.close()}
