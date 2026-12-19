// Balanced Athens. Without MOUNT, retain the build 358 side view ticks.
// With MOUNT, track fence 12 for that horse and save both cameras.
// COAT_EDGE=1 checks four angles on Selene under floodlights on WebGPU.
// Run against the development server with BASE and OUT set as in docs/HANDOFF.md.
// Software rendering is for visual inspection only.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const edge=process.env.COAT_EDGE==='1'
const root=process.env.OUT||'../review/hind-profile'
mkdirSync(root,{recursive:true})

const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:720,height:405}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.text().startsWith('['))console.log(m.text());if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'circuit.html?graphics='+(edge||process.env.GPU?'gpu':'gl'))
 await p.evaluate(async ()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const T=await import("/node_modules/three/build/three.module.js");let run,course
  if((location.search.includes("gpu"))!==(view.backend==="WebGPU"))throw Error(view.backend)
  window.prepare=(site,mount,sand)=>{
   const c={...visit(coursesAt(site)[3],site,mount,sand),night:sand}
   const index=c.g.findIndex(g=>g.num===12&&g.k===1);if(index<0)throw Error("missing water")
   course=c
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
   view.prepare(c,mount%3,false,false,true)
   view.reset();view.land.clear()
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=async(tick,camera)=>{
   await new Promise(resolve=>requestAnimationFrame(resolve))
   run.seek(tick)
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+(course.g[s[24]]?.num??'FINISH'))
   view.r.info.reset();view.draw(s,7/120,tick/120,camera,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt())
   const result={tick,side:camera,score:run.score,yaw:s[3],calls:view.r.info.render.drawCalls??view.r.info.render.calls,tri:view.r.info.render.triangles}
   const shot=()=>canvas.toDataURL('image/png').split(',')[1]
   const game=shot()
   const camera2=new T.PerspectiveCamera(14,16/9,.035,1800)
   const {root,bones}=view.actor
   const aim=new T.Vector3(-.305,.97,0)
   camera2.position.copy(root.localToWorld(aim.clone().add(new T.Vector3(0,0,9))))
   camera2.lookAt(root.localToWorld(aim))
   view.r.render(view.scene,camera2)
   const play=shot()
   const {landmarks}=await import('/web/limb.ts')
   result.land=[0,2].map(i=>landmarks(i).map((q,j)=>q.clone().applyMatrix4(bones[3+4*i+Math.min(j,3)].matrix).toArray().map(v=>Math.round(v*1000))))
   result.arc=s[19]
   result.phase=s[7]
   return {...result,play,game}
  }
 })
 const byEvent=edge||process.env.MOUNT!==undefined
 const mount=edge?3:Number(process.env.MOUNT??0)
 assert.ok(Number.isInteger(mount)&&mount>=0&&mount<6)
 const event=await p.evaluate(m=>window.prepare(0,m,!!location.search.includes('gpu')),mount)
 const ticks=byEvent?
  Array.from({length:13},(_,i)=>event-55+18*i):
  [0,240,14947,14961,14982,14996,15010,15024,15038,15060,15090,15120,15140,15160,15180]
 const results=[]
 for(const [j,tick] of ticks.entries()){
  if(edge&&![2,3,11,12].includes(j))continue
  const {play,game,...result}=await p.evaluate(t=>window.frame(t,3),tick)
  assert.equal(result.tick,tick)
  results.push(result)
  writeFileSync(root+'/play'+j+'.png',Buffer.from(play,'base64'))
  if(byEvent)writeFileSync(root+'/game'+j+'.png',Buffer.from(game,'base64'))
  if(edge){
   // Cover the underbelly, foreleg seam and chest in the inspection
   // camera. Count near-black pixels before any JPEG or video coding.
   const counts=await p.evaluate(async src=>{
    const img=new Image()
    img.src='data:image/png;base64,'+src
    await img.decode()
    const c=document.createElement('canvas')
    c.width=img.width;c.height=img.height
    const ctx=c.getContext('2d')
    ctx.drawImage(img,0,0)
    const px=ctx.getImageData(330,140,266,116).data
    let black=0,mid=0,lit=0
    for(let k=0;k<px.length;k+=4){
     const v=Math.max(px[k],px[k+1],px[k+2])
     if(v<8)black++
     if(v>=80&&v<190)mid++
     if(v>235)lit++
    }
    return {black,mid,lit}
   },play)
   console.log({tick,...counts})
   assert.ok(counts.mid>19000&&counts.lit>2,'Expected grey coat and lit details')
   assert.ok(counts.black<12,'Black streaks on the coat at tick '+tick)
  }
  assert.deepEqual(errors,[])
 }
 writeFileSync(root+'/draw.json',JSON.stringify(results))
}finally{await b.close()}
