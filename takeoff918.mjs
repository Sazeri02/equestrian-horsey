import { chromium } from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const result=await p.evaluate(async()=>{
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts'),{landmarks}=await import('/web/limb.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const d=await (await fetch('/tests/traces/school.json')).json();d.c=schooling
  const results=[]
  for(const low of [false,true]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   const a=withDetail(low,()=>pair(model,0,schooling.mode,low,schooling))
   const run=new Run(wasm,schooling,0,d.help,0,0,d)
   function read(){
    const s=run.s,t=s[0]
    a.pose(s,t/120,0,run.landingAt())
    const back=a.bones[0].matrix
    const bit=V(1.377,1.507,0).applyMatrix4(a.head.matrix)
    const base=V(.575,1.46,0).applyMatrix4(back)
    const poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
    const knees=[1,3].map(i=>landmarks(i)[2].applyMatrix4(a.bones[5+i*4].matrix))
    const rad=180/Math.PI
    return {tick:t,phase:s[19],inclination:Math.atan2(poll.y-base.y,poll.x-base.x)*rad,faceFromVertical:Math.atan2(bit.x-poll.x,poll.y-bit.y)*rad,dx:bit.x-poll.x,dy:bit.y-poll.y,poll:poll.toArray(),bit:bit.toArray(),grip:a.limbs[0].hand.position.toArray(),kneeGap:Math.min(...knees.map(k=>Math.hypot(k.x-bit.x,k.y-bit.y)))}
   }
   const rows=[]
   for(run.seek(564);run.s[0]<=840;run.step(empty()))rows.push(read())
   for(const t of [705,650,700,622,679,680,681,629,653,642,615,716,723,675,680]){
    run.seek(t)
    if(JSON.stringify(rows[t-564])!==JSON.stringify(read()))throw Error("Changed after seek at "+t)
   }
   results.push(rows)
  }
  return results
 })
 assert.deepEqual(result[0],result[1])
 console.log('277 pairs, full/compact match. 30 exact seeks')
 const rows=result[0]
 for(const {tick:t,phase:f,inclination:n,faceFromVertical:a,dx,kneeGap:g} of rows)
 if((t%5===0&&t>=615&&t<=745)||[629,634,654,669,679,716,723].includes(t))console.log(t,f.toFixed(2),n.toFixed(1),a.toFixed(1),dx.toFixed(3),g.toFixed(3))
 console.log("minGap",Math.min(...rows.map(r=>r.kneeGap)))
 writeFileSync('../review/takeoff-'+(process.env.VERSION||'918')+'.json',JSON.stringify(rows))
} finally {await b.close()}
