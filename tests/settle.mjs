// Observe the rider's pitch in world space and the hand, shoulder and elbow
// paths relative to the travelling horse. No state is written by the probe.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'

const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
let data
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 data=await p.evaluate(async ({quick,line,opening})=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const reports=[]
  for(const low of quick?[false]:[false,true]){
   const model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   for(const id of quick?['school','contact','xc']:['school','c','contact','xc','return']){
    const course=id==='c'?ring[2]:['xc','return'].includes(id)?xc:schooling
    const d=await (await fetch('/tests/traces/'+id+'.json')).json()
    d.c=course;d.version=15
    const actor=withDetail(low,()=>pair(model,0,course.mode,low,course))
    const run=new Run(wasm,course,0,d.help,0,0,d)
    const first=d.events.filter(e=>e.type===3),last=d.events.filter(e=>e.type===12)
    for(const [i,end] of last.entries()){
     if(line&&!(id==='school'&&i===0))continue
     if(quick&&!(id==='school'?i===0:id==='contact'?end.tick===1293:[19063,17339].includes(end.tick)))continue
     const rows=[],start=first[i].tick
     const frame=()=>{
      const s=run.s,t=s[0]
      const turn=run.leanAt?.(s)??s[32]
      actor.pose(s,t/120,0,run.landingAt(),false,run.prepared,turn)
      const vector=new Float64Array([...s,...actor.feet.flatMap(f=>f.matrix.elements)])
      let hash=2166136261
      for(const n of new Uint8Array(vector.buffer))hash=Math.imul(hash^n,16777619)
      const arms=actor.limbs.map(({arm,sleeve,hand},j)=>{
       const shoulder=arm.position,elbow=sleeve.position,grip=hand.position
       const bind=V(0,.419,j===0?-.179:.179).applyQuaternion(actor.torso.quaternion).add(actor.torso.position)
       const shift=bind.distanceTo(shoulder)
       const length=Math.max(Math.abs(shoulder.distanceTo(elbow)-.304),Math.abs(elbow.distanceTo(grip)-.284))
       const angle=elbow.clone().sub(shoulder).angleTo(elbow.clone().sub(grip))*180/Math.PI
       const line=actor.reins[j][0],attr=line.leather.geometry.getAttribute('position')
       const centre=idx=>V().fromBufferAttribute(attr,idx).add(V().fromBufferAttribute(attr,idx+3)).multiplyScalar(.5)
       const error=Math.max(centre(0).distanceTo(line.first),centre(attr.count-6).distanceTo(grip),line.last.distanceTo(grip))
       let leather=0,last=centre(0)
       for(let i=6;i<attr.count;i+=6){
        const point=centre(i)
        leather+=point.distanceTo(last)
        last=point
       }
       const mid=centre(60),half=line.first.clone().lerp(grip,.5)
       const sag=half.y-mid.y,bow=mid.z-half.z
       return {sag,bow,angle,shift,length,error,leather,grip:grip.toArray(),elbow:elbow.toArray(),bit:line.first.toArray()}
      })
      return {t,fold:actor.torso.rotation.z,hash:hash>>>0,turn,yaw:s[32],hip:actor.torso.position.toArray(),head:actor.face.position.toArray(),shoulder:actor.limbs[0].arm.position.toArray(),grip:arms[0].grip,elbow:arms[0].elbow,mask:s[15],arc:s[19],k:s[35],speed:s[4],col:s[13],air:s[43],arms}
     }
     run.seek(end.tick-(opening?78:65))
     const until=end.tick+(opening?65:54)
     for(;run.s[0]<=until;run.step(new Float32Array(9))){
      if(run.finished)throw Error('Short trace')
      rows.push(frame())
     }
     for(const idx of [rows.length-1,Math.floor(rows.length/3),58,1]){
      run.seek(rows[idx].t)
      if(JSON.stringify(rows[idx])!==JSON.stringify(frame()))throw Error('Pose changed after seek '+id+' '+rows[idx].t)
     }
     reports.push({id,low,start,end:end.tick,rows})
    }
   }
  }
  return reports
 },{opening:process.argv.includes('--opening'),quick:process.argv.includes('--opening')||process.argv.includes('--quick')||process.argv.includes('--line'),line:process.argv.includes('--line')})
}finally{await b.close()}
mkdirSync('../review',{recursive:true})
writeFileSync('../review/receive-'+(process.env.VERSION||'flex942')+'.json',JSON.stringify(data))
