// Reconstruct the same real input at the same ticks on two releases.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try {
 const page=await browser.newPage()
 const sets=[]
 for(const base of [process.env.OLD||'http://localhost:5220/',process.env.BASE||'http://localhost:5173/']){
  await page.goto(base+'tests/rig.html')
  await page.waitForFunction(()=>!!window.inspect)
  const rows=await page.evaluate(async()=>{
   const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
   const {GLTFLoader}=await import('/tests/hem-model.ts'),{V}=await import('/web/mesh.ts')
   const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const data=await (await fetch('/tests/traces/school.json')).json()
   data.c=schooling
   const run=new Run(wasm,schooling,0,data.help,0,0,data)
   const a=pair((await new GLTFLoader().loadAsync('/thalia.glb')).scene,0,0,false,schooling)
   function capture(){
    const s=run.s
    a.pose(s,s[0]/120,0,run.landingAt())
    const local=a.bones[0].matrix.clone().invert()
    const hip=a.torso.position.clone().applyMatrix4(local)
    const shoulder=V(0,.419,0).applyQuaternion(a.torso.quaternion).add(a.torso.position)
    return {t:s[0],hip:hip.toArray(),shoulder:shoulder.toArray(),pose:Array.from(s),
     hands:a.limbs.map(l=>l.hand.position.toArray()),shoes:a.limbs.map(l=>l.shoe.position.toArray()),
     poll:V(1.08,1.969,0).applyMatrix4(a.head.matrix).toArray()}
   }
   const out=[]
   while(run.s[0]<830){
    run.step(empty())
    if(run.s[0]>=344)out.push(capture())
   }
   for(const t of [440,766,420,628,720,399,667,620,628,723,785]){
    run.seek(t)
    if(JSON.stringify(capture())!==JSON.stringify(out[t-344]))throw Error('Seek mismatch at '+t)
   }
   return out
  })
  sets.push(rows)
 }
 const [before,after]=sets
 for(const [i,r] of after.entries()){
  const old=before[i]
  for(const key of ['pose','shoes','poll'])assert.deepEqual(r[key],old[key],key+' '+r.t)
  if(r.t<=723)assert.deepEqual(r.hands,old.hands)
  if(r.t>=652&&r.t<=723)assert.deepEqual(r,old)
 }
 const shift=after.flatMap((r,i)=>r.hands.map((h,j)=>({t:r.t,mm:1000*Math.hypot(...h.map((x,k)=>x-before[i].hands[j][k]))}))).filter(q=>q.mm>0)
 assert.ok(shift.every(q=>q.t>723&&q.t<=732&&q.mm<.5),'Grip changed outside the recovery tolerance')
 console.log('Hand changes after landing',shift.length,shift[0],shift.at(-1),'peak',shift.slice().sort((a,b)=>b.mm-a.mm)[0])
 for(const rows of sets){
  const sample=rows.filter(r=>r.t>=394&&r.t<=467)
  for(const k of ['hip','shoulder'])console.log(k,'mm range',...[0,1,2].map(i=>{
   const v=sample.map(r=>1000*r[k][i])
   return (Math.max(...v)-Math.min(...v)).toFixed(3)
  }))
  console.log('tick 440 hip',rows[96].hip)
 }
 console.log(after.length,'matched simulation ticks, hands through landing, shoes and poll. Same poses at ticks 652 through 723 inclusive. 22 exact seeks.')
 mkdirSync('../review',{recursive:true})
 writeFileSync('../review/seat-path921.json',JSON.stringify(sets))
}finally{await browser.close()}
