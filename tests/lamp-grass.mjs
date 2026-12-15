import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const out=process.env.OUT||'../mown'
mkdirSync(out,{recursive:true})
try{
 for(const mode of ['compact','balanced']){
 const p=await b.newPage({viewport:{width:800,height:450}})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/stands.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'stands.html?graphics=gl')
 await p.evaluate(async mode=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),r=view.r,gl=r.getContext()
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  const {visit}=await import('/content/circuit.ts')
  const course=visit(schooling,0,0,false,true)
  trace.c=course
  const sim=new Run(wasm,course,0,trace.help,0,0,trace)
  view.prepare(course,0,mode==='compact')
  view.land.board('0:08.41','0','GRE   41   THALIA','NEXT   2')
  const fan=view.scene.getObjectByName('Cut grass')
  const current=fan.material
  const plain=current.clone()
  plain.color.multiplyScalar(1/.62)
  plain.emissive.multiplyScalar(1/1.4)
  // Restore the former two-sided lamp response while keeping the
  // original depth sampling on software GL.
  plain.customProgramCacheKey=()=>'blade-previous'
  plain.onBeforeCompile=(shader,renderer)=>{
   current.onBeforeCompile(shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('normal*=faceDirection;','')
    .replace('totalEmissiveRadiance*=min(1.,diffuseColor.g*3.1);','')
  }
  const materials=[plain,current]
  window.shot=(tick,cam,k)=>{
   view.land.turfLayer.clumps.visible=k!==2;fan.material=materials[k]||plain
   sim.seek(tick)
   const s=sim.s
   view.reset()
   view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,sim.landingAt())
   assertTick()
   function assertTick(){if(tick!==s[0])throw Error('Replay tick '+s[0])}
   return {tri:r.info.render.triangles,png:canvas.toDataURL().split(',')[1]}
  }
 },mode)
 await p.evaluate(()=>window.shot(1820,0,1))
 for(const tick of [0,536, ...Array.from({length:12},(_,i)=>1820+i*5)]){
  const counts=[]
  for(let k=0;k<=2;k++){
   const shot=await p.evaluate(a=>window.shot(...a),[tick,0,k])
   writeFileSync(out+'/'+mode+tick+'-'+k+'.png',Buffer.from(shot.png,'base64'))
   counts.push(shot.tri)
  }
  assert.equal(counts[0],counts[1])
  assert(counts[2]<counts[0])
  console.log(mode,tick,counts)
 }
 assert.deepEqual(errors,[])
 await p.close()
 }
}finally{await b.close()}
