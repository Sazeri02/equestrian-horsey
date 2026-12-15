// Drive the actual simulation with and without a flying change. Retain all
// leg flags and upper body positions for complete strides on each lead.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const baseline=process.argv.includes("--baseline")
 const data=await p.evaluate(async()=>{
  const {Sim,empty}=await import('/web/sim.ts')
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trials=[]
  for(const low of [false,true]){
   const scene=(await new GLTFLoader().loadAsync(low?'/thalia-lite.glb':'/thalia.glb')).scene
   const a=withDetail(low,()=>pair(scene,0,schooling.mode,low,schooling))
   for(const change of [false,true]){
    const sim=new Sim(wasm,schooling),rows=[],changes=[]
    for(let t=1;t<=580;t++){
     const input=empty()
     input[5]=t<=3?1:t===305&&change?16:0
     input[6]=0
     sim.step(input,e=>{if(e.type===13)changes.push(e.tick)})
     const s=sim.state
     if(t<295)continue
     a.pose(s,t/120)
     const poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
     const bit=V(1.377,1.507,0).applyMatrix4(a.head.matrix)
     const local=a.bones[0].matrix.clone().invert()
     const hip=a.torso.position.clone().applyMatrix4(local)
     const [left,right]=a.limbs.map(l=>l.thigh.position.clone().applyMatrix4(local))
     const shoulder=V(0,.419,0).applyQuaternion(a.torso.quaternion).add(a.torso.position)
     const helmet=a.face.position
     const boots=a.limbs.map(l=>l.shoe.position.clone().applyMatrix4(local).toArray())
     const lengths=a.limbs.flatMap(l=>[l.thigh.scale.y,l.shin.scale.y,l.arm.scale.y,l.sleeve.scale.y])
     rows.push({hip:hip.toArray(),axis:right.sub(left).toArray(),shoulder:shoulder.toArray(),helmet:helmet.toArray(),boots,lengths,t,lead:s[8],phase:s[7],load:s[15],speed:s[4],poll:poll.toArray(),bit:bit.toArray(),lean:a.torso.rotation.z,grips:a.limbs.map(l=>l.hand.position.toArray())})
    }
    trials.push({low,change,changes,rows})
   }
  }
  return trials
 })

 const [right,left]=data
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)
 const span=(rows,k,i)=>{const vals=rows.map(r=>r[k][i]);return Math.max(...vals)-Math.min(...vals)}
 for(const [j,run] of data.entries()){
  assert.deepEqual(run.changes,run.change?[320]:[])
  if(run.low)assert.deepEqual(run.rows,data[j-2].rows)
  const a=run.rows.filter(r=>r.t>=394&&r.t<=467)
  const mm=(k,i)=>+(1000*span(a,k,i)).toFixed(2)
  console.log(run.low?'Compact':'Full',a[0].lead,'excursions mm',Object.fromEntries(['hip','axis','shoulder','helmet'].map(k=>[k,[0,1,2].map(i=>mm(k,i))])))
  const val=(t,k)=>run.rows[t-295][k]
  if(j===0)for(const t of [399,416,432,440,452,467])console.log(t,...['hip','axis','shoulder'].map(k=>val(t,k).map(x=>+(1000*x).toFixed(2))))
  if(!baseline){
   assert.ok(mm('hip',0)>36&&mm('hip',0)<55)
   assert.ok(mm('hip',2)>5&&mm('hip',2)<16)
   assert.ok(mm('shoulder',2)<mm('hip',2))
   assert.ok(mm('helmet',2)<6)
   assert.ok(val(440,'hip')[0]>val(399,'hip')[0])
   assert.ok(val(432,'axis')[0]*a[0].lead>.007)
   assert.ok(mm('axis',1)>5)
  }
  for(const [index,r] of run.rows.entries()){
   assert.equal(r.lead,run.change&&r.t>=320?-1:1)
   r.lengths.forEach((v,i)=>near(v,[.489,.457,.304,.284][i%4]))
   for(const [side,p] of r.boots.entries())[.059,1.043,side?.41:-.41].forEach((v,i)=>near(p[i],v))
   if(index>0)for(const key of ['hip','axis','helmet','shoulder']){
    const prev=run.rows[index-1][key]
    assert.ok(Math.hypot(...prev.map((x,i)=>x-r[key][i]))<.012,key+' step at '+r.t)
   }
  }
 }
 for(const [i,a] of right.rows.entries()){
  const b=left.rows[i]
  if(a.t<320){assert.deepEqual(a,b);continue}
  for(const k of ['hip','helmet','shoulder'])for(let n=0;n<3;n++)near(a[k][n],b[k][n]*(n===2?-1:1))
  for(let n=0;n<3;n++)near(a.axis[n],b.axis[n]*(n===2?1:-1))
  // From the change onwards the poll and bit follow the moving
  // barrel. Reflect their lateral coordinates and exchange hands.
  for(const k of ['lean','phase'])assert.deepEqual(a[k],b[k])
  for(let n=0;n<3;n++){
   const mirror=n===2?-1:1
   for(const k of ['poll','bit'])near(a[k][n],b[k][n]*mirror)
   for(const side of [0,1])near(a.grips[side][n],b.grips[1-side][n]*mirror)
  }
 }
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/hips-'+(baseline?'920':'921')+'.json',JSON.stringify(data))
 console.log('Stable segment lengths, heels in saddle coordinates, lead symmetry and continuity across tick 320 verified.',data.length*right.rows.length,'poses')
}finally{await browser.close()}
