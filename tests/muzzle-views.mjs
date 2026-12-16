// Matched muzzle portraits from the Athens replay. The camera
// tracks a point near the nostril without inheriting the head rotation.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.env.OUT||'../eye-views'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:512,height:352}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/attention.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'attention.html?graphics=gl')
 for (const mount of (process.env.MOUNTS||'0,3,1,2,4,5').split(',').map(Number)) {
 await p.evaluate(async ([mount,bit])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {paceSections,Pace}=await import('/content/pace.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const c=visit(coursesAt(0)[3],0,mount,false),ride=new Run(wasm,c,0,0),zones=paceSections(c)
  while(!ride.finished&&ride.s[0]<120*c.limit){
   const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
   if(ride.s[0]<3)cmd[5]=1
   ride.step(cmd)
  }
  const rec=ride.finish()
  if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
  const run=new Run(wasm,c,0,0,0,0,rec)
  view.prepare(c,0,false,true)
  const {actor,scene,r}=view,{head,root}=actor
  const camera=new T.PerspectiveCamera(30,512/352,.04,2.36)
  // Use the real rig in isolation so the background does not obscure
  // the silhouette of the nasal wing or change across frames.
  for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
  scene.background=new T.Color(0x93a7b3)
  window.capture=(tick,side,angle)=>{
   run.seek(tick)
   const s=run.s,look=run.lookAt()
   view.land.update(s,3)
   for(const o of scene.children)if(o!==root&&!o.isLight)o.visible=false
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),look)
   root.updateMatrixWorld(true)
   const focus=bit?new T.Vector3(1.458,1.492,.084*side):new T.Vector3(1.486,1.549,.091*side)
   focus.applyMatrix4(head.matrix)
   camera.position.copy(focus.clone().add(new T.Vector3(angle,-.015,side*(bit?.423:.309))).applyMatrix4(root.matrixWorld))
   camera.lookAt(focus.applyMatrix4(root.matrixWorld))
   r.render(scene,camera)
   const wings=actor.nose.map(o=>o.getObjectByName('Nasal wing'))
   const opening=wings.map(m=>m.morphTargetInfluences[0])
   if(opening.some(x=>!Number.isFinite(x)||x<0||x>1)||opening[0]!==opening[1])throw Error('Invalid opening')
   return {opening:opening[0],tick,air:s[19],prep:run.prepared,angles:actor.ears.map(e=>e.rotation.y),frame:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 },[mount,process.env.BIT==='1'])
 const roll=!!process.env.ROLL
 const takes=roll?Array.from({length:24},(_,i)=>[116+i*4,1,.115]):mount===0||mount===3?[[35,1,.115],[130,1,.115],[150,1,.115],[745,-1,.23],[35,-1,-.07]]:[[35,1,.115]]
 const list=[]
 for(const [tick,side,angle] of takes){
  const {frame,opening}=await p.evaluate(args=>window.capture(...args),[tick,side,angle])
  assert.deepEqual(errors,[])
  const id=roll?mount+'-'+String(list.length).padStart(3,'0'):[mount,tick,side].join('_')
  list.push(opening)
  writeFileSync(dir+'/'+id+'.jpg',Buffer.from(frame,'base64'))
 }
 const again=await p.evaluate(args=>window.capture(...args),takes[0])
 assert.equal(again.opening,list[0])
 if(roll)assert.ok(Math.max(...list)-Math.min(...list)>.25)
 console.log('opening',Math.min(...list),Math.max(...list))
 console.log('checked horse',mount)
 }
}finally{await browser.close()}
