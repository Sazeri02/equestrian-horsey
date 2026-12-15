import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../crosslight'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:640,height:360}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.route('**/shade.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'shade.html?graphics=gl')
 await p.evaluate(async ()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {empty}=await import('/web/sim.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run


  const {V}=await import('/web/mesh.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const lens=new PerspectiveCamera(28,16/9,.02,1600)
  window.setup=(sand,low)=>{
   const c=visit(coursesAt(0)[3],0,0,sand,true)
   const ride=new Run(wasm,c,0,0)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,0,0,0,0,rec)
   view.prepare(c,0,low,true,true)
  }
  window.sample=(tick,side)=>{
   run.seek(tick)
   const s=run.s
   const actor=view.actor,root=actor.root
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   view.land.update(s)
   root.updateMatrixWorld(true)
   const at=V(-1.095,.805,0).applyMatrix4(actor.bones[0].matrix)
   lens.position.copy(at).add(side?V(-1.6,.05,-1.71):V(-2.18,.04,.13)).applyMatrix4(root.matrixWorld)
   lens.lookAt(at.applyMatrix4(root.matrixWorld))
   view.r.render(view.scene,lens)
   return {img:canvas.toDataURL('image/jpeg',.97).split(',')[1],joints:actor.horse.skeleton.bones.length}
  }
 })
 await p.evaluate(()=>window.setup(false,false))
 for(const side of [true,false]){
  for(let tick=560;tick<=624;tick+=4){
   const result=await p.evaluate(a=>window.sample(...a),[tick,side])
   assert.equal(result.joints,205)
   assert.deepEqual(errors,[])
   writeFileSync(out+'/'+(side?'angle':'back')+tick+'.jpg',Buffer.from(result.img,'base64'))
   console.log(side,tick)
  }
 }
}finally{await b.close()}
