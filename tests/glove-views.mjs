// Inspect both hands during a schooling round and the salute transfer.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../glove-views'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:560,height:380}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/grip.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'grip.html?graphics=gl')
 await p.evaluate(async low=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling,dressage}=await import('/content/courses.ts')
  const {saluteAt}=await import('/web/grip.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const school=await (await fetch('/tests/traces/school.json')).json()
  const salute=(await (await fetch('/rounds.json')).json()).find(q=>q.id==='salute')
  const runs=[school,salute].map((r,i)=>{
   r.c=i?dressage('test','Schooling test'):schooling
   return new Run(wasm,r.c,0,r.help,0,0,r)
  })
  window.draw=(id,tick,index,x,y,z)=>{
   const run=runs[id]
   view.prepare(run.rec.c,0,low,!low,true)
   run.seek(tick)
   const s=run.s,actor=view.actor,root=actor.root
   const pose=id?saluteAt(tick,run.judge.saluteTick,run.judge.done):0
   actor.pose(s,tick/120,pose,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   root.updateMatrixWorld(true)
   const camera=new T.PerspectiveCamera(28,560/380,.012,2)
   const centre=actor.limbs[index].hand.position.clone()
   camera.position.copy(centre.clone().add(new T.Vector3(x,y,z)).applyMatrix4(root.matrixWorld))
   camera.lookAt(centre.applyMatrix4(root.matrixWorld))
   for(const o of view.scene.children)if(o!==root&&!o.isLight)o.visible=false
   view.scene.background=new T.Color(0x8ba3ba)
   view.r.render(view.scene,camera)
   return canvas.toDataURL('image/jpeg',.97).split(',')[1]
  }
 },!!process.env.LOW)
 if(process.env.FILM){
  for(let i=0;i<26;i++){
   const frame=await p.evaluate(t=>window.draw(1,t,1,.32,.075,.42),1705+4*i)
   assert.deepEqual(errors,[])
   writeFileSync(dir+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(frame,'base64'))
  }
 }else for(const [name,...args] of [['out',0,617,1,.18,.075,.35],['front',0,678,0,.32,.1,-.22],['top',0,670,1,.081,.39,.12],['pass',1,1744,1,.25,.21,.41],['palm',1,1800,1,.3,-.1,.25],['hold',1,1800,0,-.01,.12,-.34]]){
  const frame=await p.evaluate(args=>window.draw(...args),args)
  assert.deepEqual(errors,[])
  writeFileSync(dir+'/'+name+'.jpg',Buffer.from(frame,'base64'))
  console.log(name)
 }
}finally{await b.close()}
