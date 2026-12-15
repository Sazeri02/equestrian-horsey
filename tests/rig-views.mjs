import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const folder='../rig954/angles/'
mkdirSync(folder,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const all=[],base=process.env.BASE||'http://localhost:5330/'
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/study.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto(base+'study.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const lessons=await (await fetch('/rounds.json')).json()
  const data=lessons.find(r=>r.id==='balanced')
  data.c=schooling;data.version=14
  const run=new Run(wasm,schooling,0,data.help,0,0,data)
  window.setup=mode=>{view.prepare(schooling,0,mode==='performance',mode==='cinematic');view.reset();view.land.clear()}
  window.shoot=async(tick,cam=7)=>{
   run.seek(tick)
   const s=run.s
   view.reset();view.land.clear();run.restoreFooting(view.land.footing.stepAt)
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
   const h=view.actor.horse
   return {tick,cam,mask:s[15],bones:h.skeleton.bones.length,vertices:h.geometry.attributes.position.count,triangles:h.geometry.index.count/3,backend:view.backend,width:canvas.width,height:canvas.height,jpg:canvas.toDataURL('image/jpeg',.98).split(',')[1]}
  }
  window.bench=async()=>{
   const times=[]
   view.resize(.5)
   const gl=canvas.getContext('webgl2'),pixel=new Uint8Array(4)
   for(let i=0;i<30;i++){
    run.seek(772+5*i)
    const s=run.s
    const start=performance.now()
    view.draw(s,5/120,s[0]/120,7,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s))
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=5)times.push(performance.now()-start)
   }
   view.resize(1)
   return times
  }
 })
 for(const mode of ['balanced','cinematic','performance','cinematic']){
  await p.evaluate(mode=>window.setup(mode),mode)
  for(const [tick,cam] of all.length===3?[[875,7]]:[[746,7],[803,7],[833,7],[860,7],[875,7],[889,7],[927,7],[833,0],[875,5],[811,6]]){
   const {jpg,...row}=await p.evaluate(([t,c])=>window.shoot(t,c),[tick,cam])
   writeFileSync(folder+mode+'-'+tick+'-'+cam+'.jpg',Buffer.from(jpg,'base64'))
   assert.equal(row.bones,mode==='cinematic'?205:21)
   if(tick===875&&cam===7)console.log(mode,row)
   if(tick===875&&cam===7)all.push({mode,...row})
  }
  if(all.length===4)break
  const times=await p.evaluate(()=>window.bench())
  const median=times.slice().sort((a,b)=>a-b)[12]
  Object.assign(all.at(-1),{times,median})
  console.log(mode,median)
 }
 assert.deepEqual(errors,[])
 writeFileSync('../rig954/views.json',JSON.stringify(all))
}finally{await b.close()}
