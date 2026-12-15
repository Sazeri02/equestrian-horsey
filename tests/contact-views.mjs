// Render clear rides under several sky conditions with the in-game cameras at 24 fps.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../contact-views'
mkdirSync(root,{recursive:true})
const rich=true
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:process.env.PORTRAIT?{width:576,height:324}:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.text().startsWith('Lighting ')||m.text().startsWith('Loose sand '))console.log(m.text());if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'circuit.html?graphics=gl')
 await p.evaluate(async ([rich,compact,night])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.prepare=(site,mount,sand,index)=>{
   const c=visit(coursesAt(site)[3],site,mount,sand,night&&site===0)
   const ride=new Run(wasm,c,mount%3,0)
   const zones=paceSections(c)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    if(site===8||site===5)cmd[2]=Number(zones[ride.j]===Pace.Extend)
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,mount%3,0,0,0,rec)
   view.prepare(c,mount%3,!rich,rich,!!compact)
   view.reset();view.land.clear()
   const expected=site===0?(night?(sand?'attica_sand':'attica_grass'):'orlando_stadium'):site===4?'stadium_01':site===5?'glass_vault':site===8?'light_bridges':undefined
   if(view.scene.environment?.name!==expected)throw Error('Wrong arena light')
   const vault=view.scene.getObjectByName('Vault glazing')
   if(site===5){
    const panes=vault?.children[0]
    if(!panes?.material.transparent||panes.material.depthWrite||panes.geometry.index.count<960*36)throw Error('Lost roof panes')
   }else if(vault)throw Error('Glazing leaked to another arena')
   if(site===8||site===5){
    if(view.scene.getObjectByName('Grass bank')||view.scene.getObjectByName('Crest flags'))throw Error('Outdoor bank or masts inside hall')
   }else if(!view.scene.getObjectByName('Grass bank')||!view.scene.getObjectByName('Crest flags'))throw Error('Missing stadium perimeter')
   const ground=view.scene.getObjectByName('Competition surface').material
   if(!ground.map||!ground.bumpMap||ground.map===ground.bumpMap||!view.scene.getObjectByName('Cloud layer'))throw Error('Missing outdoor material')
   if(ground.userData.scan!==(sand?'dense_sand':'grass_ground')||!ground.normalMap)throw Error('Missing scan')
   if(sand&&view.scene.getObjectByName('Pressed sand').material!==ground)throw Error('Mismatched sand relief')
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=(tick,camera)=>{
   run.seek(tick)
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/24,tick/120,camera,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const spray=view.scene.getObjectByName('Loose sand')
   if(!!spray!==!!run.course.circuit?.sand)throw Error('Stale loose sand')
   if(spray){
    const values=spray.instanceMatrix.array.subarray(0,spray.count*16)
    if(spray.count>360||values.some(v=>!Number.isFinite(v)))throw Error('Invalid sand spray')
    console.log('Loose sand',tick,spray.count)
    window.sandData=Array.from(values)
    if(spray.count)window.sandData.push(...spray.instanceColor.array.subarray(0,3*spray.count))
   }
   const grass=view.land.turfLayer?.clumps
   if(grass){
    const {count,instanceMatrix:{array:m,count:cap}}=grass
    let far=0
    for(let i=0;i<count;i++)far=Math.max(far,Math.hypot(m[16*i+12]-s[1],m[16*i+14]+s[2]))
    if(count>cap||!(far>4.5&&far<6))throw Error('Invalid grass coverage '+[far,count,cap])
    console.log('Grass',tick,count,cap,far.toFixed(3),count*grass.geometry.attributes.position.count/3)
   }
   console.log('Lighting',view.r.info.render.calls,view.scene.environment?.name||'direct',view.scene.environmentIntensity,view.scene.environmentRotation.y)
   return canvas.toDataURL('image/jpeg',.95).split(',')[1]
  }
 },[rich,!!process.env.COMPACT,!!process.env.NIGHT])
 if(process.env.WALL){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2))
  for(let i=0;i<20;i++){
   const tick=take+76+i*4
   const jpg=await p.evaluate(args=>window.frame(...args),[tick,6])
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   console.log(i,tick)
  }
 }else if(process.env.KEYPLAY){
  const take=await p.evaluate(()=>window.prepare(0,0,false,12))
  const cam=Number(process.env.LENS||7)
  for(let i=0;i<21;i++){
   const tick=take+(cam===7?-36:-112)+i*6
   const jpg=await p.evaluate(args=>window.frame(...args),[tick,cam])
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
   console.log(i,tick)
  }
 }else if(process.env.MEANDER){
  const take=await p.evaluate(()=>window.prepare(0,0,false,12))
  for(const [angle,d,cam] of [['saddle',-145,2],['high',-98,4],['follow',-72,0],['rail',-16,7],['track',30,3],['rear',120,7]]){
   const jpg=await p.evaluate(args=>window.frame(...args),[take+d,cam])
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+angle+'.jpg',Buffer.from(jpg,'base64'))
   console.log(angle,take+d)
  }
 }else if(process.env.PAN){
  const take=await p.evaluate(()=>window.prepare(0,0,false,2))
  for(let i=0;i<14;i++){
   const jpg=await p.evaluate(t=>window.frame(t,3),take+61+6*i)
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
 }else if(process.env.HARROW){
  const take=await p.evaluate(()=>window.prepare(5,2,true,2))
  const history=[]
  for(let i=0;i<16;i++){
   const jpg=await p.evaluate(t=>window.frame(t,6),take+89+4*i)
   history.push(await p.evaluate(()=>window.sandData))
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
  assert.ok(history.some(v=>v.length>19*20))
  for(const i of [13,9,0,7]){
   const values=await p.evaluate(t=>{window.frame(t,6);return window.sandData},take+89+4*i)
   assert.deepEqual(values,history[i])
  }
  assert.deepEqual(errors,[])
 }else if(process.env.MANE){
  const take=await p.evaluate(()=>window.prepare(5,2,true,2))
  for(let i=0;i<17;i++){
   const jpg=await p.evaluate(t=>window.frame(t,2),take-37+6*i)
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
 }else if(process.env.PORTRAIT){
  const take=await p.evaluate(()=>window.prepare(4,4,true,2))
  for(let i=0;i<32;i++){
   const jpg=await p.evaluate(t=>window.frame(t,5),take+102+5*i)
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
  }
 }else for(const [site,mount,sand,name] of [[0,0,false,'athens'],[4,4,true,'rome'],[8,5,true,'geneva'],[5,2,true,'paris']]){
  if(process.env.FEW&&!process.env.FEW.includes(name))continue
  const take=await p.evaluate(args=>window.prepare(...args),[site,mount,sand,2])
  for(const [angle,d,cam] of [['approach',-31,0],['track',26,3],['landing',96,6],['portrait',192,5],['rider',-31,8],['saddle',-31,2],['high',-31,4]]){
   if(process.env.LENS&&!process.env.LENS.split(',').includes(angle))continue
   const jpg=await p.evaluate(args=>window.frame(...args),[take+d,cam])
   assert.deepEqual(errors,[])
   const label=name+'-'+angle
   writeFileSync(root+'/'+label+'.jpg',Buffer.from(jpg,'base64'))
   console.log(label,take+d)
  }
 }
}finally{await b.close()}
