// Drive the actual simulation with and without a flying change. Retain all
// leg flags and upper body positions for complete strides on each lead.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async()=>{
  const {Sim,empty}=await import('/web/sim.ts')
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trials=[]
  for(const low of [false,true]){
   const scene=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   const a=withDetail(low,()=>pair(scene,0,schooling.mode,low,schooling))
   for(const change of [false,true]){
    const sim=new Sim(wasm,schooling),rows=[],changes=[]
    for(let t=1;t<=580;t++){
     const input=empty()
     input[5]=t<=3?1:t===305&&change?16:0
     input[6]=0
     sim.step(input,e=>{if(e.type===13)changes.push(e.tick)})
     const s=sim.state
     if(t<300)continue
     a.pose(s,t/120)
     const poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
     const bit=V(1.377,1.507,0).applyMatrix4(a.head.matrix)
     rows.push({t,lead:s[8],phase:s[7],load:s[15],speed:s[4],poll:poll.toArray(),bit:bit.toArray(),lean:a.torso.rotation.z,grip:a.limbs[0].hand.position.toArray()})
    }
    trials.push({low,change,changes,rows})
   }
  }
  return trials
 })
 const [right,left]=data
 for(const [i,trial] of data.entries()){
  const {rows,changes,change,low}=trial
  assert.equal(changes.length,change?1:0)
  if(low)assert.deepEqual(rows,data[i-2].rows)
  const starts=rows.flatMap((r,j)=>r.t>=380&&r.phase<rows[j-1].phase?[j]:[])
  assert.ok(starts.length>=3)
  for(let i=1;i<starts.length;i++){
   const stride=rows.slice(starts[i-1],starts[i])
   assert.ok(stride.every(r=>r.lead===(change?-1:1)&&r.speed===6))
   const sorted=stride.slice().sort((a,b)=>a.poll[1]-b.poll[1])
   const [dip,high]=[sorted[0],sorted.at(-1)]
   assert.equal(high.load,change?4:1)
   assert.equal(dip.load,change?2:8)
   console.log(low?'Compact':'Full',high.lead,'high',high.t,high.phase,high.load,'low',dip.t,dip.phase,dip.load)
  }
 }
 const swap=m=>((m&3)<<2)|((m&12)>>2)
 for(const [i,a] of right.rows.entries()){
  const b=left.rows[i]
  if(a.t<380)continue
  assert.equal(swap(a.load),b.load)
  for(const k of ['poll','bit','lean','grip','phase'])assert.deepEqual(a[k],b[k])
 }
 console.log('Mirrored support flags with identical poll, bit, lean and left hand on both leads from ticks 380 to 580. Change tick',left.changes[0])
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/canter-leads-'+(process.env.VERSION||'921')+'.json',JSON.stringify(data))
}finally{await browser.close()}
