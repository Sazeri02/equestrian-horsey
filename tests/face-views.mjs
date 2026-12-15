import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const mode=process.env.LABEL||'current',folder=(process.env.OUT||'../face955/'+mode)+'/'
mkdirSync(folder,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/faces.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'faces.html')
 await p.evaluate(async ([widen,ears])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=await (await fetch('/tests/traces/school.json')).json()
  data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  window.shot=(tick,angle,horse,low)=>{
   view.prepare(schooling,horse,low,ears&&!low,ears)
   run.seek(tick);view.reset()
   const s=run.s
   view.draw(s,1/120,s[0]/120,7,false,6.1,47,0,0,run.landingAt(s))
   const {actor,scene,r}=view
   const {face,root}=actor
   const v=face.position.clone(),center=v.clone()
   const focus=widen?center.clone().add(v.set(.008,-.126,0)):angle===14?actor.torso.position.clone().add(v.set(.1,.036,0)):center.clone().add(v.set(0,.012,0))
   const aim=ears?[[.85,.015,.045],[.105,.009,.484],[.20,-.012,-.462],[.67,.07,3.56],[.48,.02,.53]][angle-11]:[[.85,.015,.045],[.13,.013,.91],[.76,.035,-.64],[.67,.07,3.56],[.66,.02,.74]][angle-11]
   const proj=window.lens.clone()
   proj.fov=widen?34:26;proj.aspect=16/9;proj.near=.018;proj.far=1800;proj.clearViewOffset();proj.updateProjectionMatrix()
   proj.position.copy(focus.clone().add(v.set(...aim)).applyMatrix4(root.matrixWorld));proj.lookAt(focus.applyMatrix4(root.matrixWorld))
   r.render(scene,proj)
   return {tick,horse,low,angle,calls:r.info.render.calls,triangles:r.info.render.triangles,jpg:canvas.toDataURL('image/jpeg',.98).split(',')[1]}
  }
  const old=view.r.render.bind(view.r)
  view.r.render=(s,c)=>{if(c.isPerspectiveCamera)window.lens=c;old(s,c)}
 },[!!process.env.STOCK,!!process.env.EARS])
 const results=[]
 const shots=process.env.EARS?[['other',0,13,1],['thirdside',674,12,2],['small',0,13,0,true],['fold',673,15],['profile',673,12]]:[['halt',0,15],['front',0,11],['fold',673,15],['profile',673,12],['blink',441,15],['ride',675,14],['reverse',694,13],['compact',673,15,0,true],['second',0,15,1],['third',673,15,2]]
 for(const [name,tick,angle,horse=0,low=false] of shots){
  if(process.env.FEW&&!process.env.FEW.split(',').includes(name))continue
  const {jpg,...d}=await p.evaluate(args=>window.shot(...args),[tick,angle,horse,low])
  writeFileSync(folder+name+'.jpg',Buffer.from(jpg,'base64'))
  results.push({name,...d})
  console.log(name,tick,d.calls,d.triangles)
 }
 writeFileSync(folder+'shots.json',JSON.stringify(results))
 assert.deepEqual(errors,[])
}finally{await b.close()}
