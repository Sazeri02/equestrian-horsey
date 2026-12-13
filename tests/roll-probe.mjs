// Serve the 0.9.26 source on port 5226 and current source on 5173.
// Measure the bearing edge independently of the sole origin. Compare
// identical simulation frames, body matrices, rider hands and both hind feet.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
const versions=[]
try{
 for(const base of [process.env.OLD||'http://localhost:5226/',process.env.BASE||'http://localhost:5173/']){
  const p=await browser.newPage()
  await p.goto(base+'tests/rig.html')
  await p.waitForFunction(()=>!!window.inspect)
  const result=await p.evaluate(async()=>{
   const {gatherRide}=await import('/tests/gather-ride.ts')
   const {V,withDetail}=await import('/web/mesh.ts')
   const {GLTFLoader}=await import('/tests/hem-model.ts')
   const {pair}=await import('/web/pair.ts')
   const {terrain}=await import('/content/courses.ts')
   const {landmarks}=await import('/web/limb.ts')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const cases=[[2,-.32,true,4,1209],[2,-.18,true,4,1206],[1,0,true,4,1073],[0,.32,false,4,1062],[1,-.32,false,4,1097],[1,.32,false,33,675],[2,.32,false,33,711]]
   const rows=[],peaks={},controls=[],drifts=[],contact=[]
   let seeks=0,frames=0
   for(const low of [false,true]){
    const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
    for(const [horse,pace,wide,sector,jump] of cases){
     const ride=gatherRide(wasm,12,horse,pace,wide,sector)
     const actor=withDetail(low,()=>pair(model,horse,2,low,ride.course))
     const s=ride.s,prev=[],saved=[]
     function pose(){
      actor.pose(s,s[0]/120,0,ride.landingAt())
      return JSON.stringify(actor.bones.map(b=>b.matrix.elements))
     }
     ride.seek(jump-100)
     for(let t=jump-100;t<jump+100;t++){
      if(t!==s[0])throw Error('Incorrect tick '+t)
      saved.push(pose());frames++
      controls.push(...s,...actor.bones[0].matrix.elements,...actor.feet[0].matrix.elements,...actor.feet[2].matrix.elements,...actor.limbs.flatMap(l=>l.hand.position.toArray()))
      for(const j of [1,3]){
       const log=(k,v)=>{
        if(!Number.isFinite(v))throw Error(k+' at '+t)
        if(!peaks[k]||peaks[k][0]<v)peaks[k]=[v,jump,t,j,low]
       }
       const a=actor.feet[j].matrix,ms=actor.bones.slice(3+4*j,7+4*j).map(b=>b.matrix)
       const [H,A,B,C]=landmarks(j)
       const shoulder=H.clone().applyMatrix4(ms[0])
       const travel=H.clone().applyMatrix4(actor.bones[0].matrix).distanceTo(shoulder)
       log('travel',travel)
       for(const [i,v] of [A,B,C].entries())log('joint',v.clone().applyMatrix4(ms[i]).distanceTo(v.clone().applyMatrix4(ms[i+1])))
       const world=v=>{
        const {x,y,z}=v.applyMatrix4(a),sn=Math.sin(s[3]),cs=Math.cos(s[3])
        const u=s[1]+sn*x+cs*z,w=s[2]+cs*x-sn*z
        return [u,w,y+s[33]-terrain(u,w)]
       }
       const toe=world(V(.078,0,0)),heel=world(V(-.067,0,0))
       const flat=!!(s[15]&(1<<j)),last=prev[j]
       const axis=V().setFromMatrixColumn(a,0)
       if(last){
        log('rotation',axis.angleTo(last.axis)*180/Math.PI)
        log('step',shoulder.distanceTo(last.shoulder))
       }
       const anchor=flat?(last?.anchor||toe):null
       if(flat){
        const drift=Math.hypot(anchor[0]-toe[0],anchor[1]-toe[1])
        drifts.push(drift)
        log('drift',drift);log('gap',Math.abs(toe[2]));log('loaded',travel)
        log('heel',heel[2]);log('under',Math.max(0,-heel[2]))
        const shoe=actor.feet[j].children.at(-1).geometry.getAttribute('position')
        for(let v=1;v<shoe.count;v+=6){
         const edge=world(V().fromBufferAttribute(shoe,v))
         log('through',Math.max(0,-edge[2]))
        }
        contact.push([low,jump,t,j,travel])
       }
       prev[j]={anchor,axis,shoulder}
       if(!low&&jump===1073&&j===3&&t>=985&&t<=1080)rows.push({t,flat,mask:s[15],travel,heel:heel[2],toe:toe[2]})
      }
      ride.step(new Float32Array(8))
     }
     for(const i of [57,0,199,56,101,55]){
      ride.seek(jump-100+i)
      if(pose()!==saved[i])throw Error('Pose mismatch on reverse seek '+i)
      seeks++
     }
    }
   }
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Float64Array(controls)))).map(c=>c.toString(16).padStart(2,'0')).join('')
   drifts.sort((a,b)=>a-b)
   return {hash,frames,seeks,peaks,drift:[.5,.95,.99,1].map(q=>drifts[Math.ceil(q*drifts.length)-1]),contact,rows}
  })
  console.log(base,result.frames,result.seeks,result.hash,result.peaks,result.drift,result.rows[44])
  versions.push(result);await p.close()
 }
}finally{await browser.close()}
const [a,b]=versions
mkdirSync('../review',{recursive:true})
writeFileSync('../review/roll927.json',JSON.stringify(versions))
assert.equal(a.hash,b.hash)
assert.equal(b.frames,2800)
assert.equal(b.seeks,84)
assert.equal(b.rows.length,96)
assert.deepEqual(a.contact.map(row=>row.slice(0,4)),b.contact.map(row=>row.slice(0,4)))
const changed=b.contact.map((v,i)=>v[4]-a.contact[i][4])
console.log('Loaded samples',changed.length,'reduced',changed.filter(v=>v< -1e-6).length,'increased',changed.filter(v=>v>1e-6).length,'largest change',Math.min(...changed),Math.max(...changed))
assert.ok(b.peaks.joint[0]<1e-6&&b.peaks.drift[0]<.02)
assert.ok(b.rows[44].flat&&!b.rows[45].flat&&b.rows[44].travel<.14&&a.rows[44].travel>.21)
assert.ok(b.peaks.loaded[0]<a.peaks.loaded[0])
assert.equal(changed.length,828)
assert.equal(changed.filter(v=>v< -1e-6).length,246)
assert.equal(changed.filter(v=>v>1e-6).length,0)
assert.ok(b.peaks.gap[0]<.001&&b.peaks.through[0]<.001&&b.peaks.rotation[0]<9)
assert.ok(b.peaks.loaded[0]<.192&&b.peaks.drift[0]<.003)
