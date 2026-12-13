// Compare the same instant from the previous tick and the first display
// sample of the following step. Measure the near hand, elbow and bit.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'

const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']})
let data
try{
 const p=await b.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 data=await p.evaluate(async ({quick,line})=>{
  const {pair}=await import('/web/pair.ts'),{schooling,xc,ring}=await import('/content/courses.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const {PoseBuffer}=await import('/web/pose.ts')
  const {withDetail}=await import('/web/mesh.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const reports=[]
  for(const low of [false]){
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
     const rows=[],start=first[i].tick,buf=new PoseBuffer()
     run.seek(start-6)
     for(let j=-5;j<7;j++){
      buf.previous.set(run.s)
      run.step(new Float32Array(9))
      for(const alpha of [0,.25,.5,.75,1]){
       const s=buf.sample(run.s,alpha)
       actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s))
       rows.push({j,alpha,arm:actor.limbs[1].hand.position.toArray(),bit:actor.reins[1][0].first.toArray(),elbow:actor.limbs[1].sleeve.position.toArray()})
      }
     }
     reports.push({id,low,start,end:end.tick,rows})
    }
   }
  }
  return reports
 },{quick:process.argv.includes('--quick')||process.argv.includes('--line'),line:process.argv.includes('--line')})
}finally{await b.close()}
mkdirSync('../review',{recursive:true})
writeFileSync('../review/receive-'+(process.env.VERSION||'blend950')+'.json',JSON.stringify(data))
