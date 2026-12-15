// Feed an identical pulse through each riding space. A stopped room
// must not contribute any audio to a different course or a replay seek.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 const rows=await p.evaluate(async()=>{
  const {ArenaAudio}=await import('/web/audio.ts')
  const {schooling}=await import('/content/courses.ts')
  const {visit}=await import('/content/circuit.ts')
  const {acoustic}=await import('/web/reflections.ts')
  const rows=[]
  for(const site of [0,1,2,3,4,5,6,7,8,9,-1]){
   const a=new OfflineAudioContext(2,48000,24000)
   Object.defineProperty(a,'state',{get:()=> 'running'})
   const ride=new ArenaAudio()
   ride.a=a;ride.send=a.createGain();ride.fx=a.createGain();ride.fx.connect(a.destination)
   const course=visit(schooling,Math.max(site,0),0,false)
   const pulse=a.createBuffer(1,128,24000)
   pulse.getChannelData(0)[0]=1
   const hit=a.createBufferSource()
   hit.buffer=pulse;hit.connect(ride.send);hit.start(0)
   for(const id of [5,8,1,5])ride.flush(0,visit(schooling,id,0,false))
   for(let j=0;j<4;j++)ride.flush(j,course)
   if(site<0)ride.clear()
   const clip=await a.startRendering()
   let energy=0,late=0,tail=0,first=-1
   for(let i=0;i<clip.length;i++){
    const l=clip.getChannelData(0)[i],r=clip.getChannelData(1)[i]
    const power=l*l+r*r
    if(first<0&&power>1e-12)first=i
    energy+=power
    if(i>4800)late+=power
    if(i>36000)tail+=power
   }
   rows.push({site,first,expect:24000*acoustic(course).taps[0].time,energy,late,tail})
  }
  return rows
 })
 console.table(rows)
 for(const {site,first,expect,energy,late,tail} of rows){
  if(site<0){assert.equal(energy,0);continue}
  assert(Math.abs(first-expect)<2)
  assert(energy>0&&energy<.08&&tail<1e-8)
  if(site===5||site===8)assert(late>1e-6)
  else assert(late<1e-10)
 }
 assert.equal(new Set(rows.map(r=>r.energy)).size,11)
}finally{await b.close()}
