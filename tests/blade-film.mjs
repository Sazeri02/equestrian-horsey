// Re-render the same replay with either the shoulder or elbow channels muted or active.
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
 const results=await page.evaluate(async ([film,elbow])=>{
  const base=elbow?5:3
  const {empty}=await import('/web/sim.ts')
  const {pair}=await import('/web/pair.ts'),{schooling}=await import('/content/courses.ts')
  const {visit}=await import('/content/circuit.ts'),{Run}=await import('/web/run.ts')
  const {GLTFLoader}=await import('/tests/hem-model.ts')
  const T=await import('/node_modules/three/build/three.module.js')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='school')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  const {cinematicModel}=await import('/web/detail.ts')
  const model=cinematicModel((await new GLTFLoader().loadAsync('/thalia.glb')).scene)
  const a=pair(model,0,0,false,visit(schooling,0,0,false))
  const skin=[a.horse,a.root.getObjectByName('Guard hairs')]
  const pose=()=>{
   a.pose(run.s,run.s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt())
   a.root.position.set(0,0,0);a.root.rotation.set(0,0,0)
   return skin[0].morphTargetInfluences.slice(base,base+2)
  }
  const seen=new Map()
  let step=0,split=0,lo=1,hi=-1,first=-1,last=-1,peakTick=-1
  run.seek(540)
  for(let i=540;i<=1850;i++){
   if(i>540)run.step(empty())
   const weights=pose()
   if(weights.length!==2||weights.some((v,k)=>!Number.isFinite(v)||v!==skin[1].morphTargetInfluences[base+k]))throw Error('Hair mismatch')
   if(i>540)for(const [j,k] of weights.entries()){
    const d=Math.abs(k-seen.get(i-1)[j])
    if(d>step){step=d;peakTick=i}
   }
   seen.set(i,weights)
   lo=Math.min(lo,...weights);hi=Math.max(hi,...weights)
   split=Math.max(split,Math.abs(weights[1]-weights[0]))
   if(run.s[19]>=0){
    if(first<0)first=i
    if(last<0||i===last+1)last=i
   }
  }
  for(const tick of [last,first,953,740,1580]){
   run.seek(tick)
   if(JSON.stringify(pose())!==JSON.stringify(seen.get(tick)))throw Error('Seek mismatch at '+tick)
  }
  if(film){
   const canvas=document.querySelector('canvas'),sheet=document.createElement('canvas'),w=560,h=520
   sheet.width=w*2;sheet.height=h+64
   const ctx=sheet.getContext('2d'),r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
   r.setSize(w,h,false)
   const sc=new T.Scene(),cam=new T.OrthographicCamera(-.7,.7,.65,-.65,.01,20)
   sc.add(a.root,new T.HemisphereLight(0xfff8f0,0xb7aa9b,1.45))
   for(const [x,y,z,color,intensity] of [[3,4,1,0xffe2bc,3.2],[-3,3,-2,0xffe5bd,4.3],[-1,1,3,0xd5e8ff,1.3]]){
    const lamp=new T.DirectionalLight(color,intensity);lamp.position.set(x,y,z);sc.add(lamp)
   }
   window.shoot=tick=>{
    run.seek(tick);const values=pose()
    const y=(elbow?.96:1.27)+run.s[16]
    cam.position.set(2.31,y+.08,6);cam.lookAt(.55,y,0)
    if(elbow){cam.zoom=1.38;cam.updateProjectionMatrix()}
    const bg=ctx.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,'#a9c0d2');bg.addColorStop(.8,'#eeede7');bg.addColorStop(1,'#d8d2c4')
    ctx.fillStyle=bg;ctx.fillRect(0,0,w*2,h)
    ctx.fillStyle='#122838';ctx.fillRect(0,h,w*2,64)
    for(let j=film===2?1:0;j<2;j++){
     for(const m of skin)m.morphTargetInfluences.splice(base,2,...(j?values:[0,0]))
     r.render(sc,cam);ctx.drawImage(canvas,w*j,0)
     ctx.fillStyle='#f6f5f0';ctx.font='bold 20px sans-serif'
     ctx.fillText(elbow?(j?'Elbow correction':'Original skin'):(j?'Shoulder glide':'Glide disabled'),j*w+24,h+39)
     ctx.font='16px sans-serif';ctx.fillStyle='#b7cedd'
     ctx.fillText('Thalia   /   '+(tick<first?'Approach':tick<=last?'Flight':'Recovery'),w*j+381,h+38)
    }
    ctx.fillStyle='#192f41';ctx.fillRect(w-1,0,2,h)
    return sheet.toDataURL('image/jpeg',.95).split(',')[1]
   }
  }
  return {first,last,lo,hi,split,step,peakTick}
 },[process.env.RIGHT?2:!!out,!!process.env.ELBOW])
 console.log(results)
 if(process.env.ELBOW){
  // The elbow has its own angle driver, independent of blade travel.
  assert.ok(results.step<.1&&results.lo>=-1&&results.hi<=1)
  assert.ok(results.lo<-.48&&results.hi>.8&&results.split>.9)
 }else{
  assert.ok(results.step<.21)
  assert.ok(results.lo<-.55&&results.hi>.55&&results.split>1)
 }
 if(out)for(let i=0;i<(process.env.ELBOW?32:96);i++){
  const result=await page.evaluate(t=>window.shoot(t),process.env.ELBOW?results.first-6+4*i:results.first-240+5*i)
  writeFileSync(out+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(result,'base64'))
  assert.deepEqual(errors,[])
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
