// Compare identical states, complete each GL draw and take no screenshots
// in the measurement window. Both pages remain open. Only one renders.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const shadows=process.argv.includes('--sun')
const scenes=[['Approach',525,0],['Turn',1745,0],['Landing',678,3]]
const pages=[],errors=[],result={browser:b.version(),info:[],runs:[],summary:[]}
try{
 for(const base of [process.env.BEFORE||'http://localhost:5186/',process.env.BASE||'http://localhost:5173/']){
  const p=await b.newPage({viewport:{width:680,height:384}})
  pages.push(p)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/frame-measure.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
  await p.goto(base+'frame-measure.html')
  result.info.push(await p.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling}=await import('/content/courses.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view,gl=r.getContext()
   const trace=await (await fetch('/tests/traces/school.json')).json();trace.c=schooling
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const sim=new Run(wasm,schooling,0,trace.help,0,0,trace)
   const pixel=new Uint8Array(4)
   view.prepare(schooling,0,true)
   window.sample=([name,tick,cam],count)=>{
    view.reset();view.land.clear()
    if(cam===3)view.rotate(-.095,0)
    sim.seek(tick-100);sim.restoreFooting(view.land.footing.stepAt)
    const s=sim.s,rows=[]
    for(let i=-4;i<count;i++){
     const start=performance.now()
     while(s[0]<tick+i*5&&!sim.finished)sim.step(empty(),e=>{
      if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
     })
     view.land.board(s[26].toFixed(2),'0','GRE  124  ELENA VARDIS','NEXT   '+s[24])
     view.draw(s,1/24,s[0]/120,cam,false,6.1,47,0,0,sim.landingAt())
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     const elapsed=performance.now()-start
     if(i>=0)rows.push({tick:s[0],elapsed,calls:r.info.render.calls,triangles:r.info.render.triangles})
    }
    return rows
   }
   window.sample(['warm',525,0],1)
   return {version:(await (await fetch('/package.json')).json()).version,gpu:view.gpu,backend:view.backend,width:canvas.width,height:canvas.height}
  }))
 }
 console.log(result.info)
 for(const index of [0,1,1,0]){
  await pages[index].bringToFront()
  for(const scene of scenes){
   const rows=await pages[index].evaluate(s=>window.sample(s,16),scene)
   for(let i=0;i<rows.length;i++)assert.equal(rows[i].tick,scene[1]+i*5)
   result.runs.push({index,scene:scene[0],rows})
   console.log(result.info[index].version,scene[0],Math.round(rows.reduce((t,r)=>t+r.elapsed,0))+' ms')
  }
 }
 assert.deepEqual(errors,[])
 for(const name of [...scenes.map(s=>s[0]),'All']){
  const collect=index=>result.runs.filter(run=>run.index===index&&(name==='All'||run.scene===name)).flatMap(run=>run.rows)
  const counts=list=>list.map(({tick,calls})=>({tick,calls}))
  if(!shadows)assert.deepEqual(counts(collect(0)),counts(collect(1)))
  else assert.deepEqual(collect(0).map(r=>r.tick),collect(1).map(r=>r.tick))
  for(const [i,sample] of collect(1).entries()){
   if(shadows){
    const prior=collect(0)[i]
    assert.ok(prior.calls>=sample.calls&&prior.calls-sample.calls<=5)
    assert.equal(prior.triangles-sample.triangles,2*(prior.calls-sample.calls),'Only invisible contact planes may be skipped')
   }
   assert.ok(sample.triangles<=collect(0)[i].triangles,'Unexpected extra geometry on '+name)
  }
  if(!shadows&&name==='Approach')assert.ok(collect(1).every((r,i)=>r.triangles<collect(0)[i].triangles),'No savings on approach')
  for(const index of [0,1]){
   const times=collect(index).map(r=>r.elapsed).sort((a,b)=>a-b)
   const values=[.5,.95,.99,1].map(q=>+times[Math.ceil(q*times.length)-1].toFixed(1))
   const mean=+(times.reduce((v,x)=>v+x,0)/times.length).toFixed(1)
   const triangles=Math.round(collect(index).reduce((a,b)=>a+b.triangles,0)/times.length)
   result.summary.push({name,triangles,version:result.info[index].version,n:times.length,mean,median:values[0],p95:values[1],p99:values[2],max:values[3]})
  }
 }
 console.table(result.summary)
 mkdirSync('../review',{recursive:true})
 writeFileSync(process.env.REPORT||(shadows?'../review/sun933.json':'../review/stands932.json'),JSON.stringify(result,null,2))
}finally{await b.close()}
