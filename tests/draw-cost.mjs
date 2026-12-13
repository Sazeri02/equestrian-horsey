// Compare identical states, complete each GL draw and take no screenshots
// in the measurement window. Both pages remain open. Only one renders.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const field=process.argv.includes('--field')
const scenes=field?[['Sand',4030,0],['Bank',18970,3],['Water',21388,0]]:[['Approach',525,0],['Turn',1745,0],['Landing',678,3]]
const pages=[],errors=[],result={browser:b.version(),info:[],runs:[],summary:[]}
try{
 for(const base of [process.env.BEFORE||'http://localhost:5355/',process.env.BASE||'http://localhost:5330/']){
  const p=await b.newPage({viewport:{width:680,height:384}})
  pages.push(p)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/frame-measure.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
  await p.goto(base+'frame-measure.html')
  result.info.push(await p.evaluate(async field=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling,xc,dressage}=await import('/content/courses.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view,gl=r.getContext()
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   const routes={},courses={}
   for(const id of field?['test','xc']:['school']){
    const trace=await (await fetch('/tests/traces/'+id+'.json')).json()
    trace.c=id==='test'?dressage('test','Schooling test'):id==='xc'?xc:schooling
    trace.version=15
    courses[id]=trace.c;routes[id]=new Run(wasm,trace.c,0,trace.help,0,0,trace)
   }
   const pixel=new Uint8Array(4)
   window.sample=([name,tick,cam],count)=>{
    const id=field?(name==='Sand'?'test':'xc'):'school'
    const sim=routes[id]
    view.prepare(courses[id],0,true)
    view.reset();view.land.clear()
    if(cam===3)view.rotate(-.095,0)
    sim.seek(tick-100);if(view.land.footing)sim.restoreFooting(view.land.footing.stepAt)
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
   window.sample(field?['Sand',4030,0]:['warm',525,0],1)
   return {version:(await (await fetch('/package.json')).json()).version,gpu:view.gpu,backend:view.backend,width:canvas.width,height:canvas.height}
  },field))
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

  assert.deepEqual(collect(0).map(r=>r.tick),collect(1).map(r=>r.tick))
  for(const [i,sample] of collect(1).entries()){
   assert.ok(sample.calls<=collect(0)[i].calls,'Added draw at '+sample.tick)
   assert.ok(sample.triangles<=collect(0)[i].triangles,'Unexpected extra geometry on '+name)
  }
  if(name==='Approach')assert.ok(collect(1).every((r,i)=>r.triangles<collect(0)[i].triangles),'No savings on approach')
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
 writeFileSync(process.env.REPORT||(field?'../review/field936.json':'../review/draw936.json'),JSON.stringify(result,null,2))
}finally{await b.close()}
