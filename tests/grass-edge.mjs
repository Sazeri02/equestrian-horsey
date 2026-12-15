// Foreground stability during the Athens Challenge aqueduct landing.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.env.OUT
if(root)mkdirSync(root,{recursive:true})
const rich=true
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:800,height:450}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.text().startsWith('Lighting'))console.log(m.text());if(m.type()==="error"||/validation error|failed to compile|device lost/i.test(m.text())){errors.push(m.text());console.error(m.text())}})
 await p.route('**/circuit.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'circuit.html?graphics='+(process.env.GPU?'gpu':'gl'))
 await p.evaluate(async ([rich,compact])=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const {paceSections,Pace}=await import('/content/pace.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run,course
  if((location.search.includes("gpu"))!==(view.backend==="WebGPU"))throw Error(view.backend)
  window.prepare=(site,mount,sand,index)=>{
   const c=visit(coursesAt(site)[3],site,mount,sand)
   if(c.g[index].num!==7||c.g[index].part!==0)throw Error("Wrong vertical")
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
   view.prepare(c,mount%3,!rich,rich,!!compact)
   view.reset();view.land.clear()
   return rec.events.find(e=>e.type===3&&e.index===index).tick
  }
  window.frame=(tick,camera,off)=>{
   run.seek(tick)
   const s=run.s
   view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+(course.g[s[24]]?.num??'FINISH'))
   view.land.turfLayer.clumps.visible=!off;view.draw(s,1/24,tick/120,camera,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt())
   const grass=view.land.turfLayer?.clumps
   if(!grass)throw Error('No grass')
   {
    const {count,instanceMatrix:{array:m,count:cap}}=grass
    let far=0
    for(let i=0;i<count;i++)far=Math.max(far,Math.hypot(m[16*i+12]-s[1],m[16*i+14]+s[2]))
    if(count>cap||!(far>4.5&&far<6))throw Error('Invalid grass coverage '+[far,count,cap])
    console.log('Grass',tick,count,cap,far.toFixed(3),count*grass.geometry.attributes.position.count/3)
   }
   // The rectangle excludes the moving shadow edge, fence foot and
   // flying turf. Count only deep single-pixel holes on bright ground.
   const crop=document.createElement('canvas')
   crop.width=261;crop.height=66
   const ctx=crop.getContext('2d')
   ctx.drawImage(canvas,170,378,261,66,0,0,261,66)
   const pixels=ctx.getImageData(0,0,261,66).data
   const g=(x,y)=>pixels[(x+y*261)*4+1]
   let holes=0,peak=0,mean=0,samples=0
   for(let y=1;y<65;y++)for(let x=1;x<260;x++){
    let sum=0
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i||j)sum+=g(x+i,y+j)
    const v=g(x,y),avg=sum/8
    if(v<.47*avg&&avg>48)holes++
    peak=Math.max(peak,v-avg)
    samples++;mean+=v
   }
   return {holes,peak,mean:mean/samples,png:crop.toDataURL().split(',')[1]}
  }
 },[rich,false])
 const take=await p.evaluate(()=>window.prepare(0,0,false,10))
 assert.equal(take,6809)
 for(const tick of [97,122,155]){
  const {png,...data}=await p.evaluate(t=>window.frame(t,3,false),take+tick)
  console.log(tick,data)
  assert.deepEqual(errors,[])
  if(root)writeFileSync(root+'/'+tick+'.png',Buffer.from(png,'base64'))
  assert.ok(data.holes<=1&&data.peak<72&&data.mean>85&&data.mean<145)
 }
}finally{await b.close()}
