import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const dir=process.env.OUT||'../court',name=process.env.VERSION||'098'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/turf.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'turf.html')
 await p.evaluate(async()=>{
  const {Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {gameView}=await import('/web/scene.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json();data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data),view=await gameView(canvas)
  let mark
  const onStep=e=>{
   if(e.type!==1)return
   if(e.tick>=710&&e.tick<748&&e.limb%2)mark=e
   view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)
  }
  window.take=(tick,angle,low,mode)=>{
   view.prepare(schooling,0,low);view.reset()
   run.seek(mode==='ride'?0:Math.max(0,tick-360))
   if(view.land.footing&&mode!=='clean')run.restoreFooting(view.land.footing.stepAt)
   while(run.s[0]<tick&&!run.finished)run.step(empty(),mode==='clean'?undefined:onStep)
   const s=run.s,lens=new PerspectiveCamera(38,16/9,.015,1500)
   const point=(x,y,z)=>view.actor.root.localToWorld(lens.position.clone().set(x,y,z))
   view.actor.root.visible=angle!=='surface'
   view.actor.pose(s,tick/120,0,run.landingAt?.()??Infinity);view.land.update(s)
   view.actor.root.updateMatrixWorld(true)
   const turf=view.land.turfLayer
   if(angle==='follow')view.draw(s,0,tick/120,0,false,6.1,47,0,0,run.landingAt?.()??Infinity)
   else{
    if(angle==='surface'){
     lens.position.set(mark.u+.29,.208,-mark.v+.47)
     lens.lookAt(mark.u,0,-mark.v)
     const p=s.slice();p[1]=mark.u;p[2]=mark.v;turf?.update(p)
    }
    if(angle==='close'){lens.position.copy(point(.84,.136,.86));lens.lookAt(point(.80,.118,.11))}
    if(angle==='rail'){lens.position.copy(point(-1.02,.34,2.23));lens.lookAt(point(0,.34,.06))}
    if(angle==='wide'){lens.position.copy(point(1.20,.62,6.40));lens.lookAt(point(0,1.21,0))}
    // The free lens bypasses draw(), which normally streams the
    // clumps and both sets of impressions into the software meshes.
    view.syncInstances()
    const cut=view.scene.getObjectByName('Cut grass')
    if(!cut.visible||(!cut.isInstancedMesh&&cut.geometry.drawRange.count!==turf.clumps.count*turf.clumps.geometry.attributes.position.count))throw Error('Missing blade geometry')
    view.r.render(view.scene,lens)
   }
   const info=view.r.info.render
   return {image:canvas.toDataURL('image/jpeg',.965).split(',')[1],calls:info.calls,triangles:info.triangles,angle,tick:s[0],records:turf?.records.length,clumps:turf?.clumps.count,soil:turf?.soil.count,backend:view.backend,gpu:view.gpu}
  }
 })
 const samples=[]
 for(const [label,tick,angle,low=false,mode='seek'] of [
  ['canter',523,'rail'],['approach',535,'follow'],['lift',629,'wide'],['contact',723,'wide'],['landing',724,'rail'],['hoof',731,'close'],['first',748,'surface',false,'ride'],['fresh',748,'surface',false,'clean'],['settled',1430,'surface'],['again',748,'surface'],['compact',724,'rail',true],['end',5768,'follow',true]
 ]){
  if(process.env.FEW&&!process.env.FEW.split(',').includes(label))continue
  const {image,...row}=await p.evaluate(a=>window.take(...a),[tick,angle,low,mode])
  assert.equal(tick,row.tick)
  const raw=Buffer.from(image,'base64')
  const hash=createHash('sha256').update(raw).digest('hex')
  writeFileSync(dir+'/grass-'+name+'-'+label+'.jpg',raw)
  samples.push({...row,label,low,mode,hash})
  console.log(label,tick,row.records,row.clumps,row.soil)
 }
 assert.deepEqual(errors,[])
 writeFileSync(dir+'/grass-'+name+'.json',JSON.stringify(samples,null,2))
 if(!process.env.FEW&&name!=='097'){
  const d=Object.fromEntries(samples.map(s=>[s.label,s.hash]))
  assert.equal(d.first,d.again)
  assert.notEqual(d.first,d.fresh)
  assert.notEqual(d.first,d.settled)
  assert.equal(samples.at(-1).records,278)
 }
}finally{await b.close()}
