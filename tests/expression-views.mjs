import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const mode=process.env.LABEL||'current',folder='../look957/'+mode+'/'
mkdirSync(folder,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/faces.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'faces.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(d=>d.id==='balanced')
  data.version=14
  data.c=schooling
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  window.shot=(tick,angle,horse,low)=>{
   view.prepare(schooling,horse,low)
   run.seek(tick);view.reset()
   const s=run.s
   view.draw(s,1/120,s[0]/120,7,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const {actor,scene,r}=view
   const {face,root}=actor
   const v=face.position.clone(),center=v.clone()
   const focus=angle===14?actor.torso.position.clone().add(v.set(.1,.036,0)):center.clone().add(v.set(0,.012,0))
   const aim=[[.85,.015,.045],[.13,.013,.91],[.76,.035,-.64],[.67,.07,3.56],[.66,.02,.74]][angle-11]
   const proj=window.lens.clone()
   proj.fov=26;proj.aspect=16/9;proj.near=.018;proj.far=1800;proj.clearViewOffset();proj.updateProjectionMatrix()
   proj.position.copy(focus.clone().add(v.set(...aim)).applyMatrix4(root.matrixWorld));proj.lookAt(focus.applyMatrix4(root.matrixWorld))
   r.render(scene,proj)
   return {tick,horse,low,angle,calls:r.info.render.calls,triangles:r.info.render.triangles,jpg:canvas.toDataURL('image/jpeg',.98).split(',')[1]}
  }
  const old=view.r.render.bind(view.r)
  view.r.render=(s,c)=>{if(c.isPerspectiveCamera)window.lens=c;old(s,c)}
 })
 const results=[]
 const shots=[['front',0,11],['halt',0,15],['fold',833,15],['contact',875,15],['release',910,15],['profile',875,12],['blink',441,15],['ride',833,14],['reverse',894,13],['compact',875,15,0,true],['second',875,15,1],['third',833,15,2]]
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
