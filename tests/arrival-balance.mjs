// Measure the approach to support and the first complete landing beat.
// Use identical simulation inputs on the two game versions.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const cases=[]
 for(let site=0;site<10;site++){
  const rec=await p.evaluate(async site=>{
   const {pair}=await import('/web/pair.ts'),{visit,coursesAt}=await import('/content/circuit.ts')
   const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {paceSections,Pace}=await import('/content/pace.ts')
   const {GLTFLoader}=await import('/tests/hem-model.ts')
   const {cinematicModel}=await import('/web/detail.ts')
   const {V}=await import('/web/mesh.ts')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const mount=site%6
   const course=visit(coursesAt(site)[3],site,mount,site%2===1)
   const ride=new Run(wasm,course,mount%3,0),zones=paceSections(course)
   while(!ride.finished&&ride.s[0]<course.limit*132){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const data=ride.finish()
   if(data.result.status!==1||data.result.score)throw Error('Course ride failed')
   const r=new Run(wasm,course,mount%3,0,0,0,data)
   if(!window.rich)window.rich=cinematicModel((await new GLTFLoader().loadAsync('/thalia.glb')).scene)
   const actor=pair(window.rich,mount%3,course.mode,false,course)
   function sample(){
    const s=r.s
    actor.pose(s,s[0]/120,0,r.landingAt(),false,r.prepared,r.leanAt())
    const hip=actor.torso.position,face=actor.face.position
    let hash=2166136261
    for(const v of new Uint8Array(new Float64Array([...s,...actor.feet.flatMap(f=>f.matrix.elements),...hip.toArray(),...actor.limbs.flatMap(l=>l.shoe.position.toArray())]).buffer))hash=Math.imul(hash^v,16777619)
    const arms=actor.limbs.map(({arm,sleeve,hand},j)=>{
     const a=arm.position,b=sleeve.position,c=hand.position
     const elbow=b.clone().sub(a).angleTo(b.clone().sub(c))*180/Math.PI
     const error=Math.max(Math.abs(a.distanceTo(b)-.304),Math.abs(b.distanceTo(c)-.284))
     const line=actor.reins[j][0],attr=line.leather.geometry.getAttribute('position')
     const at=i=>V().fromBufferAttribute(attr,i).add(V().fromBufferAttribute(attr,i+3)).multiplyScalar(.5)
     const loose=Math.max(at(0).distanceTo(line.first),at(attr.count-6).distanceTo(c),line.last.distanceTo(c))
     return {elbow,error,loose,hand:c.toArray()}
    })
    return {tick:s[0],hash,launch:s[42],duration:s[43],lean:Math.atan2(face.x-hip.x,face.y-hip.y)*180/Math.PI,head:face.toArray(),arms}
   }
   const events=data.events.filter(e=>e.type===12)
   const rows=[]
   // Include the early combination, an extended line and the finish.
   for(const e of [events[1],events[2],events[Math.floor(events.length/2)],events.at(-1)]){
    const frames=[]
    r.seek(e.tick-59)
    while(r.s[0]<=e.tick+36){
     frames.push(sample())
     if(r.finished)throw Error('Trace ends too early')
     r.step(empty())
    }
    for(const index of [89,60,59,58,14]){
     r.seek(frames[index].tick)
     if(JSON.stringify(sample())!==JSON.stringify(frames[index]))throw Error('Pose changed on rewind')
    }
    rows.push({site,mount,touch:e.tick,frames})
   }
   return rows
  },site)
  for(const r of rec){
   assert.equal(r.frames.length,96)
   for(const f of r.frames)for(const a of f.arms){
    assert.ok(Number.isFinite(f.lean)&&a.loose<.00001&&a.error<.00001&&a.elbow>30&&a.elbow<178,JSON.stringify(f))
   }
  }
  console.log('Checked',site,rec.map(r=>[r.touch,r.frames[59].lean.toFixed(2)]))
  cases.push(...rec)
 }
 assert.deepEqual(errors,[])
 writeFileSync(process.env.OUT||'../landings.json',JSON.stringify(cases))
}finally{await b.close()}
