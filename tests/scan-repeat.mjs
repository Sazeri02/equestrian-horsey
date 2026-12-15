// Run against Vite with BASE and optional GPU=1. The camera sees eight
// full repeats wide and four high. Any one-repeat spike in the high-pass
// image indicates recurring patterns in the albedo or normal field.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../floors'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']})
try{
 const p=await b.newPage({viewport:{width:1024,height:512}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('Vertex attribute')||m.text().includes('device lost'))errors.push(m.text().slice(0,330))})
 await p.route('**/grain.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'grain.html?graphics='+(process.env.GPU?'gpu':'gl'))
 await p.evaluate(async gpu=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {visit}=await import('/content/circuit.ts'),{empty}=await import('/web/sim.ts')
  const {schooling}=await import('/content/courses.ts')
  const {OrthographicCamera}=await import('/node_modules/three/build/three.module.js')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  if(view.backend!==(gpu?'WebGPU':'WebGL 2'))throw Error('Unexpected backend')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const trace=await (await fetch('/tests/traces/school.json')).json()
  window.course=(sand,night,site,low)=>{
   const c=visit(schooling,site,0,sand,night)
   trace.c=c
   const run=new Run(wasm,c,0,trace.help,0,0,trace)
   view.prepare(c,0,low,false,true)
   const floor=view.scene.getObjectByName('Competition surface'),patch=view.scene.getObjectByName('Pressed sand')
   if(!floor.material.normalMap)throw Error('no scan')
   if(sand&&floor.material!==patch.material)throw Error('Different patch material')
   window.draw=(t,close)=>{
    const {land}=view
    while(run.s[0]<t&&!run.finished)run.step(empty(),e=>{
     if(e.type!==1)return
     land.step(e.u,e.v,run.s[3],e.tick,e.limb,e.value,e.impression)
    })
    const s=run.s
    view.land.board(s[26].toFixed(2),String(run.score),"GRE  124  ELENA VARDIS","NEXT   "+s[24])
    if(!close)view.draw(s,1/24,t/120,0,false,6.1,47,0,0,run.landingAt(s))
    else{
     const unit=sand?2.6:3.35
     const lens=new OrthographicCamera(-4*unit,4*unit,2*unit,-2*unit,.035,1600)
     lens.position.set(10,35,8)
     lens.up.set(0,0,-1)
     lens.lookAt(10,0,8)
     const hidden=[]
     view.scene.traverse(o=>{if(o.isMesh&&o!==floor&&o.visible){hidden.push(o);o.visible=false}})
     view.r.render(view.scene,lens)
     for(const o of hidden)o.visible=true
    }
    return canvas.toDataURL('image/png').split(',')[1]
   }
   return !!floor.material.colorNode
  }
 },!!process.env.GPU)
 for(const [sand,night,site,low] of [[false,false,0,true],[true,false,0,true]]){
  const name=[site,sand?'sand':'grass',night?'night':'day'].join('-')
  const node=await p.evaluate(args=>window.course(...args),[sand,night,site,low])
  assert.equal(node,!!process.env.GPU)
  for(const [t,close] of [[750,false],[750,true]]){
   const frame=await p.evaluate(args=>window.draw(...args),[t,close])
   assert.deepEqual(errors,[])
   assert.ok(frame.length>16000)
   if(close){
    const report=await p.evaluate(async uri=>{
     const im=new Image()
     im.src='data:image/png;base64,'+uri
     await im.decode()
     const layer=document.createElement('canvas')
     layer.width=1024;layer.height=512
     const ctx=layer.getContext('2d')
     ctx.drawImage(im,0,0)
     const data=ctx.getImageData(0,0,1024,512).data
     return [false,true].map(vertical=>{
      const w=vertical?512:1024,h=vertical?1024:512
      let ab=0,a=0,b=0
      const row=new Float64Array(w),signal=new Float64Array(w)
      for(let y=0;y<h;y++){
       for(let x=0;x<w;x++){
        const i=4*(vertical?1024*x+y:1024*y+x)
        row[x]=(data[i]+data[i+1]+data[i+2])/3
       }
       for(let x=0;x<w;x++){
        let sum=0
        for(let j=-8;j<=8;j++)sum+=row[(x+j+w)%w]
        signal[x]=row[x]-sum/17
       }
       for(let x=128;x<w;x++){
        const l=signal[x-128],r=signal[x]
        ab+=l*r;a+=l*l;b+=r*r
       }
      }
      return {detail:Math.sqrt(a/(h*(w-128))),repeat:ab/Math.sqrt(a*b)}
     })
    },frame)
    console.log(name,report)
    for(const {detail,repeat} of report){
     assert.ok(detail>3&&Math.abs(repeat)<.08)
    }
   }
   writeFileSync(out+'/'+name+'-'+(close?'print':t)+'.png',Buffer.from(frame,'base64'))
  }
 }
}finally{await b.close()}
