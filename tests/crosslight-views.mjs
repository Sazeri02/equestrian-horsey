import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../crosslight'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:720,height:406}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.route('**/shade.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'shade.html?graphics=gl')
 await p.evaluate(async ()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {empty}=await import('/web/sim.ts')
  const {visit,coursesAt}=await import('/content/circuit.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run


  let mask,enabled
  window.setup=(sand,low)=>{
   const c=visit(coursesAt(0)[3],0,0,sand,true)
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
   const mat=view.scene.getObjectByName('Competition surface').material
   const old=mat.onBeforeCompile
   enabled={value:1}
   mat.onBeforeCompile=(shader,r)=>{
    old.call(mat,shader,r)
    mask=shader.uniforms.bankShade.value.image
    shader.uniforms.showShade=enabled
    shader.fragmentShader='uniform float showShade;\n'+shader.fragmentShader.replace('1.-loss','1.-showShade*loss')
   }
  }
  window.sample=(tick,cam,show)=>{
   run.seek(tick)
   const s=run.s
   view.reset()
   enabled.value=show
   view.draw(s,1/24,tick/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   return {mask:mask.toDataURL().split(',')[1],img:canvas.toDataURL('image/png').split(',')[1],calls:view.r.info.render.calls}
  }
 })
 for(const sand of [false,true]){
  const name=sand?'sand':'turf'
  await p.evaluate(args=>window.setup(...args),[sand,!sand])
  const rows=[]
  for(const [tick,cam] of [[691,0],[748,3],[818,1],[691,0]]){
   const sample=show=>p.evaluate(args=>window.sample(...args),[tick,cam,show])
   await sample(0)
   const a=await sample(0),b=await sample(1)
   assert.deepEqual(errors,[])
   // Warm the relay and cached scenery before comparing the two draws.
   assert.ok(a.img!==b.img&&a.mask===b.mask&&a.calls===b.calls)
   if(rows.length===3)assert.ok(rows[0]===b.mask)
   rows.push(b.mask)
   for(const [tag,bytes] of [['old',a.img],['new',b.img],['map',b.mask]])
    writeFileSync(out+'/'+name+tick+tag+'.png',Buffer.from(bytes,'base64'))
   console.log(name,tick,b.calls)
  }
 }
}finally{await b.close()}
