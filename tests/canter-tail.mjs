// A grey canter through the first long bend after the Athens water.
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
  const c=visit(coursesAt(0)[3],0,3,false,true)
  const ride=new Run(wasm,c,0,0),zones=paceSections(c)
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish()
  const run=new Run(wasm,c,0,0,0,0,rec)
  const rows=[]
  for(const low of [true,false]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   const actor=pair(model,0,c.mode,low,c)
   const {tail}=actor,p=tail.mesh.geometry.attributes.position
   const v=tail.ends[0].clone(),base=v.clone()
   function sample(dt){
    run.seek(dt)
    const s=run.s
    actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
    const back=actor.bones[0].matrix
    base.fromBufferAttribute(p,0).add(v.fromBufferAttribute(p,1)).add(v.fromBufferAttribute(p,2)).divideScalar(3).applyMatrix4(back)
    return Math.round(1000*(v.copy(tail.ends[0]).applyMatrix4(back).y-base.y))
   }
   const offsets=Array.from({length:157},(_,i)=>2016+2*i)
   const forward=offsets.map(sample),reverse=offsets.reverse().map(sample).reverse()
   rows.push({low,forward,reverse})
  }
  return rows
 })
 for(const {low,forward,reverse} of data){
  const peak=Math.max(...forward),lowPoint=Math.min(...forward)
  const delta=Math.max(...forward.slice(1).map((x,i)=>Math.abs(x-forward[i])))
  console.log(low?"Compact":"Full",{peak,lowPoint,delta})
  assert(peak>270&&peak<580&&lowPoint< -680)
  assert(delta<120)
  assert.deepEqual(forward,reverse)
 }
}finally{await b.close()}
