import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const arg=process.argv[2]||'whole'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const dir='../review/passes-'+(process.env.VERSION||'current')
 mkdirSync(dir,{recursive:true})
 const page=await b.newPage({viewport:{width:680,height:384}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/frame-cost.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 if(arg.includes('noaa'))await page.addInitScript(()=>{
  const fn=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(id,opts){
   return fn.call(this,id,id==='webgl2'?{...opts,antialias:false}:opts)
  }
 })
 await page.goto((process.env.BASE||'http://localhost:5173/')+'frame-cost.html')
 const info=await page.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {schooling,ring,xc,dressage}=await import('/content/courses.ts')

  const canvas=document.querySelector('canvas')
  const view=await gameView(canvas),{r}=view,gl=r.getContext(),wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const read=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  let course,sim,clock=0
  const render=r.render.bind(r)
  let mode='',groups={},submitted=0,drawing=0
  r.render=(sc,cam)=>{
   if(sc!==view.scene){const before=performance.now();render(sc,cam);submitted+=performance.now()-before;return}
   drawing=performance.now()
   const actor=view.actor.root
   const visible=sc.children.map(o=>o.visible)
   const frozen=r.shadowMap.autoUpdate
   if(mode.includes('frozen'))r.shadowMap.autoUpdate=false
   if(mode.includes('actors'))for(const obj of sc.children)if(obj!==actor&&!obj.isLight)obj.visible=false
   if(mode.includes('land'))actor.visible=false
   const hidden=[]
   for (const main of sc.children)if(main!==actor)main.traverseVisible(o=>{
    if(!o.isMesh)return
    const p=o.name
    if(mode.includes('empty')||
       mode.includes('seats')&&o.userData.cell||
       mode.includes('fans')&&p.startsWith('Tier ')||
       mode.includes('surface')&&p==='Competition surface'||
       mode.includes('plants')&&(p==='Flower border'||p==='Cut grass')||
       mode.includes('build')&&o.material.isMeshStandardMaterial&&!o.material.map&&Math.min(o.geometry.index?.count??o.geometry.attributes.position.count,o.geometry.drawRange.count)>1750
    ){o.visible=false;hidden.push(o)}
   })
   const start=performance.now()
   render(sc,cam)
   submitted=performance.now()-start
   for(const o of hidden)o.visible=true
   r.shadowMap.autoUpdate=frozen

   sc.children.forEach((o,i)=>o.visible=visible[i])
  }
  window.prepare=async(id,t)=>{
   course={school:schooling,c:ring[2],xc,test:dressage('test','Test')}[id]
   const tr=await (await fetch('/tests/traces/'+id+'.json')).json();tr.c=course
   sim=new Run(wasm,course,0,tr.help,0,0,tr)
   sim.seek(t)
   view.prepare(course,0,true)
   view.reset()
   clock=t
   mode=''
   const a=performance.now()
   view.draw(sim.s,1/60,t/120,0,false,6.1,47,0,0,sim.landingAt());read()
   const cold=performance.now()-a
   groups={}
   const label=(o,root)=>{
    const st=o.isInstancedMesh?'Instanced':'Mesh',kind=o.name||o.geometry.name||o.material.name||o.material.type
    return root+' / '+st+' / '+kind
   }
   for(const main of view.scene.children){
    main.traverse(o=>{
     if(!o.isMesh)return
     const key=label(o,main===view.actor.root?'Athlete':'Venue')
     const fn=o.onBeforeRender
     o.onBeforeRender=function(...args){
      fn.apply(this,args)
      const count=Math.min(o.geometry.drawRange.count,o.geometry.index?.count??o.geometry.attributes.position.count)
      const item=groups[key]??={calls:0,tri:0,casts:0}
      item.calls++;item.tri+=count*(o.isInstancedMesh?o.count:1)/3;item.casts+=o.castShadow?1:0
     }
    })
   }
   view.draw(sim.s,1/60,t/120,0,false,6.1,47,0,0,sim.landingAt());read()
   return {cold,groups}
  }
  window.measure=(test,count,camera=0)=>{
   mode=test;sim.seek(539);clock=539;view.reset()
   const times=[],cpu=[],submits=[],draws=[]
   if(test.includes('small'))view.resize(.5)
   for(let i=-2;i<count;i++){
    groups={}
    const before=performance.now()
    const t=540+i*2+4
    while(sim.s[0]<t&&!sim.finished)sim.step(empty())
    clock=t
    view.draw(sim.s,1/60,t/120,camera,false,6.1,47,0,0,sim.landingAt())
    read()
    if(i<0)continue
    times.push(performance.now()-before);cpu.push(drawing-before);submits.push(submitted)
    draws.push([r.info.render.calls,r.info.render.triangles])
   }
   if(test.includes('small'))view.resize(1)
   return {test,clock,times,cpu,submits,draws,groups}
  }
  return {gpu:view.gpu,renderer:view.backend,msaa:gl.getContextAttributes().antialias,options:gl.getParameter(gl.SAMPLES),browser:navigator.userAgent}
 })
 console.log(info)
 const report={info,runs:[]}
 const summarize=values=>values.slice().sort((a,b)=>a-b)[Math.ceil(values.length*.5)-1].toFixed(1)
 const shots=arg.includes('scenes')?[['school',545],['c',2730],['xc',21305],['test',3120]]:[['school',540]]
 for(const [id,t] of shots){
  const start=await page.evaluate(([id,t])=>window.prepare(id,t),[id,t])
  console.log(id,'first frame',Math.round(start.cold),'ms')
  console.log(Object.entries(start.groups).sort((a,b)=>b[1].tri-a[1].tri).slice(0,12))
  const runs=[]
  const modes=arg.includes('short')?['whole']:['whole','seats','fans','fans-seats','build','plants','surface','frozen','actors-frozen','empty-land-frozen','small','whole']
  for(const m of modes){
   const result=await page.evaluate(m=>window.measure(m,13),m)
   runs.push(result)
   console.log(id,m,'end to end, update, submit',...[result.times,result.cpu,result.submits].map(summarize),result.draws[3])
  }
  report.runs.push({id,start,runs})
 }
 writeFileSync(dir+'/'+arg+'.json',JSON.stringify(report,null,2))
 assert.equal(errors.length,0,errors.join('\n'))
}finally{await b.close()}
