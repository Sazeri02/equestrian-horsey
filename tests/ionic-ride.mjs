// Ride the Athens water, the first double after it or the red and white oxer.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../ionic'
mkdirSync(root,{recursive:true})
const sunlit=!!process.env.SUNLIT
const rich=true, gpu=!!process.env.GPU, water=!!process.env.WATER, oxer=sunlit||!!process.env.OXER
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:water||oxer?{width:640,height:360}:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'circuit.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ([rich,compact,oxer,sunlit])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if((location.search.includes("gpu"))!==(view.backend==="WebGPU"))throw Error(view.backend)
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.prepare=(site,mount,sand,index)=>{
   const c=visit(coursesAt(site)[3],site,mount,sand)
   if(index<0){
    index=oxer?c.g.findIndex(g=>g.num===7&&!g.part&&g.k===1):c.g.findIndex(g=>g.k===2)
    if(oxer&&!c.g[index]?.l)throw Error('Missing oxer')
    if(index<0)throw Error("No open water")
   }else if(c.g[index].num!==4||c.g[index].part!==1)throw Error("Wrong combination")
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
   view.prepare(c,mount%3,!rich,rich,!!compact)
   view.reset()
   if(sunlit)view.rotate(2.94,-.18)
   else if(oxer)view.rotate(-.59,-.87)
   view.land.clear()
   const expected=site===0?'orlando_stadium':site===4?'stadium_01':site===5?'glass_vault':site===8?'light_bridges':undefined
   if(view.scene.environment?.name!==expected)throw Error('Wrong arena light')
   const ground=view.scene.getObjectByName('Competition surface').material
   if(!ground.map||!ground.bumpMap||ground.map===ground.bumpMap||!view.scene.getObjectByName('Cloud layer'))throw Error('Missing outdoor material')
   if(ground.userData.scan!==(sand?'dense_sand':'grass_ground')||!ground.normalMap)throw Error('Missing scan')
   if(sand&&view.scene.getObjectByName('Pressed sand').material!==ground)throw Error('Mismatched sand relief')
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=(tick,camera)=>{
   run.seek(tick)
   if(view.actor.horse.skeleton.bones.length!==205)throw Error("Wrong horse detail")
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
   return canvas.toDataURL(sunlit?'image/png':'image/jpeg',.95).split(',')[1]
  }
 },[rich,!process.env.FULL,oxer,sunlit])
 const jump=process.env.AT?process.env.AT.split(',').map(Number):sunlit?Array.from({length:25},(_,i)=>36+i*5):[46,67,84,99,113,126,145]
 const shots=oxer?[[3,jump]]:water?[[0,[-92,-57,-21,5,24,49,75]]]:process.env.STAND?[[7,[-48,22]]]:process.env.QUICK?[[0,[-81,-36,20,112,140]]]:[[0,[-120,-81,-60,-36,-12,20,60,112,150]],[3,[-12,16,44,110]],[8,[-84,-46,-26]]]
 for(const [angle,frames] of shots){
  const take=await p.evaluate(i=>window.prepare(0,0,false,i),water||oxer?-1:6)
  console.log(angle,take)
  for(const tick of frames){
   const start=performance.now()
   const jpg=await p.evaluate(args=>window.frame(...args),[take+tick,angle])
   if(oxer)console.log(tick,Math.round(performance.now()-start))
   assert.deepEqual(errors,[])
   writeFileSync(root+'/'+angle+'-'+tick+(sunlit?'.png':'.jpg'),Buffer.from(jpg,'base64'))
  }
 }
}finally{await b.close()}
