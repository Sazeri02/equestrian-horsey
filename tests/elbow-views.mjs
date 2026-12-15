import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder=process.env.OUT?process.env.OUT+'/':'../elbow958/'+(process.env.LABEL||'current')+'/'
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const all=[],base=process.env.BASE||'http://localhost:5330/'
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/study.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto(base+'study.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  function load(id){
  const data=lessons.find(r=>r.id===id)
  data.c=schooling;data.version=14
  return new Run(wasm,schooling,0,data.help,0,0,data)
  }
  const runs={balanced:load('balanced'),deep:load('deep')}
  const render=view.r.render.bind(view.r)
  let lens
  view.r.render=(sc,cam)=>{if(cam.isPerspectiveCamera)lens=cam;render(sc,cam)}
  window.setup=mode=>{view.prepare(schooling,0,mode==='performance',mode==='cinematic');view.reset();view.land.clear()}
  window.shoot=async(id,tick,cam=7)=>{
   const run=runs[id]
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,s[0]/120,cam>=9?3:cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   if(cam>=9){
    const anchor=view.actor.face.position.clone(),pose=view.actor.root.matrixWorld
    const at=(x,y,z)=>anchor.clone().set(x,y,z).applyMatrix4(pose)
    const camera=lens.clone()
    camera.position.copy(cam===9?at(2.68,.52+s[17],.56):at(.99,.71+s[17],2.22))
    camera.lookAt(at(.53,.9+s[17],0));camera.fov=21;camera.updateProjectionMatrix()
    view.r.render(view.scene,camera)
   }
   const h=view.actor.horse
   return {id,tick,cam,mask:s[15],bones:h.skeleton.bones.length,vertices:h.geometry.attributes.position.count,triangles:h.geometry.index.count/3,backend:view.backend,width:canvas.width,height:canvas.height,jpg:canvas.toDataURL('image/jpeg',.98).split(',')[1]}
  }
 })
 for(const mode of ['cinematic','balanced','performance']){
  await p.evaluate(mode=>window.setup(mode),mode)
  for(const [id,tick,cam] of [['deep',860,9],['deep',868,9],['deep',874,9],['balanced',874,9],['deep',874,10],['deep',889,9],['balanced',833,9],['balanced',875,7]]){
   const {jpg,...row}=await p.evaluate(([id,t,c])=>window.shoot(id,t,c),[id,tick,cam])
   writeFileSync(folder+mode+'-'+id+'-'+tick+'-'+cam+'.jpg',Buffer.from(jpg,'base64'))
   assert.equal(row.bones,mode==='cinematic'?100:21)
   all.push({mode,...row})
   console.log(mode,id,tick,cam,row.triangles)
  }
 }
 assert.deepEqual(errors,[])
 writeFileSync(folder+'shots.json',JSON.stringify(all))
}finally{await b.close()}
