import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const landing=!!process.env.DESCENT
const out=process.env.OUT||'../stifle'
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
  const {landmarks}=await import('/web/limb.ts')
  const {V}=await import('/web/mesh.ts')
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  const lens=new PerspectiveCamera(28,16/9,.02,1600)
  window.setup=(sand,low)=>{
   const c=visit(coursesAt(0)[3],0,0,sand)
   const ride=new Run(wasm,c,0,0)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,0,0,0,0,rec)
   actor=pair(model,0,0,low,c)
   scene.add(actor.root)
  }
  window.sample=(tick,landing)=>{
   run.seek(tick)
   const s=run.s
   const root=actor.root
   actor.pose(s,tick/120,0,run.landingAt(s),false,run.prepared,run.leanAt(s),run.lookAt())
   root.position.set(0,0,0);root.rotation.set(0,0,0)
   root.updateMatrixWorld(true)
   const pts=landmarks(0).map((q,i)=>q.applyMatrix4(actor.bones[3+Math.min(i,3)].matrix))
   const at=landing?V(0,1.9,0):pts[0].clone().lerp(pts[2],.5)
   const info=[s[19],run.landingAt(s),...pts.flatMap(p=>[p.x,p.y]),...pts.slice(1,4).map((p,i)=>pts[i].clone().sub(p).angleTo(pts[i+2].clone().sub(p))*180/Math.PI)].map(v=>Math.round(v*100)/100)
   lens.position.copy(at).add(landing?V(0,0,8.15):V(.02,-.06,-2.82)).applyMatrix4(root.matrixWorld)
   lens.lookAt(at.applyMatrix4(root.matrixWorld))
   r.render(scene,lens)
   return {info,img:canvas.toDataURL('image/jpeg',.97).split(',')[1],joints:actor.horse.skeleton.bones.length}
  }
 })
 await p.evaluate(()=>window.setup(false,false))
 for(let tick=landing?792:777;tick<=(landing?878:867);tick+=landing?2:5){
   const result=await p.evaluate(args=>window.sample(...args),[tick,landing])
   console.log(tick,result.info.join(' '));assert.equal(result.joints,205)
   assert.deepEqual(errors,[])
   writeFileSync(out+'/'+'now'+tick+'.jpg',Buffer.from(result.img,'base64'))
 }
}finally{await b.close()}
