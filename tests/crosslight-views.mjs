import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const gpu=!!process.env.GPU,hall=process.env.SITE==='8'
const out=process.env.OUT||'../crosslight-'+(gpu?'gpu':'gl')
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader',...gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]]})
try{
 const p=await b.newPage({viewport:{width:720,height:406}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.route('**/shade.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 // Intercept only the development module. Compare the full mask with
 // black in the same shader, without adding a toggle to the game.
 await p.route('**/web/crosslight.ts*',async route=>{
  const res=await route.fetch()
  const code=await res.text()
  const body=code.replace('sum.restore();',`sum.restore();
   window.shadowMap=sum.canvas.toDataURL()
   if(!window.on){sum.fillStyle='black';sum.fillRect(0,0,size,size)}`)
  assert.notEqual(body,code)
  await route.fulfill({response:res,body})
 })
 await p.goto((process.env.BASE||'http://localhost:5330/')+'shade.html?graphics='+(gpu?'gpu':'gl'))
 await p.evaluate(async ()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {empty}=await import('/web/sim.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(location.search.includes("gpu")!==(view.backend==="WebGPU"))throw Error(view.backend)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run
  window.setup=(sand,low,site)=>{
   const c=visit(coursesAt(site)[3],site,0,sand,site===0)
   const ride=new Run(wasm,c,0,0)
   while(!ride.finished&&ride.s[0]<120*c.limit){
    const cmd=empty();cmd[6]=0
    if(ride.s[0]<3)cmd[5]=1
    ride.step(cmd)
   }
   const rec=ride.finish()
   if(rec.result.status!==1||rec.result.score!==0)throw Error('Expected a clear ride')
   run=new Run(wasm,c,0,0,0,0,rec)
   view.prepare(c,0,low)
  }
  window.sample=(tick,cam,show)=>{
   run.seek(tick)
   const s=run.s
   view.reset()
   window.on=show
   view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   return {mask:window.shadowMap.split(',')[1],img:canvas.toDataURL('image/png').split(',')[1],calls:view.r.info.render.calls}
  }
 })
 for(const sand of hall?[true]:process.env.SURFACE?[process.env.SURFACE==='sand']:[false,true]){
  const name=hall?'geneva':sand?'sand':'turf'
  await p.evaluate(args=>window.setup(...args),[sand,process.env.DETAIL?process.env.DETAIL==='compact':!sand,hall?8:0])
  const rows=[]
  for(const [tick,cam] of [[691,0],[748,3],[818,1],[691,0]]){
   const sample=show=>p.evaluate(args=>window.sample(...args),[tick,cam,show])
   await sample(0)
   const a=await sample(0),b=await sample(1)
   assert.deepEqual(errors,[])
   // Warm the relay and cached scenery before comparing the two draws.
   assert.ok(a.img!==b.img&&a.mask===b.mask)
   if(!gpu)assert.equal(a.calls,b.calls)
   // WebGPU accumulates render counters. Inspect darkening on the
   // composited field instead of comparing the cumulative counts.
   const changed=await p.evaluate(async images=>{
    const pixels=await Promise.all(images.map(async src=>{
     const img=new Image()
     img.src='data:image/png;base64,'+src
     await img.decode()
     const c=document.createElement('canvas')
     c.width=img.width;c.height=img.height
     const ctx=c.getContext('2d')
     ctx.drawImage(img,0,0)
     return ctx.getImageData(0,0,c.width,c.height).data
    }))
    const [a,b]=pixels
    let darker=0,lighter=0
    for(let k=0;k<a.length;k+=4){
     const delta=a[k]+a[k+1]+a[k+2]-b[k]-b[k+1]-b[k+2]
     if(delta>9)darker++
     if(delta< -9)lighter++
    }
    return {darker,lighter}
   },[a.img,b.img])
   assert(changed.darker>500&&changed.lighter<changed.darker*.05,JSON.stringify(changed))
   if(rows.length===3)assert.ok(rows[0]===b.mask)
   rows.push(b.mask)
   for(const [tag,bytes] of [['old',a.img],['new',b.img],['map',b.mask]])
    writeFileSync(out+'/'+name+tick+tag+'.png',Buffer.from(bytes,'base64'))
   console.log(name,tick,changed)
  }
 }
}finally{await b.close()}
