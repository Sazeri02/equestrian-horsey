// Check the actual rigid shoe transforms after solving the animated leg.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const samples=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{ring}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{withDetail}=await import('/web/mesh.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const rounds=await (await fetch('/extension.json')).json()
  const samples=[]
  for(const version of [14,15,16,17,18,19]){
   const rows=[]
   let supports=0,anchors=0,windows=0,gap=0,slide=0,seeks=0
   for(const low of [false,true]){
    const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
    const actor=withDetail(low,()=>pair(model,1,0,low,ring[0]))
    for(const i of [2]){
     const d={...rounds,version,c:ring[0]}
     const run=new Run(wasm,ring[0],1,0,0,0,d)
     const s=run.s
     const pose=()=>{
      actor.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared)
      return JSON.stringify(actor.feet.map(f=>f.matrix.elements))
     }
     for(const event of d.events.filter(e=>e.type===3)){
      const tick=event.tick,saved=[],planted=[]
      windows++
      run.seek(tick-63)
      for(let offset=0;offset<96;offset++){
       if(offset)run.step(new Float32Array(8))
       if(s[0]!==tick-63+offset)throw Error('Unexpected tick')
       saved.push(pose())
       if(s[0]===tick&&(s[15]&5))supports++
       const heights=[]
       for(const j of [0,2]){
        const [x,y,z]=actor.feet[j].matrix.elements.slice(12,15)
        heights.push(y)
        if(!(s[15]&(1<<j))){planted[j]=null;continue}
        const u=s[1]+Math.sin(s[3])*x+Math.cos(s[3])*z,v=s[2]+Math.cos(s[3])*x-Math.sin(s[3])*z
        if(!planted[j])planted[j]=[u,v]
        slide=Math.max(slide,Math.hypot(u-planted[j][0],v-planted[j][1]))
        gap=Math.max(gap,Math.abs(y))
        anchors++
       }
       if(i===2&&!low)rows.push({tick:s[0],height:Math.min(...heights)*1000,mask:s[15]})
      }
      for(const ix of [63,62,0,74,29]){
       run.seek(tick-63+ix)
       if(pose()!==saved[ix])throw Error('Shoe mismatch at '+s[0])
       seeks++
      }
     }
    }
   }
   samples.push({version,windows,supports,anchors,gap,slide,seeks,rows})
  }
  return samples
 })
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/extension931.json',JSON.stringify(samples))
 for(const {rows,...q} of samples)console.log(q,rows[63])
 const [a,b,c,d]=samples
 for(const e of samples.slice(4)){
  assert.equal(e.supports,2)
  assert.ok(e.gap<.0005&&e.slide<.001)
  assert.equal(e.seeks,10)
  assert.equal(e.rows[63].mask&5,1)
 }
 assert.deepEqual({...d,version:16},c)
 assert.deepEqual({...c,version:15},b)
 assert.equal(b.supports,2)
 assert.ok(b.gap<.0005&&b.slide<.001)
 assert.equal(b.seeks,10)
 assert.equal(a.rows[63].mask,0)
 assert.equal(b.rows[63].mask&5,1)
}finally{await browser.close()}
