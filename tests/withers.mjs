// Inspect a patch on the withers under the shadow of the saddle.
// Run against Vite in Chromium with the software WebGPU adapter.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT||'../withers'
mkdirSync(root,{recursive:true})

const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:800,height:450}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'circuit.html?graphics=gpu')
 const results=await p.evaluate(async ()=>{
  const {T:{PerspectiveCamera,Vector3,Color}}=await import("/tests/lens-chart.ts")
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  if(view.backend!=='WebGPU')throw Error(view.backend)
  const prepare=(site,mount,sand,index)=>{
   const c=visit(coursesAt(site)[3],site,mount,sand)
   if(c.g[index].num!==7||c.g[index].part!==0)throw Error("Wrong vertical")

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
   view.prepare(c,mount%3,true,false,true)
   view.reset();view.land.clear()
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  const take=prepare(0,0,false,10)
  const actor=view.actor
  for(const o of view.scene.children)if(!o.isLight&&o!==actor.root)o.visible=false
  view.scene.background=new Color(0xacbcc0)
  const lens=new PerspectiveCamera(32,16/9,.04,40)
  const frame=async tick=>{
   await new Promise(done=>requestAnimationFrame(done))
   run.seek(tick)
   const s=run.s
   actor.pose(s,tick/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt())
   view.land.update(s,3)
   actor.root.updateMatrixWorld(true)
   const focus=new Vector3(.722,1.86,.10).applyMatrix4(actor.bones[1].matrixWorld)
   lens.position.copy(new Vector3(.18,.32,1.44).transformDirection(actor.root.matrixWorld).multiplyScalar(1.08)).add(focus)
   lens.lookAt(focus)
   view.r.render(view.scene,lens)
   const c=document.createElement('canvas')
   c.width=800;c.height=450
   const ctx=c.getContext('2d')
   ctx.drawImage(canvas,0,0)
   const w=54,h=45,px=ctx.getImageData(92,237,w,h).data
   const luma=i=>.299*px[4*i]+.587*px[4*i+1]+.114*px[4*i+2]
   let jumps=0,total=0
   for(let j=0;j<h;j++)for(let i=1;i<w-1;i++){
    const k=j*w+i
    total+=luma(k)
    if(Math.abs(luma(k-1)-2*luma(k)+luma(k+1))>13)jumps++
   }
   return {jumps,mean:total/(h*(w-2)),image:c.toDataURL().split(',')[1]}
  }
  return [await frame(take+102),await frame(take+124),await frame(take+102)]
 })
 assert.deepEqual(errors,[])
 for(const [i,{jumps,mean,image}] of results.entries()){
  writeFileSync(root+'/'+i+'.png',Buffer.from(image,'base64'))
  console.log({i,jumps,mean})
  if(i===1)continue
  assert.ok(mean>48&&mean<131,'Missing body or blown highlight')
  assert.ok(jumps<50,'Hard shadow steps across the withers')
 }
 assert.equal(results[0].jumps,results[2].jumps)
 assert.equal(results[0].mean,results[2].mean)
}finally{await b.close()}
