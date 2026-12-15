// Capture identical views for each horse and camera, using the recorded schooling effort.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../mane-shots'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH,film=!!process.env.FILM
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:film?800:1152,height:film?450:648}})
 const errors=[],records=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics=gl')
 await p.evaluate(async rich=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,stops}=await import('/content/circuit.ts'),T=await import('/node_modules/three/build/three.module.js')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  window.prepare=(site,mount,sand)=>{
   const c=visit(schooling,site,mount,sand)
   view.prepare(c,mount%3,!rich,rich)
   view.reset();view.land.clear()
   if(!view.scene.getObjectByName(stops[site].name)||!!view.land.court!==sand)throw Error('Missing arena or wrong surface')
  }
  window.shoot=(tick,cam)=>{
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])

   view.draw(s,1/120,s[0]/120,cam>=97?0:cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const actor=view.actor
   if(cam===97||cam===98||cam===96){
    const side=cam===98?-1:1
    const focus=new T.Vector3(.779,1.946,0).applyMatrix4(actor.bones[1].matrixWorld)
    const lens=new T.PerspectiveCamera(cam===96?37:29,16/9,.038,1600)
    lens.position.copy(new T.Vector3(.32,.44,1.43*side).transformDirection(actor.root.matrixWorld).multiplyScalar(1.48)).add(focus)
    if(cam===96)lens.position.copy(new T.Vector3(.68,.52,1.9).transformDirection(actor.root.matrixWorld).multiplyScalar(2.05)).add(focus)
    lens.lookAt(focus)
    view.r.render(view.scene,lens)
   }
   const h=actor.horse,mane=actor.mane.getObjectByName('Swept mane')
   const influence=mane?.morphTargetInfluences?.slice()
   let hash=0
   if(mane){
    const v=new T.Vector3()
    for(let i=0;i<mane.geometry.attributes.position.count;i+=9){
     mane.getVertexPosition(i,v)
     if(!Number.isFinite(v.length()))throw Error('Invalid hair vertex')
     for(const f of v)hash=Math.imul(hash^Math.round(f*1e6),16777619)
    }
   }
   return {tick,cam,hash,influence,body:h.geometry.attributes.position.count,bones:h.skeleton.bones.length,
    jpg:canvas.toDataURL('image/jpeg',.97).split(',')[1]}
  }
 },rich)
 if(film){
  await p.evaluate(()=>window.prepare(0,0,false))
  for(let frame=0;frame<48;frame++){
   const tick=714+5*frame
   const {jpg,...info}=await p.evaluate(t=>window.shoot(t,96),tick)
   writeFileSync(root+'/'+String(frame).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   assert.deepEqual(errors,[])
   assert.ok(info.influence.every(v=>v>=0&&v<=1))
   records.push(info)
   if(frame%8===0)console.log(frame,tick,info.influence)
  }
  for(const i of [47,28,32,17,9,0]){
   const {jpg,...info}=await p.evaluate(t=>window.shoot(t,96),records[i].tick)
   assert.deepEqual(info,records[i])
  }
 }else for(const mount of (process.env.MOUNTS||'0,2,3,1,4,5').split(',').map(Number)){
  await p.evaluate(m=>window.prepare(0,m,false),mount)
  for(const [tick,cam] of (mount===0?[[870,2],[748,97],[748,98],[748,0],[828,97],[887,97],[813,2],[748,2]]:
    [[748,97],[870,2]])){
   const {jpg,...info}=await p.evaluate(([t,c])=>window.shoot(t,c),[tick,cam])
   assert.deepEqual(errors,[])
   assert.equal(info.bones,rich?205:21)
   writeFileSync(root+'/'+[mount,tick,cam].join('-')+'.jpg',Buffer.from(jpg,'base64'))
   records.push({mount,...info});console.log(mount,tick,cam)
  }
 }
 writeFileSync(root+'/records.json',JSON.stringify(records))
}finally{await b.close()}
