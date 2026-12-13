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
 await p.route('**/court.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'court.html')
 await p.evaluate(async()=>{
  const {Run}=await import('/web/run.ts')
  const {empty}=await import('/web/sim.ts')
  const {gameView}=await import('/web/scene.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const {dressage}=await import('/content/courses.ts')
  const c=dressage('test','Schooling test'),canvas=document.querySelector('canvas')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/test.json')).json();data.c=c
  const run=new Run(wasm,c,0,data.help,0,0,data),view=await gameView(canvas)
  const contacts=[]
  const step=e=>{
   if(e.type!==1)return
   contacts.push({x:e.u,v:e.v,tick:e.tick,dir:run.s[3],limb:e.limb,speed:e.value})
   view.land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value)
  }
  window.ride=(tick,low,mode)=>{
   view.prepare(c,0,low);view.reset()
   if(mode==='ride')run.seek(0)
   else{
    run.seek(Math.max(0,tick-360))
    if(mode!=='clean'&&view.land.court)run.restoreFooting(view.land.court.stepAt)
   }
   while(run.s[0]<tick&&!run.finished)run.step(empty(),mode==='clean'?undefined:step)
   view.actor.pose(run.s);view.land.update(run.s)
   view.actor.root.updateMatrixWorld(true)
   const sand=view.land.court
   return {tick:run.s[0],score:run.score,x:run.s[1],v:run.s[2],yaw:run.s[3],backend:view.backend,gpu:view.gpu,active:sand?.active,history:sand?.grid.impressions.length,cells:sand?.grid.tiles.size,near:sand?.radius,old:contacts.slice(0,2)}
  }
  window.take=(angle)=>{
   const s=run.s,t=s[0],lens=new PerspectiveCamera(36,16/9,.02,1800)
   const point=(x,y,z)=>view.actor.root.localToWorld(lens.position.clone().set(x,y,z))
   const foot=contacts.find(q=>q.tick>=640&&q.limb===1)
   const ground=angle==='groove'||angle==='lip'||angle==='wear'
   view.actor.root.visible=!ground
   if(angle==='follow')view.draw(s,0,t/120,0,false)
   else{
    if(ground){
     const {x,v}=foot
     view.land.court?.update(x,v)
     if(angle==='groove'){lens.position.set(x+.18,.58,-v+.28);lens.lookAt(x,0,-v)}
     if(angle==='lip'){lens.position.set(x+.32,.10,-v+.246);lens.lookAt(x,.003,-v)}
     if(angle==='wear'){lens.position.set(x+1.1,1.25,-v+2.7);lens.lookAt(x,0,-v)}
     view.scene.traverse(o=>{if(o.isDirectionalLight&&o.castShadow){
      const delta=o.position.clone().sub(o.target.position)
      o.target.position.set(x,0,-v);o.position.copy(o.target.position).add(delta)
     }})
    }else if(angle==='feet'){
     lens.position.copy(point(-1.5,.31,1.96));lens.lookAt(point(-.20,.31,0))
    }else if(angle==='line'){
     lens.position.copy(point(-5.8,1.2,1.54));lens.lookAt(point(-.21,1.26,0))
    }else{
     lens.position.set(3.2,4.85,-20);lens.lookAt(0,0,-29)
    }
    view.r.render(view.scene,lens)
   }
   const info=view.r.info.render
   return {image:canvas.toDataURL('image/jpeg',.965).split(',')[1],calls:info.calls,triangles:info.triangles,angle}
  }
 })
 const rows=[]
 for(const [label,tick,low,mode,angles] of [
  ['first',855,false,'ride',['follow','line','feet','groove','lip','wear']],
  ['diagonal',4150,false,'seek',['follow','line','feet']],
  ['spent',16469,false,'seek',['court','wear','groove']],
  ['clean',855,false,'clean',['groove','wear']],
  ['again',855,false,'seek',['groove','wear']],
  ['compact',855,true,'seek',['groove','feet','wear']]
 ]){
  const row=await p.evaluate(args=>window.ride(...args),[tick,low,mode])
  assert.equal(row.tick,tick)
  console.log(name,label,tick,row.history,row.active,row.x,row.v)
  for(const a of angles){
   const {image,...camera}=await p.evaluate(a=>window.take(a),a)
   const raw=Buffer.from(image,'base64')
   const hash=createHash('sha256').update(raw).digest('hex')
   writeFileSync(dir+'/court-'+name+'-'+label+'-'+a+'.jpg',raw)
   rows.push({label,low,mode,...row,...camera,hash})
  }
 }
 assert.deepEqual(errors,[])
 writeFileSync(dir+'/court-'+name+'.json',JSON.stringify(rows,null,2))
 if(name!=='097')for(const a of ['groove','wear']){
  const sample=l=>rows.find(r=>r.label===l&&r.angle===a)
  assert.equal(sample('again').history,sample('first').history)
  assert.equal(sample('again').hash,sample('first').hash)
  assert.notEqual(sample('clean').hash,sample('first').hash)
  console.log('Matched after seek',a,sample('again').hash)
 }
}finally{await b.close()}
