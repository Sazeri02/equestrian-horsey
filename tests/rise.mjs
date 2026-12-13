// Compare the two independently built rider rigs on the same recorded inputs.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
const samples=[]
try{
 for(const url of [process.env.OLD||'http://localhost:5328/',process.env.BASE||'http://localhost:5173/']){
  if(process.env.BASELINE&&samples.length===0){
   samples.push(JSON.parse(readFileSync(process.env.BASELINE,'utf8'))[0])
   continue
  }
  const p=await browser.newPage()
  await p.goto(url+'tests/rig.html')
  await p.waitForFunction(()=>!!window.inspect)
  const result=await p.evaluate(async()=>{
   const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
   const {Run}=await import('/web/run.ts'),{expertRide}=await import('/tests/expert-ride.ts')
   const {GLTFLoader}=await import('/tests/hem-model.ts')
   const {withDetail}=await import('/web/mesh.ts')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const rounds=await (await fetch('/rounds.json')).json()
   const peaks={},rows=[],angles=[],steady=[],original=[]
   let seeks=0,windows=0,ticks=0,checks=0
   const hash=async values=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Float64Array(values)))).map(v=>v.toString(16).padStart(2,'0')).join('')
   for(const low of [false,true]){
    const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
    const actors=new Map()
    const check=async(run,name)=>{
     const key=run.course.mode+'-'+run.rec.horse
     if(!actors.has(key))actors.set(key,withDetail(low,()=>pair(model,run.rec.horse,run.course.mode,low,run.course)))
     const a=actors.get(key)
     for(const {tick,type} of run.rec.events.filter(e=>e.type===3||e.type===7)){
      const values=[],fixed=[],history=[]
      const log=(k,v,t)=>{
       if(!Number.isFinite(v))throw Error(k+' at '+t)
       if(!peaks[k]||v>peaks[k][0])peaks[k]=[v,name,t,low]
      }
      const read=(earlier=false)=>{
       const s=run.s
       a.pose(s,s[0]/120,0,run.landingAt(),earlier,run.prepared)
       return [a.torso.rotation.z,...a.face.position.toArray(),...a.limbs.flatMap(l=>[...l.hand.position.toArray(),...l.arm.position.toArray(),...l.sleeve.position.toArray()])]
      }
      windows++
      let prev
      run.seek(tick-34)
      for(let t=tick-34;t<=tick+126;t++){
       if(t>tick-34)run.step(new Float32Array(9))
       if(run.s[0]!==t)throw Error('Short trace '+name+' '+t)
       const s=run.s
       if(run.prepared!==undefined)history.push(...read(true))
       const pose=read(),lean=-pose[0]*180/Math.PI
       if(run.prepared===undefined)history.push(...pose)
       ticks++
       values.push(pose)
       fixed.push(...s,...a.torso.position.toArray(),...a.limbs.flatMap(l=>l.shoe.position.toArray()),...a.feet.flatMap(f=>f.matrix.elements))
       if(s[19]<=0||s[19]>=.493)fixed.push(...pose)
       const hands=a.limbs.map(l=>l.hand.position.clone())
       if(!low&&name==='balanced'&&t<=842)rows.push({t,lean,hands:hands.map(v=>v.toArray()),mask:s[15],arc:s[19]})
       if(!low&&type===3&&t===tick+15)angles.push(lean)
       for(const [j,l] of a.limbs.entries()){
        for(const [part,len] of [['arm',.304],['sleeve',.284],['thigh',.489],['shin',.457]])log('length',Math.abs(l[part].scale.y-len),t)
        log('rein',a.reins[j][0].last.distanceTo(l.hand.position),t)
        log('reach',l.arm.position.distanceTo(l.hand.position),t)
        checks++
        if(prev&&s[19]>0&&s[19]<.493){
         log('lean',Math.abs(prev.lean-lean),t)
         if(name==='deep')log('lateAid',Math.abs(prev.lean-lean),t)
         log('hand',prev.hands[j].distanceTo(hands[j]),t)
         log('elbow',prev.elbows[j].distanceTo(l.sleeve.position),t)
        }
       }
       prev={lean,hands,elbows:a.limbs.map(l=>l.sleeve.position.clone())}
      }
      for(const i of [49,82,34,44]){
       run.seek(tick-34+i)
       if(JSON.stringify(values[i])!==JSON.stringify(read()))throw Error('Reverse seek '+name+' '+i)
       seeks++
      }
      steady.push(await hash(fixed));original.push(await hash(history))
     }
    }
    for(const i of [2,3,4,0]){
     const d={...rounds[i],c:schooling}
     await check(new Run(wasm,schooling,d.horse,d.help,0,0,d),d.id)
    }
    for(let horse=0;horse<3;horse++)for(let n=1;n<=35;n++)await check(expertRide(wasm,13,horse,n),horse+'/'+n)
   }
   return {lowAndHigh:true,windows,ticks,checks,seeks,angles,peaks,rows,steady,original}
  })
  const {steady,original,rows,angles,...summary}=result
  console.log(url,summary,angles.length,'jumps')
  console.table([34,39,44,49,53,63,81].map(i=>({tick:rows[i].t,lean:rows[i].lean,mask:rows[i].mask})))
  samples.push(result)
  await p.close()
 }
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/rise929.json',JSON.stringify(samples))
 const [a,b]=samples
 assert.deepEqual(b.steady,a.steady)
 assert.deepEqual(b.original,a.original)
 assert.ok(b.angles.every((v,i)=>v>a.angles[i]+8))
 assert.equal(b.windows,232)
 assert.equal(b.seeks,4*b.windows)
 assert.ok(b.peaks.length[0]<1e-6&&b.peaks.rein[0]===0&&b.peaks.reach[0]<=.582001)
 assert.ok(b.peaks.lateAid[0]<3.6&&b.peaks.lean[0]<4&&b.peaks.hand[0]<.055)
 console.log('Earlier pose reproduced. Unchanged simulation, boots, seat, hooves and outside-window rider. Both detail levels and reverse seeks passed.')
}finally{await browser.close()}
