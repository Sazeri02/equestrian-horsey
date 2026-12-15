// Measure both reins across stadium landings and repeat poses out of order.
import {chromium} from 'playwright'

const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
let data
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 data=await p.evaluate(async ({quick,line})=>{
  const {pair}=await import('/web/pair.ts'),{schooling,ring}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const reports=[]
  const {reinWave}=await import('/web/rein.ts')
  const {cinematicModel}=await import('/web/detail.ts')
  for(const tier of [0,1,2]){
   const low=tier===0
   let model=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   if(tier===2)model=cinematicModel(model)
   for(const id of ['school','c']){
    const course=id==='c'?ring[2]:schooling
    const d=await (await fetch('/tests/traces/'+id+'.json')).json()
    d.c=course;d.version=15
    const actor=withDetail(low,()=>pair(model,0,course.mode,low,course))
    const run=new Run(wasm,course,0,d.help,0,0,d)
    const first=d.events.filter(e=>e.type===3),last=d.events.filter(e=>e.type===12)
    for(const [i,end] of last.entries()){
     if(line&&!(id==='school'&&i===0))continue
     if(quick&&i!==0)continue
     const rows=[],start=first[i].tick
     const frame=()=>{
      const s=run.s,t=s[0]
      actor.pose(s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(s),run.lookAt())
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
       const mid=centre(60)
       const sag=(line.first.y+grip.y)/2-mid.y
       const time=s[19]>=0?(s[19]-1)*s[43]:run.landingAt()
       let base=0,prev=centre(0),amp=0
       for(let i=1;i<=20;i++){
        const point=centre(6*i)
        const wave=reinWave(i/20,time,sag,s[4])
        amp=Math.max(amp,Math.abs(wave));point.y+=wave
        base+=point.distanceTo(prev);prev=point
       }
       return {error,leather,amp,diff:Math.abs(leather-base),length,angle,shift}
      })
      return {t,mask:s[15],arms}
     }
     run.seek(end.tick-58)
     const until=end.tick+54
     for(;run.s[0]<=until;run.step(new Float32Array(9))){
      if(run.finished)throw Error('Short trace')
      rows.push(frame())
     }
     for(const idx of [rows.length-1,Math.floor(rows.length/3),58,1]){
      run.seek(rows[idx].t)
      if(JSON.stringify(rows[idx])!==JSON.stringify(frame()))throw Error('Pose changed after seek '+id+' '+rows[idx].t)
     }
     reports.push({id,tier,start,end:end.tick,rows})
    }
   }
  }
  return reports
 },{quick:process.argv.includes('--quick')||process.argv.includes('--line'),line:process.argv.includes('--line')})
}finally{await b.close()}
for(const tier of [0,1,2]){
 const landings=data.filter(d=>d.tier===tier)
 const arms=landings.flatMap(d=>d.rows.flatMap(r=>r.arms))
 const max=k=>Math.max(...arms.map(r=>r[k]))
 const change=Math.max(...landings.map(({rows})=>Math.max(...rows.slice(1).flatMap((row,i)=>row.arms.map((a,j)=>Math.abs(a.leather-rows[i].arms[j].leather))))))
 const stats={tier,landings:landings.length,arms:arms.length,error:max('error'),amp:max('amp'),diff:max('diff'),change}
 console.log(stats)
 if(stats.error>1e-6||stats.amp<.001||stats.diff>.007||stats.change>.018)throw Error('Contact or stretch outside range')
}
