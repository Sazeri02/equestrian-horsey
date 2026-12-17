// Run against the Vite development server. Exercise the Athens relay, wind, gate alignment and camera restoration.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../timing-shots'
mkdirSync(root,{recursive:true})
const rich=!!process.env.RICH
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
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
  const hash=a=>{
   let value=2166136261
   for(const b of new Uint8Array(a.buffer,a.byteOffset,a.byteLength))value=Math.imul(value^b,16777619)
   return value>>>0
  }
  // Capture both cameras at submission time, including a simulated
  // render failure on the panel. A failed update must be retryable.
  const draw=view.r.render.bind(view.r)
  let panel=0,main=0,fail=false
  view.r.render=(scene,camera)=>{
   const horse=view.actor.horse
   if(scene.getObjectByName('Thalia')===horse){
    const triangles=horse.geometry.index.count/3
    if(scene===view.scene)main=triangles
    else{
     panel=triangles
     if(fail)throw Error('Interrupted panel')
    }
   }
   draw(scene,camera)
  }
  window.prepare=(site,sand,night)=>{
   const c={...visit(schooling,site,sand?3:0,sand),night}
   view.prepare(c,0,!rich,rich);view.reset()
   if(!view.scene.getObjectByName(stops[site].name)||!!view.land.court!==sand)throw Error('Missing arena or wrong surface')
   return !!view.land.relay
  }
  window.shoot=(tick,angle)=>{
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   const full=view.actor.horse.geometry
   const t=performance.now()
   const cam=angle==='rider'?2:0
   view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.travelAt(s))
   const lens=new T.PerspectiveCamera(34,16/9,.12,1800)
   lens.position.set(1,2.6,19);lens.lookAt(0,7,-65)
   if(angle==='screen'||angle==='rider'){
    lens.position.set(-20,4,-46);lens.lookAt(-21,6.6,-65)
   }else if(angle==='portal'){
    lens.position.set(-22,2.8,37);lens.lookAt(-30,2.3,62)
   }else if(angle==='rail'){
    lens.position.set(-42,1.52,-16);lens.lookAt(-18,6,-66)
   }
   const {root,rider,horse}=view.actor
   const relay=view.land.relay
   const update=(n=tick)=>relay.update(view.r,root,rider,n,s[17],lens,run.travelAt(s))
   if(angle==='screen'){
    fail=true
    try{update(tick+30);throw Error('Panel missed')}
    catch(e){if(e.message!=='Interrupted panel')throw e}
    finally{fail=false}
    if(horse.geometry!==full||root.parent!==view.scene||view.r.getRenderTarget())throw Error('Interrupted panel leaked')
   }
   if(angle!=='play'){
    update()
    if(update(tick+1))throw Error('Refresh cap failed')
    view.r.render(view.scene,lens)
   }
   const jpg=canvas.toDataURL('image/jpeg',.96).split(',')[1]
   const target=relay.display.material.map.renderTarget
   const pixels=new Uint8Array(target.width*target.height*4)
   view.r.readRenderTargetPixels(target,0,0,target.width,target.height,pixels)
   lens.position.set(1,3,40);lens.lookAt(1,3,60)
   if(update(tick+30))throw Error('Offscreen relay rendered')
   if((cam===2)===rider.visible||root.parent!==view.scene||view.r.getRenderTarget())throw Error('Main scene not restored')
   if(horse.geometry!==full||main!==full.index.count/3)throw Error('Main geometry changed')
   if(panel!==(rich?80000:main))throw Error('Unexpected panel '+panel+' / '+main)
   return {tick,angle,panel,main,bones:horse.skeleton.bones.length,ms:Math.round(performance.now()-t),image:hash(pixels),
    colours:new Set(pixels).size,wind:hash(view.scene.getObjectByName('Crest flags').geometry.attributes.position.array),jpg}
  }
 },rich)
 const prep=(...args)=>p.evaluate(args=>window.prepare(...args),args)
 async function take(tick,angle,prefix=''){
  const {jpg,...row}=await p.evaluate(args=>window.shoot(...args),[tick,angle])
  assert.deepEqual(errors,[])
  assert.equal(row.bones,rich?205:21)
  assert.ok(row.colours>90,JSON.stringify(row))
  const name=prefix+angle+'-'+tick
  writeFileSync(root+'/'+name+'.jpg',Buffer.from(jpg,'base64'))
  console.log(name,row.image,row.colours,row.ms)
  records.push({name,...row})
  return row
 }
 assert.ok(await prep(0,false,false))
 await take(606,'play')
 const jump=await take(848,'wide')
 const canter=await take(748,'rider')
 assert.notEqual(jump.image,canter.image)
 assert.notEqual(jump.wind,canter.wind)
 const repeat=await take(848,'screen')
 assert.equal(repeat.image,jump.image)
 assert.equal(repeat.wind,jump.wind)
 await take(770,'rail')
 await take(860,'portal')
 assert.equal(await prep(1,true,false),false)
 assert.ok(await prep(0,true,true))
 const night=await take(848,'wide','night-')
 assert.notEqual(night.image,jump.image)
 assert.equal((await take(848,'screen','night-')).image,night.image)
 assert.deepEqual(errors,[])
 writeFileSync(root+'/relay.json',JSON.stringify(records,null,2))
}finally{await b.close()}
