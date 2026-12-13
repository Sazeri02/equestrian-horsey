import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const folder='../release944/angles/'
mkdirSync(folder,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/stand.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5330/')+'stand.html')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling,ring,xc,dressage}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas)
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  let run,id,low
  window.frame=async(key,tick,compact,cam)=>{
   if(id!==key||low!==compact){
    const course=key==='test'?dressage('test','Schooling test'):['xc','return'].includes(key)?xc:key==='c'?ring[2]:schooling
    const data=await (await fetch('/tests/traces/'+key+'.json')).json()
    data.c=course;data.version=15
    run=new Run(wasm,course,0,data.help,0,0,data)
    view.prepare(course,0,compact);id=key;low=compact
   }
   run.seek(tick)
   view.reset();view.land.clear();if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
   const s=run.s
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,tick/120,cam,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt())
   return {tick:s[0],mask:s[15],air:s[19],faults:s[27],canvas:[canvas.width,canvas.height],backend:view.backend,draws:view.r.info.render.calls,triangles:view.r.info.render.triangles,jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 })
 const results={}
 for(const [id,tick,name,compact,cam=7] of [
  ['school',628,'lift',false,5],['school',639,'elbows',false,5],['school',657,'crest',false,5],
  ['school',705,'reach',false,5],['school',723,'contact',false,5],['school',732,'bearing',false,5],
  ['school',639,'grandstand',false],['c',5752,'bend',true,0],['return',24878,'water',true,5],
  ['c',2834,'night',true,5],['test',4150,'diagonal',true,5],['contact',1306,'four-faults',true]
 ]){
  const {jpg,...info}=await p.evaluate(a=>window.frame(...a),[id,tick,compact,cam])
  assert.equal(info.tick,tick)
  if(name==='four-faults')assert.equal(info.faults,4)
  if(name==='back-rail')assert.equal(info.faults,0)
  results[name]={id,cam,compact,...info}
  writeFileSync(folder+name+'.jpg',Buffer.from(jpg,'base64'))
  console.log(name,tick,info.mask,info.faults,info.canvas)
 }
 assert.deepEqual(errors,[])
 writeFileSync(folder+'frames.json',JSON.stringify(results,null,2)+'\n')
}finally{await b.close()}
