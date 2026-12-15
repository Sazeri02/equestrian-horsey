import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../leather'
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
  const {Scene,DirectionalLight,WebGLRenderer,HemisphereLight,Color}=await import('/tests/rig-lights.ts'),{Run}=await import('/web/run.ts')
  const {empty}=await import('/web/sim.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const canvas=document.querySelector('canvas'),r=new WebGLRenderer({canvas,antialias:true})
  r.setSize(640,360)
  const scene=new Scene()
  scene.background=new Color(0x404e58)
  scene.add(new HemisphereLight(0xf6f8ff,0xdec29a,1.2))
  const sun=new DirectionalLight(0xffefdc,2.6)
  sun.position.set(-2,3,-2)
  const rim=new DirectionalLight(0xcddfff,1.9)
  rim.position.set(1,2,2)
  scene.add(sun,rim)
  const {pair}=await import('/web/pair.ts'),{cinematicModel}=await import('/web/detail.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const model=cinematicModel((await new GLTFLoader().loadAsync('/thalia.glb')).scene)
  let actor
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run


  const {V}=await import('/web/mesh.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const lens=new PerspectiveCamera(28,16/9,.02,1600)
  const {paceSections,Pace}=await import('/content/pace.ts')
  window.setup=(sand,low)=>{
   const c=visit(coursesAt(0)[3],0,0,sand)
   const ride=new Run(wasm,c,0,0)
   const zones=paceSections(c)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[ride.j]===Pace.Extend)
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,0,0,0,0,rec)
   actor=pair(model,0,0,low,c)
   scene.add(actor.root)
   const jump=rec.events.find(e=>e.type===3&&e.index===11)
   return rec.events.find(e=>e.type===12&&e.tick>jump.tick).tick
  }
  window.sample=(tick,side)=>{
   run.seek(tick)
   const s=run.s
   const root=actor.root
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   root.position.set(0,0,0);root.rotation.set(0,0,0)
   root.updateMatrixWorld(true)
   const near=actor.reins[0][0]
   const at=near.first.clone().lerp(near.last,.5)
   at.y-=.075
   lens.position.copy(at).add(side?V(.06,.078,-1.61):V(.92,.45,-1.32)).applyMatrix4(root.matrixWorld)
   lens.lookAt(at.applyMatrix4(root.matrixWorld))
   r.render(scene,lens)
   return {img:canvas.toDataURL('image/jpeg',.97).split(',')[1],joints:actor.horse.skeleton.bones.length}
  }
 })
 const contact=await p.evaluate(()=>window.setup(false,false))
 for(let tick=contact-9;tick<=contact+66;tick+=3){
  for(const side of [true]){
   const result=await p.evaluate(a=>window.sample(...a),[tick,side])
   assert.equal(result.joints,205)
   assert.deepEqual(errors,[])
   writeFileSync(out+'/'+String((tick-contact+9)/3).padStart(2,'0')+'.jpg',Buffer.from(result.img,'base64'))
   console.log(side,tick)
  }
 }
}finally{await b.close()}
