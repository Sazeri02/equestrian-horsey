// Compare both hands and foreleg attachments through each straight Expert practice line.
// Use independent pages to avoid sharing the pose module across versions.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
const samples=[]
try{
 const p=await browser.newPage()
 const url=process.env.BASE||'http://localhost:5173/'
 for(const version of [9,10]){
  await p.goto(url+'tests/rig.html')
  await p.waitForFunction(()=>!!window.inspect)
  const result=await p.evaluate(async rev=>{
   const {pair}=await import('/web/pair.ts'),{terrain}=await import('/content/courses.ts'),{expertRide}=await import('/tests/expert-ride.ts')
   const {GLTFLoader}=await import('/tests/hem-model.ts')
   const {V,withDetail}=await import('/web/mesh.ts')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const peaks={},rows=[],checks=[],states=[]
   let seeks=0,windows=0,loaded=0,maxGap=0,maxDrift=0,anchorsTested=0
   for(const low of [false,true]){
    const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
    for(let horse=0;horse<3;horse++){
    const actor=withDetail(low,()=>pair(model,horse,2,low,expertRide(wasm,rev,horse).course))
    for(let n=1;n<=35;n++){
     const run=expertRide(wasm,rev,horse,n)
     const d=run.rec,name=horse+'/'+n
     for(const {tick,index} of d.events.filter(e=>e.type===3)){
      const prev=[],log=(k,v,t)=>{
       if(!Number.isFinite(v))throw Error(k+' at '+t)
       if(!peaks[k]||v>peaks[k][0])peaks[k]=[v,name,t,low]
      }
      const values=[],planted=[]
      const read=()=>{
       const s=run.s
       actor.pose(s,s[0]/120,0,run.landingAt())
       return actor.limbs.flatMap(l=>l.hand.position.toArray()).concat(actor.bones[0].matrix.elements)
      }
      windows++
      for(let t=tick-2;t<tick+30;t++){
       if(t===tick-2)run.seek(t)
       else run.step(new Float32Array(9))
       const s=run.s
       if(s[0]!==t)throw Error('Short trace at '+t)
       const pose=read()
       values.push(pose)
       const anchors=actor.feet.flatMap(f=>f.matrix.elements)
       if(t===tick&&s[15]&5)loaded++
       for(const j of [0,2]){
        if(!(s[15]&(1<<j))){planted[j]=null;continue}
        const [x,y,z]=actor.feet[j].matrix.elements.slice(12,15)
        const u=s[1]+Math.sin(s[3])*x+Math.cos(s[3])*z,v=s[2]+Math.cos(s[3])*x-Math.sin(s[3])*z
        maxGap=Math.max(maxGap,Math.abs(s[33]+y-terrain(u,v)))
        if(!planted[j])planted[j]=[u,v]
        maxDrift=Math.max(maxDrift,Math.hypot(u-planted[j][0],v-planted[j][1]))
        anchorsTested++
       }
       states.push(...s,...anchors)
       if(t<tick||s[19]>.16)checks.push(...pose)
       for(const j of [1,3]){
        const H=V(.569,1.238,j===1?-.167:.167)
        const socket=H.clone().applyMatrix4(actor.bones[3+4*j].matrix)
        log('socket',socket.distanceTo(H.clone().applyMatrix4(actor.bones[0].matrix)),t)
        const hand=actor.limbs[(j-1)/2].hand.position
        const last=prev[j],velocity=last&&hand.clone().sub(last.hand)
        if(last){
         log('hand',velocity.length(),t)
         log('socketMove',socket.distanceTo(last.socket),t)
         if(last.velocity&&t>tick+2)log('stepChange',velocity.distanceTo(last.velocity),t)
        }
        if(!low&&j===3&&name==='0/20')rows.push({t,gate:n,hand:hand.toArray(),step:velocity?.length()||0})
        prev[j]={hand:hand.clone(),socket,velocity}
       }
      }
      for(const offset of [10,4,17,9]){
       run.seek(tick-2+offset)
       if(JSON.stringify(values[offset])!==JSON.stringify(read()))throw Error('Seek at '+run.s[0])
       seeks++
      }
     }
    }
   }
   }
   const hash=async values=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Float64Array(values)))).map(v=>v.toString(16).padStart(2,'0')).join('')
   return {loaded,maxGap,maxDrift,anchorsTested,rows,peaks,seeks,windows,ticks:states.length/192,state:await hash(states),unchanged:await hash(checks)}
  },version)
  console.log(version,result.loaded,result.maxGap,result.maxDrift,result.anchorsTested,result.windows,'windows',result.ticks,'ticks',result.seeks,'seeks',result.state,result.peaks)
  samples.push(result)
 }
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/expert-shoes924.json',JSON.stringify(samples))
 const [a,b]=samples
 assert.equal(a.loaded,140)
 assert.equal(b.loaded,210)
 assert.ok(b.windows===210&&b.ticks===32*b.windows&&b.seeks===4*b.windows)
 assert.ok(b.maxGap<.001,'Loaded hind sole height')
 assert.ok(b.maxDrift<.02,'Planted drift')
 assert.ok(b.peaks.socket[0]<.22,'Fore attachment limit')
 console.log('Both details, each hind shoe at departure, and reverse seeks passed.')
}finally{await browser.close()}
