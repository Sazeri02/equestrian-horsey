// Observe the rider's pitch in world space and the hand, shoulder and elbow
// paths relative to the travelling horse. No state is written by the probe.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
let data
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 data=await p.evaluate(async ({quick,line})=>{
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
    d.c=course;d.version=9
    const actor=withDetail(low,()=>pair(model,0,course.mode,low,course))
    const run=new Run(wasm,course,0,d.help,0,0,d)
    const first=d.events.filter(e=>e.type===3),last=d.events.filter(e=>e.type===12)
    for(const [i,end] of last.entries()){
     if(line&&!(id==='school'&&i===0))continue
     if(quick&&!(id==='school'?i===0:id==='contact'?end.tick===1293:[19063,17339].includes(end.tick)))continue
     const rows=[],start=first[i].tick
     const frame=()=>{
      const s=run.s,t=s[0]
      actor.pose(s,t/120,0,run.landingAt())
      const hip=actor.torso.position,dir=V(0,1,0).applyQuaternion(actor.torso.quaternion)
      const angle=Math.atan2(dir.x,dir.y)*180/Math.PI
      const shoulder=V(0,.419,-.179).applyQuaternion(actor.torso.quaternion).add(hip)
      const {sleeve,hand}=actor.limbs[0]
      const grip=hand.position
      const elbow=sleeve.position
      return {t,arc:s[19],angle,upper:shoulder.distanceTo(elbow),lower:grip.distanceTo(elbow),reach:shoulder.distanceTo(grip),head:actor.face.position.toArray(),hip:hip.toArray(),shoulder:shoulder.toArray(),elbow:elbow.toArray(),grip:grip.toArray(),height:s[17]}
     }
     run.seek(line?564:start-5)
     const until=quick&&id==='school'?840:end.tick+68
     for(;run.s[0]<=until;run.step(new Float32Array(9))){
      if(run.finished)throw Error('Short trace')
      rows.push(frame())
     }
     for(const idx of [rows.length-1,Math.floor(rows.length/3),end.tick-start+5,1]){
      run.seek(rows[idx].t)
      if(JSON.stringify(rows[idx])!==JSON.stringify(frame()))throw Error('Pose changed after seek '+id+' '+rows[idx].t)
     }
     reports.push({id,low,start,end:end.tick,rows})
    }
   }
  }
  return reports
 },{quick:process.argv.includes('--quick')||process.argv.includes('--line'),line:process.argv.includes('--line')})
}finally{await b.close()}
mkdirSync('../review',{recursive:true})
writeFileSync('../review/seat-'+(process.env.VERSION||'current')+'.json',JSON.stringify(data))
const first=data[0],max=a=>Math.max(...a),min=a=>Math.min(...a)
console.log('windows, samples, reverse seeks',data.length,data.reduce((n,d)=>n+d.rows.length,0),data.length*4)
for(const r of first.rows)if(r.t%5===0||[716,723,728,732].includes(r.t))console.log(r.t,r.arc.toFixed(2),r.angle.toFixed(2),'arm span',r.reach.toFixed(3),'hip X Y, grip X Y',...r.hip.slice(0,2).concat(r.grip.slice(0,2)).map(v=>v.toFixed(3)))
for(const group of ['school','stadium','field']){
 const clips=data.filter(d=>group==='school'?d.id==='school'&&d.end===first.end:group==='field'?['xc','return'].includes(d.id):!['xc','return'].includes(d.id))
 if(!clips.length)continue
 const totals={angle:[],velocity:[],delta:[],upper:[],lower:[],reach:[],head:[],hip:[],shoulder:[],elbow:[],grip:[]}
 for(const {rows,end,start} of clips){
  let prev,vel
  for(const row of rows){
   if(row.t<start||row.t>end+60)continue
   for(const k of ['angle','upper','lower','reach'])totals[k].push(row[k])
   if(prev){
    const v=(row.angle-prev.angle)*120
    totals.velocity.push(Math.abs(v))
    if(vel!==undefined)totals.delta.push(Math.abs(v-vel))
    vel=v
    for(const k of ['head','hip','shoulder','elbow','grip'])totals[k].push(Math.hypot(...row[k].map((x,i)=>x-prev[k][i])))
   }
   prev=row
  }
 }
 for(const [k,v] of Object.entries(totals))console.log(group,k,min(v).toFixed(5),max(v).toFixed(5))
}
