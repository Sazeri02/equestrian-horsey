// Drive the actual simulation with and without a flying change. Retain all
// leg flags and upper body positions for complete strides on each lead.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async quick=>{
  const {Sim,empty}=await import('/web/sim.ts')
  const {pair}=await import('/web/pair.ts'),{xc}=await import('/content/courses.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())

  const trials=[]
  for(const low of quick?[true]:[false,true]){
   const scene=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   for(let mount=0;mount<(quick?1:6);mount++){
    const a=withDetail(low,()=>pair(scene,mount%3,xc.mode,low,{...xc,circuit:{mount}}))
    for(const change of [false,true]){
     const sim=new Sim(wasm,{...xc,g:xc.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]}))}),rows=[],changes=[]
     for(let t=1;t<=650;t++){
      const input=empty()
      input[5]=t<=3||t===302?1:t===234&&change?16:0
      sim.step(input,e=>{if(e.type===13)changes.push(e.tick)})
      const s=sim.state
      if(t<224)continue
      a.pose(s,t/120)
      const poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
      const bit=V(1.377,1.507,0).applyMatrix4(a.head.matrix)
      rows.push({t,lead:s[8],phase:s[7],load:s[15],speed:s[4],poll:poll.toArray(),bit:bit.toArray(),angle:Math.atan2(bit.x-poll.x,poll.y-bit.y),lean:a.torso.rotation.z,grip:a.limbs[0].hand.position.toArray()})
     }
     trials.push({mount,low,change,changes,rows})
    }
   }
  }
  return trials
 },!!process.env.FAST)
 if(process.env.DATA)writeFileSync(process.env.DATA,JSON.stringify(data))
 let count=0,top=0,hand=0,travel=0
 for(const [i,{low,rows,changes,change}] of data.entries()){
  assert.equal(changes.length,change?1:0)
  if(low&&!process.env.FAST)assert.deepEqual(rows,data[i-12].rows)
  for(let j=1;j<rows.length;j++){
   const dist=k=>Math.hypot(...rows[j][k].map((x,d)=>x-rows[j-1][k][d]))
   top=Math.max(top,dist('poll'))
   travel=Math.max(travel,dist('bit'))
   hand=Math.max(hand,dist('grip'))
  }
  const starts=rows.flatMap((r,j)=>r.speed===9.5&&r.phase<rows[j-1].phase?[j]:[])
  assert.ok(starts.length>=3)
  for(let k=1;k<starts.length;k++){
   const stride=rows.slice(starts[k-1],starts[k])
   assert.ok(stride.every(r=>r.lead===(change?-1:1)&&r.speed===9.5))
   const ordered=stride.sort((a,b)=>a.poll[1]-b.poll[1])
   const low=ordered[0],high=ordered.at(-1)
   assert.ok(high.load&5)
   assert.ok(low.load&(change?2:8))
   assert.ok(low.poll[0]-high.poll[0]>.15)
   assert.ok(high.poll[1]-low.poll[1]>.075)
   assert.ok(Math.max(...stride.map(r=>r.angle))-Math.min(...stride.map(r=>r.angle))<.16)
   count++
  }
 }
 console.log({count,top,travel,hand})
 assert.ok(top<.022&&travel<.022&&hand<.015)
}finally{await browser.close()}
