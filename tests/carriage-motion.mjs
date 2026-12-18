// Vite Playwright comparison. OUT additionally writes a 24 fps film sequence.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT
if(out)mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const page=await b.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('**/compare.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await page.goto((process.env.BASE||'http://localhost:5330/')+'compare.html')
 const results=await page.evaluate(async film=>{
  const {empty}=await import('/web/sim.ts')
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {visit,mounts}=await import('/content/circuit.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts'),{V,withDetail}=await import('/web/mesh.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='school')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  const model=(await new GLTFLoader().loadAsync('/thalia-lite.glb')).scene
  const actors=mounts.map((_,i)=>withDetail(true,()=>pair(model,i%3,0,true,visit(schooling,0,i,false))))
  const pose=a=>a.pose(run.s,run.s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt())
  const stats=mounts.map(([name])=>({name,min:10,max:-10,inside:0,step:0,contact:0,apex:0}))
  const last=[],seen=new Map()
  let frames=0,turn=0
  function compare(tick){
   if(run.s[0]!==tick)throw Error('Wrong tick')
   const row=[]
   let reference
   turn=Math.max(turn,run.leanAt())
   for(const [i,a] of actors.entries()){
    pose(a)
    const m=stats[i],poll=V(1.08,1.969,0).applyMatrix4(a.head.matrix)
    const bit=V(1.336,1.5,0).applyMatrix4(a.head.matrix)
    if(!i)reference=poll
    if(tick>=820&&tick<1100){
     m.min=Math.min(m.min,poll.y)
     m.max=Math.max(m.max,poll.y)
    }
    if(tick===1740)m.inside=bit.z
    if(run.s[19]>.24)m.apex=Math.max(m.apex,reference.distanceTo(poll))
    const offset=poll.clone().sub(reference)
    if(!seen.has(tick)&&last[i])m.step=Math.max(m.step,offset.distanceTo(last[i]))
    last[i]=offset
    for(const [j,[r]] of a.reins.entries()){
     const start=V(1.336,1.5,j?.109:-.109).applyMatrix4(a.head.matrix)
     m.contact=Math.max(m.contact,r.first.distanceTo(start),r.last.distanceTo(a.limbs[j].hand.position))
     row.push(...r.first.toArray(),...r.last.toArray())
    }
    row.push(...a.head.matrix.elements,...a.bones[1].matrix.elements)
    for(const [j,f] of [...a.feet,a.saddle].entries()){
     if(f.matrixAutoUpdate)f.updateMatrix()
     if(!f.matrix.equals(j<4?actors[0].feet[j].matrix:actors[0].saddle.matrix))throw Error('Contact drift')
    }
   }
   if(!row.every(Number.isFinite))throw Error('Non-finite transform')
   if(seen.has(tick)&&seen.get(tick)!==JSON.stringify(row))throw Error('Seek mismatch at '+tick)
   seen.set(tick,JSON.stringify(row))
  }
  run.seek(540)
  for(let t=540;t<=1850;t++){
   if(t>540)run.step(empty())
   compare(t);frames++
  }
  const checks=[1740,1602,650,1840,810,1292,540]
  for(const tick of checks){run.seek(tick);compare(tick)}
  if(film){
   const canvas=document.querySelector('canvas'),sheet=document.createElement('canvas')
   const w=1296,h=720
   sheet.width=w;sheet.height=h
   const ctx=sheet.getContext('2d'),r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
   r.setSize(w,h,false)
   const sc=new T.Scene(),cam=new T.OrthographicCamera(-5.67,5.67,3.15,-3.15,.01,20)
   cam.position.set(0,1.39,6)
   sc.add(new T.HemisphereLight(0xfff8f0,0xb7aa9b,1.66))
   for(const [x,y,z,color,intensity] of [[3,4,3,0xffe2bc,2.7],[-3,3,-2,0xffe5bd,4.3],[-1,1,3,0xd5e8ff,1.4]]){
    const lamp=new T.DirectionalLight(color,intensity);lamp.position.set(x,y,z);sc.add(lamp)
   }
   for(const a of actors)sc.add(a.root)
   window.shoot=tick=>{
    run.seek(tick)
    for(const [i,a] of actors.entries()){
     pose(a)
     const x=(i%3)*w/3,y=Math.floor(i/3)*h/2
     a.root.position.set((i%3-1)*3.78,(i<3?1:-1)*1.575,0)
     a.root.rotation.set(0,tick>=1700?-.66:0,0)
     ctx.save();ctx.translate(x,y)
     const bg=ctx.createLinearGradient(0,0,0,360)
     bg.addColorStop(0,'#c3d2dd');bg.addColorStop(.72,'#f1eee6');bg.addColorStop(1,'#cec7bb')
     ctx.fillStyle=bg;ctx.fillRect(0,0,432,360)
     ctx.strokeStyle='#2b476133';ctx.strokeRect(.5,.5,431,359)
     ctx.fillStyle='#34536b39';ctx.fillRect(0,110,432,1);ctx.fillRect(0,339,432,1)
     ctx.translate(209,337);ctx.scale(1,.089)
     const shadow=ctx.createRadialGradient(0,0,0,0,0,170)
     shadow.addColorStop(0,'#33252155');shadow.addColorStop(1,'#33252100')
     ctx.fillStyle=shadow;ctx.fillRect(-170,-170,340,340)
     ctx.restore()
     ctx.fillStyle='#14334c';ctx.font='bold 21px sans-serif';ctx.fillText(mounts[i][0],x+18,y+31)
     ctx.font='13px sans-serif';ctx.fillText(mounts[i][1],x+18,y+50)
    }
    r.render(sc,cam);ctx.drawImage(canvas,0,0)
    return sheet.toDataURL('image/jpeg',.94).split(',')[1]
   }
  }
  return {frames,turn,seeks:checks.length,stats}
 },!!out)
 console.log(JSON.stringify(results))
 assert.ok(results.turn>.6)
 for(const m of results.stats){
  assert.ok(m.step<.006)
  // Composed rotations about the poll preserve the pivot to floating-point precision.
  assert.ok(m.contact<1e-6&&m.apex<1e-12)
 }
 for(const measure of [m=>m.max-m.min,m=>m.inside]){
  assert.equal(new Set(results.stats.map(m=>measure(m).toFixed(3))).size,6)
 }
 if(out)for(let i=0;i<120;i++){
  const tick=i<60?810+5*i:1735+5*(i-60)
  const result=await page.evaluate(t=>window.shoot(t),tick)
  writeFileSync(out+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(result,'base64'))
  assert.deepEqual(errors,[])
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
