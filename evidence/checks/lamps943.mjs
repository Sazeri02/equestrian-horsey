import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const folder='../lantern943/angles/'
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
  const {PerspectiveCamera}=await import('/tests/film-camera.ts')
  window.frame=async(key,tick,compact,cam,glow)=>{

   if(id!==key||low!==compact){
    const course=key==='test'?dressage('test','Schooling test'):['xc','return'].includes(key)?xc:key==='c'?ring[2]:schooling
    const data=await (await fetch('/tests/traces/'+key+'.json')).json()
    data.c=course;data.version=15
    run=new Run(wasm,course,0,data.help,0,0,data)
    view.prepare(course,0,compact);id=key;low=compact
   }
   let glowCount=0,heads=0,plates=0
   view.scene.traverse(o=>{
    if(o.name==='Bank glow'){o.visible=glow;glowCount++}
    if(o.name==='Floodlights')heads++
    if(o.name==='Olive relief')plates++
   })
   run.seek(tick)
   view.reset();view.land.clear();if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
   const s=run.s
   view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
   view.draw(s,1/120,tick/120,cam,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt())
   if(cam>7){
    const camera=new PerspectiveCamera(cam===9?19:cam===10?24:28,16/9,.04,1800)
    if(cam===9){camera.position.set(-15,4,-20);camera.lookAt(50,21,57)}
    else if(cam===10){camera.position.set(-17,1.26,-21);camera.lookAt(-16.4,.95,-14)}
    else {camera.position.set(-19.5,1.52,-19.2);camera.lookAt(-14.65,1.62,-14)}
    view.r.render(view.scene,camera)
   }
   return {glowCount,heads,plates,tick:s[0],mask:s[15],air:s[19],faults:s[27],canvas:[canvas.width,canvas.height],backend:view.backend,draws:view.r.info.render.calls,triangles:view.r.info.render.triangles,jpg:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  }
 })
 const results={}
 for(const [id,tick,name,compact,cam=7,glow=true] of [
  ['c',2650,'entry',false,0],['c',2834,'portrait',false,5],['c',2834,'rail',false,8],['c',2834,'clean',false,8,false],
  ['c',2834,'housing',false,9],['c',2834,'core',false,9,false],['c',2834,'silver',false,10],['c',2834,'small',true,8],
  ['c',2834,'rider',true,2],['school',1677,'left',false],['test',4150,'diagonal',true],['contact',1306,'four-faults',true]
 ]){
  const {jpg,...info}=await p.evaluate(a=>window.frame(...a),[id,tick,compact,cam,glow])
  assert.equal(info.tick,tick)
  if(name==='four-faults')assert.equal(info.faults,4)
  if(name==='back-rail')assert.equal(info.faults,0)
  results[name]={id,cam,compact,glow,...info}
  writeFileSync(folder+name+'.jpg',Buffer.from(jpg,'base64'))
  console.log(name,tick,info.mask,info.faults,info.canvas)
 }
 assert.deepEqual(errors,[])
 writeFileSync(folder+'frames.json',JSON.stringify(results,null,2)+'\n')
}finally{await b.close()}
