// Measure the rendered flight boundary on both sides of the horse. The end
// of the last airborne step and alpha zero of landing represent one instant.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5330/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const data=await p.evaluate(async quick=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring,terrain}=await import('/content/courses.ts')
  const {Run}=await import('/web/run.ts'),{PoseBuffer}=await import('/web/pose.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  const reports=[]
  for(const low of quick?[false]:[false,true]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   for(const id of ['balanced','deep','school','c','contact','xc','return']){
    const course=id==='c'?ring[2]:['xc','return'].includes(id)?xc:schooling
    const lesson=lessons.find(d=>d.id===id&&['balanced','deep'].includes(id))
    const d=lesson||await (await fetch('/tests/traces/'+id+'.json')).json()
    d.c=course;d.version=lesson?14:15
    const actor=withDetail(low,()=>pair(model,0,course.mode,low,course))
    const run=new Run(wasm,course,0,d.help,0,0,d)
    const events=d.events.filter(e=>e.type===12)
    for(const [i,event] of events.entries()){
     if(quick&&i>1)continue
     const start=event.tick,buf=new PoseBuffer()
     const frame=s=>{
      actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s))
      const arms=actor.limbs.map(({arm,sleeve,hand},side)=>{
       const strap=actor.reins[side][0]
       if(strap.last.distanceTo(hand.position)>1e-6)throw Error('Detached glove')
       const shoulder=arm.position,elbow=sleeve.position,glove=hand.position
       if(Math.abs(shoulder.distanceTo(elbow)-.304)>1e-6||Math.abs(elbow.distanceTo(glove)-.284)>1e-6)throw Error('Arm changed length')
       return [glove,elbow,shoulder,strap.first].map(v=>v.toArray())
      })
      return {arms,feet:actor.feet.map(m=>m.matrix.toArray()),mask:s[15],hip:actor.torso.position.toArray(),head:actor.face.position.toArray(),arc:s[19],phase:s[7]}
     }
     run.seek(start-1)
     const air=frame(run.s)
     const step=()=>{
      buf.previous.set(run.s)
      run.step(new Float32Array(9))
     }
     step()
     if(run.s[19]>=0||buf.previous[19]<0)throw Error('Wrong landing tick '+id+' '+start)
     const state=Array.from(run.s),[t,x,z,yaw]=state
     const h=dx=>terrain(x+dx*Math.sin(yaw),z+dx*Math.cos(yaw))
     const grade=course===xc?(h(.72)-h(-.72))/1.44:0
     const samples=[0,.25,.5,.75,.99999,1].map(alpha=>frame(buf.sample(run.s,alpha)))
     if(JSON.stringify(state)!==JSON.stringify(Array.from(run.s)))throw Error('Modified simulation')
     const prepared=run.prepared
     step()
     const next=frame(buf.sample(run.s,0))
     run.seek(start-1)
     step()
     const replay=frame(buf.sample(run.s,.5))
     if(JSON.stringify(replay)!==JSON.stringify(samples[2]))throw Error('Seek drift '+id+' '+t)
     reports.push({id,low,start,grade,prepared,state,air,samples,next})
    }
   }
  }
  return reports
 },process.argv.includes('--quick'))
 if(!process.argv.includes('--quick'))assert.equal(data.length,204)
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/'+(process.env.VERSION||'touch952')+'-raw.json',JSON.stringify(data))
 console.log(data.length,'landings. Repeated midpoints identical, intact arms and bit-to-glove straps.')
}finally{await b.close()}
