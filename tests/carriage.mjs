// Sample every tick through the five saved routes. Keep the angles in the
// horse's sagittal plane. This measures bones and hardware, not skin contact.
import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
let windows
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 windows=await p.evaluate(async()=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {V}=await import('/web/mesh.ts'),{landmarks}=await import('/web/limb.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const model=await new GLTFLoader().loadAsync('/thalia.glb')
  const data=[]
  for(const id of ['school','contact','c','xc','return']){
   const c=id==='c'?ring[2]:['xc','return'].includes(id)?xc:schooling
   const log=await (await fetch('/tests/traces/'+id+'.json')).json()
   log.c=c
   const r=new Run(wasm,c,0,log.help,0,0,log),a=pair(model.scene,0,c.mode,false,c)
   const launches=log.events.filter(e=>e.type===3)
   const measure=()=>{
    const s=r.s,t=s[0]
    a.pose(s,t/120,0,r.landingAt())
    const h=a.head.matrix
    const poll=V(1.08,1.969,0).applyMatrix4(h),bit=V(1.377,1.507,0).applyMatrix4(h)
    const base=V(.575,1.46,0).applyMatrix4(a.bones[0].matrix)
    const knees=[1,3].map(i=>landmarks(i)[2].applyMatrix4(a.bones[5+i*4].matrix))
    const angle=Math.atan2(bit.x-poll.x,poll.y-bit.y)*180/Math.PI
    const neck=Math.atan2(poll.y-base.y,poll.x-base.x)*180/Math.PI
    const gap=Math.min(...knees.map(v=>Math.hypot(v.x-bit.x,v.y-bit.y)))
    const ends=a.reins.map(([strap],j)=>Math.max(strap.first.distanceTo(V(1.336,1.5,j?.109:-.109).applyMatrix4(h)),strap.last.distanceTo(a.limbs[j].hand.position)))
    return {t,arc:s[19],angle,neck,gap,bit:bit.toArray(),poll:poll.toArray(),grip:a.limbs[0].hand.position.toArray(),error:Math.max(...ends)}
   }
   for(const [i,{tick:end}] of log.events.filter(e=>e.type===12).entries()){
    const start=launches[i].tick,rows=[]
    r.seek(start-3)
    for(;r.s[0]<=end+3;r.step(new Float32Array(9))){
     if(r.finished)throw Error('Truncated ride '+id)
     rows.push(measure())
    }
    for(const idx of [rows.length-5,Math.floor(rows.length*.21),0]){
     r.seek(rows[idx].t)
     if(JSON.stringify(rows[idx])!==JSON.stringify(measure()))throw Error('Seek '+id+' '+rows[idx].t)
    }
    data.push({id,start,end,rows})
   }
  }
  return data
 })
} finally {await browser.close()}
mkdirSync('../review',{recursive:true})
writeFileSync('../review/carriage-'+(process.env.VERSION||'919')+'.json',JSON.stringify(windows))
assert.equal(windows.length,100)
console.log('Efforts, ticks and seeks',windows.length,windows.reduce((n,q)=>n+q.rows.length,0),windows.length*3)
for(const name of ['stadium','field']){
 const rows=[]
 for(const {id,start,rows:seq} of windows){
  if((name==='field')!==['xc','return'].includes(id))continue
  for(const [i,d] of seq.entries()){
   const b=seq[Math.max(0,i-1)]
   const step=k=>Math.hypot(...d[k].map((v,j)=>v-b[k][j]))
   rows.push({...d,id,start,da:Math.abs(d.angle-b.angle),db:step('bit'),dp:step('poll'),dh:step('grip')})
  }
 }
 for(const k of ['angle','neck','gap','da','db','dp','dh','error']){
  const sorted=rows.slice().sort((a,b)=>a[k]-b[k])
  console.log(name,k,'min median max',...[0,Math.floor(rows.length/2),rows.length-1].map(i=>sorted[i][k].toFixed(5)), 'at min and max', ...[sorted[0],sorted.at(-1)].map(q=>q.id+' '+q.t))
 }
}

// A gate becomes "cleared" at its front plane. Switching on the
// rotation there instead of at takeoff can jump the bit in one tick.
for(const {id,rows} of windows){
 if(id==='xc'||id==='return')continue
 for(const [i,r] of rows.entries()){
  if(!i||r.arc<.26||r.arc>.69)continue
  const prev=rows[i-1]
  assert.ok(Math.abs(r.angle-prev.angle)<2,'Poll rotation at '+id+' '+r.t)
  assert.ok(Math.hypot(...r.bit.map((x,j)=>x-prev.bit[j]))<.04,'Bit motion at '+id+' '+r.t)
  assert.ok(r.error<1e-6&&r.gap>.36,'Contact at '+id+' '+r.t)
 }
}
