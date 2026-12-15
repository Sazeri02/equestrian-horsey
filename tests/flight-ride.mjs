// Render clear rides in Athens and Rome with the in-game cameras at 24 fps.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../flight-ride'
mkdirSync(root,{recursive:true})
// RIDER=1 records the same jump twice, through two gameplay lenses.
const outer=process.env.COAT==='1',field=outer||process.env.FIELD==='1',rich=process.env.PERF!=='1',rider=process.env.RIDER==='1',tail=process.env.TAIL==='1'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:process.env.STAND||field?{width:960,height:540}:rider||tail||process.env.HIPS?{width:576,height:324}:{width:640,height:360}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'circuit.html?graphics=gl')
 await p.evaluate(async ([rich,compact])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.prepare=(site,mount,sand,index,revision)=>{
   const c=visit(coursesAt(site)[3],site,mount,sand)
   const ride=new Run(wasm,c,mount%3,0)
   const zones=paceSections(c)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    cmd[2]=Number(zones[ride.j]===Pace.Extend)
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,mount%3,0,0,0,rec)
   if(revision)window.restart=v=>{run=new Run(wasm,c,mount%3,0,0,0,{...rec,version:v})}
   view.prepare(c,mount%3,!rich,rich,!!compact)
   view.reset();view.land.clear()
   const expected=site===0?'orlando_stadium':site===4?'stadium_01':site===5?'glass_vault':site===8?'light_bridges':undefined
   if(view.scene.environment?.name!==expected)throw Error('Wrong arena light')
   const ground=view.scene.getObjectByName('Competition surface').material
   if(!ground.map||!ground.bumpMap||ground.map===ground.bumpMap||!view.scene.getObjectByName('Cloud layer'))throw Error('Missing outdoor material')
   if(ground.userData.scan!==(sand?'dense_sand':'grass_ground')||!ground.normalMap)throw Error('Missing scan')
   if(sand&&view.scene.getObjectByName('Pressed sand').material!==ground)throw Error('Mismatched sand relief')
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=(tick,camera,reset=false,hairVisible)=>{
   if(hairVisible!==undefined){
    const hairs=view.actor.root.getObjectByName('Guard hairs')
    if(!hairs)throw Error('Missing guard hairs')
    hairs.visible=hairVisible
   }
   if(reset)view.reset()
   run.seek(tick)
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/24,tick/120,camera,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt())
   const grass=view.land.turfLayer?.clumps
   if(grass){
    const {count,instanceMatrix:{array:m,count:cap}}=grass
    let far=0
    for(let i=0;i<count;i++)far=Math.max(far,Math.hypot(m[16*i+12]-s[1],m[16*i+14]+s[2]))
    if(count>cap||!(far>4.5&&far<6))throw Error('Invalid grass coverage '+[far,count,cap])
    console.log('Grass',tick,count,cap,far.toFixed(3),count*grass.geometry.attributes.position.count/3)
   }
   console.log('Lighting',view.r.info.render.calls,view.scene.environment?.name||'direct',view.scene.environmentIntensity,view.scene.environmentRotation.y)
   return canvas.toDataURL(hairVisible===undefined?'image/jpeg':'image/png',.95).split(',')[1]
  }
 },[rich,process.env.FULL!=='1'])
 if(process.env.STAND){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2))
  for(let i=0;i<19;i++){
   const jpg=await p.evaluate(args=>window.frame(...args),[take+8*i,3,i===0])
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
 }else if(outer){
  // Paired controls isolate the contribution of the outer layer.
  for(const id of process.env.MOUNTS?.split(',').map(Number)??[0,3]){
   const take=await p.evaluate(id=>window.prepare(0,id,false,2),id)
   for(const [cam,offset] of [[6,138],[5,89],[0,-150]]){
    for(const show of [false,true]){
     const png=await p.evaluate(args=>window.frame(...args),[take+offset,cam,true,show])
     assert.deepEqual(errors,[])
     writeFileSync(root+'/'+id+'-'+cam+'-'+Number(show)+'.png',Buffer.from(png,'base64'))
    }
    console.log(id,take+offset,cam)
   }
  }
 }else if(field){
  // FIELD=1 compares identical Challenge ticks in four cameras. Include clean ground, wear and canopy shade.
  for(const site of (process.env.ATHENS?[0]:[0,4])){
   const take=await p.evaluate(site=>window.prepare(site,site,false,2),site)
   for(const [cam,dt] of [[0,-150],[4,16],[3,92],[6,138]]){
    const jpg=await p.evaluate(args=>window.frame(...args),[take+dt,cam,true])
    assert.deepEqual(errors,[])
    writeFileSync(root+'/'+site+'-'+cam+'.jpg',Buffer.from(jpg,'base64'))
    console.log(site,cam,take+dt)
   }
  }
 }else if(process.env.FLANK||process.env.HIPS){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2))
  for(let i=0;i<(process.env.HIPS?30:28);i++){
   const jpg=await p.evaluate(args=>window.frame(...args),[take+(process.env.HIPS?60:93)+5*i,process.env.HIPS?3:6,i===0])
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
 }else if(process.env.RETURN){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2,true))
  for(const version of [16,17]){
   await p.evaluate(v=>window.restart(v),version)
   for(let i=0;i<21;i++){
    const jpg=await p.evaluate(args=>window.frame(...args),[take+88+i,3,i===0])
    assert.deepEqual(errors,[])
    writeFileSync(root+'/'+version+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
  }
 }else if(process.env.HOCK){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2,true))
  for(const version of [15,16]){
   await p.evaluate(v=>window.restart(v),version)
   for(let i=0;i<29;i++){
    const jpg=await p.evaluate(args=>window.frame(...args),[take+22+4*i,3,i===0])
    assert.deepEqual(errors,[])
    writeFileSync(root+'/'+version+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
  }
 }else if(process.env.COATBACK){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2))
  for(let i=0;i<36;i++){
   const jpg=await p.evaluate(args=>window.frame(...args),[take-30+5*i,0,i===0])
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
 }else if(process.env.GRASS){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2))
  for(const [camera,start] of [[0,-185],[6,75]]){
   for(let i=0;i<24;i++){
    const jpg=await p.evaluate(args=>window.frame(...args),[take+start+5*i,camera,i===0])
    assert.deepEqual(errors,[])
    writeFileSync(root+'/'+camera+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
  }
 }else{
  const shots=rider&&process.env.CLOSE?[[0,0,false,8]]:tail?[[0,0,false,3],[4,4,true,0]]:rider?[[0,0,false,8],[0,0,false,3]]:[[0,0,false,3],[4,4,true,0]]
  for(const [site,mount,sand,cam] of shots){
   const take=await p.evaluate(args=>window.prepare(...args),[site,mount,sand,2])
   console.log(site,take)
   for(let i=0;i<(tail?30:36);i++){
    const jpg=await p.evaluate(args=>window.frame(...args),[take+(tail?35:-30)+5*i,cam])
    assert.deepEqual(errors,[])
    writeFileSync(root+'/'+(rider||tail?cam:site)+'-'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   }
  }
 }
}finally{await b.close()}
