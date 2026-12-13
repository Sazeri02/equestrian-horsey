// Compare both hands and foreleg attachments through each straight Expert practice line.
// Use independent pages to avoid sharing the pose module across versions.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
const samples=[]
try{
 const p=await browser.newPage()
 const current=process.env.BASE||'http://localhost:5173/'
 for(const version of [10,11]){
  const url=version===10?(process.env.OLD||'http://localhost:5224/'):current
  await p.goto(url+'tests/rig.html')
  await p.waitForFunction(()=>!!window.inspect)
  const result=await p.evaluate(async rev=>{
   const {pair}=await import('/web/pair.ts'),{terrain}=await import('/content/courses.ts'),{expertRide}=await import('/tests/expert-ride.ts')
   const {GLTFLoader}=await import('/tests/hem-model.ts')
   const {landmarks}=await import('/web/limb.ts')
   const {V,withDetail}=await import('/web/mesh.ts')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const peaks={},rows=[],checks=[],states=[],angles=[],progress=[]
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
      const values=[],planted=[],changes=[0,0,0,0]
      const read=()=>{
       const s=run.s
       actor.pose(s,s[0]/120,0,run.landingAt())
       return [...actor.limbs.flatMap(l=>l.hand.position.toArray()),actor.torso.rotation.z,...actor.bones.slice(0,19).flatMap(b=>b.matrix.elements)]
      }
      windows++
      for(let t=tick-44;t<tick+52;t++){
       if(t===tick-44)run.seek(t)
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
       // Compare the entire rig before launch and after the changed interval.
       if(t<tick||s[19]>.49)checks.push(...pose)
       checks.push(...actor.torso.position.toArray(),...actor.limbs.flatMap(l=>l.shoe.position.toArray()),...s.slice(0,52),...s.slice(56,60),...s.slice(64))
       const frame={t,lean:-actor.torso.rotation.z*180/Math.PI,knees:[],hooves:[],arc:s[19]}
       for(const j of [1,3]){
        const chain=landmarks(j).slice(1,4).map((v,b)=>v.applyMatrix4(actor.bones[3+4*j+b].matrix))
        const [elbow,knee,ankle]=chain
        const angle=elbow.clone().sub(knee).angleTo(ankle.clone().sub(knee))*180/Math.PI
        frame.knees.push(angle)
        frame.hooves.push(s[48+4*j+1])
        const H=V(.569,1.238,j===1?-.167:.167)
        const socket=H.clone().applyMatrix4(actor.bones[3+4*j].matrix)
        log('socket',socket.distanceTo(H.clone().applyMatrix4(actor.bones[0].matrix)),t)
        const hand=actor.limbs[(j-1)/2].hand.position
        const last=prev[j],velocity=last&&hand.clone().sub(last.hand)
        if(last&&t>=tick&&t<tick+31){
         const diff=Math.abs(last.angle-angle)
         changes[j]=Math.max(changes[j],diff)
         log('knee',diff,t)
         log('torso',Math.abs(frame.lean-last.lean),t)
         log('wrist',knee.distanceTo(last.knee),t)
         log('handToShoulder',hand.distanceTo(V(0,.419,(j===1?-.179:.179)).applyQuaternion(actor.torso.quaternion).add(actor.torso.position)),t)
         log('hand',velocity.length(),t)
         log('socketMove',socket.distanceTo(last.socket),t)
         if(last.velocity&&t>tick+2)log('stepChange',velocity.distanceTo(last.velocity),t)
        }

        prev[j]={hand:hand.clone(),socket,velocity,angle,knee,lean:frame.lean}
       }
       if(!low&&name==='0/20')rows.push(frame)
       if(!low&&t===tick+13)progress.push([frame.lean,...frame.knees])
      }
      if(!low)angles.push(changes[1],changes[3])
      for(const offset of [59,44,69,49]){
       run.seek(tick-44+offset)
       if(JSON.stringify(values[offset])!==JSON.stringify(read()))throw Error('Seek at '+run.s[0])
       seeks++
      }
     }
    }
   }
   }
   const hash=async values=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Float64Array(values)))).map(v=>v.toString(16).padStart(2,'0')).join('')
   return {angles,progress,loaded,maxGap,maxDrift,anchorsTested,rows,peaks,seeks,windows,ticks:states.length/192,state:await hash(states),unchanged:await hash(checks)}
  },version)
  console.log(version,result.loaded,result.maxGap,result.maxDrift,result.anchorsTested,result.windows,'windows',result.ticks,'ticks',result.seeks,'seeks',result.state,result.peaks)
  samples.push(result)
 }
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/fold925.json',JSON.stringify(samples))
 const [a,b]=samples
 const stats=arr=>[.5,.95,1].map(q=>[...arr].sort((x,y)=>x-y)[Math.ceil(q*arr.length)-1])
 console.log('Peak degrees per knee per tick. Median, p95 and max',stats(a.angles),stats(b.angles))
 console.log('Improved',b.angles.filter((x,i)=>x<a.angles[i]).length,'of',b.angles.length)
 console.log('Thalia at 886',a.rows[57],b.rows[57])
 assert.equal(a.unchanged,b.unchanged)
 assert.equal(a.angles.length,210)
 assert.ok(b.angles.every((x,i)=>x<a.angles[i]))
 assert.ok(b.peaks.knee[0]<8.1&&b.peaks.wrist[0]<.075)
 assert.ok(b.peaks.handToShoulder[0]<.588&&b.peaks.hand[0]<.05)
 assert.ok(b.rows[57].lean>a.rows[57].lean+6)
 assert.equal(a.loaded,210)
 assert.equal(b.loaded,210)
 assert.ok(b.windows===210&&b.ticks===96*b.windows&&b.seeks===4*b.windows)
 assert.ok(b.maxGap<.001,'Loaded hind sole height')
 assert.ok(b.maxDrift<.02,'Planted drift')
 assert.ok(b.peaks.socket[0]<.22,'Fore attachment limit')
 console.log('Both details, each hind shoe at departure, and reverse seeks passed.')
}finally{await browser.close()}
