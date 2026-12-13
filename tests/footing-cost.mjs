import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage()
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 const measurements=await p.evaluate(async()=>{
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {dressage}=await import('/content/courses.ts')
  const {courtSurface}=await import('/web/footing.ts')
  const {group,canvasTexture}=await import('/web/mesh.ts')
  const c=dressage('test','Schooling test')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/test.json')).json();data.c=c
  const results=[]
  for(const low of [true,false]){
   const run=new Run(wasm,c,0,data.help,0,0,data)
   const scene=group({add(){}})
   const court=courtSurface(scene,canvasTexture(128,128,()=>{}),low)
   const times=[],changed=[]
   let edges=0,mismatch=0,worstGap=0,maxSlots=0,worstNormal=0,far=0,deep=0,high=0
   const fresh=court.geo.index.array.slice()
   const inspect=()=>{
    const {position:p,normal:n}=court.g.attributes
    const w=low?15:25,slots=court.active,idx=court.geo.index.array
    maxSlots=Math.max(maxSlots,slots)
    const points=new Map()
    for(let slot=0;slot<slots;slot++){
     const k=slot*w*w
     const x=Math.round((p.getX(k)+20)*2.5),v=Math.round((p.getZ(k)+70)*2.5)-1
     if(idx[6*(v*100+x)+3]!==0||v<0||x<0||v>=200||x>=100)throw Error('Base is visible beneath a patch')
     for(let j=0;j<w;j++)for(let i=0;i<w;i++){
      const q=k+j*w+i,y=p.getY(q)
      deep=Math.min(deep,y);high=Math.max(high,y)
      if(!i||!j||i===w-1||j===w-1){
       const id=p.getX(q)+'/'+p.getZ(q)
       if(points.has(id)){
        edges++
        const z=points.get(id)
        worstGap=Math.max(worstGap,Math.abs(p.getY(z)-y))
        worstNormal=Math.max(worstNormal,Math.abs(n.getX(z)-n.getX(q)),Math.abs(n.getZ(z)-n.getZ(q)))
        if(y!==p.getY(z))mismatch++
       }
       points.set(id,q)
      }
     }
    }
   }
   const step=e=>{if(e.type===1)court.stepAt({x:e.u,v:e.v,dir:run.s[3],tick:e.tick,limb:e.limb,speed:e.value})}
   while(!run.finished&&run.s[0]<data.ticks){
    run.step(empty(),step)
    if(run.s[0]%8)continue
    const before=performance.now()
    court.update(run.s[1],run.s[2])
    const t=performance.now()-before
    times.push(t);if(t>.01)changed.push(t)
    far=Math.max(far,court.far.count)
    if(run.s[0]%320===0)inspect()
   }
   court.update(run.s[1],run.s[2]);inspect()
   court.clear();court.update(run.s[1],run.s[2])
   if(court.geo.index.array.some((val,i)=>val!==fresh[i]))throw Error('Grooming left a hole')
   const distribution=a=>{
    a.sort((u,v)=>u-v)
    return [a.length,...[.5,.95,.99,1].map(p=>Number(a[Math.ceil(p*a.length)-1].toFixed(3)))]
   }
   results.push({low,times:distribution(times),changed:distribution(changed),maxSlots,far,edges,mismatch,worstGap,worstNormal,deep,high})
  }
  return results
 })
 console.log(browser.version(),JSON.stringify(measurements,null,2))
 for(const m of measurements){
  assert.ok(m.edges>10000)
  assert.equal(m.mismatch,0)
  assert.equal(m.worstNormal,0)
  assert.ok(m.deep>=-.0181&&m.high<=.0106)
  assert.ok(m.maxSlots<=(m.low?52:112))
 }
}finally{await browser.close()}
