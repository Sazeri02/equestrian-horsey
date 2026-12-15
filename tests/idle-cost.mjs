import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const dir=process.env.OUT||'../idle'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1100,height:660}}),errors=[]
 p.setDefaultTimeout(180000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
 await p.route('**/sample.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0}canvas{position:fixed;inset:0;width:100%;height:100%}#behind{filter:blur(6px) saturate(1.14);transform:scale(1.035)}</style><link rel="icon" href="data:,"><canvas id="arena"></canvas>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'sample.html?graphics=gl')
 await p.evaluate(async()=>{
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts')
  const {schooling}=await import('/content/courses.ts')
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),r=view.r
  assertRenderer()
  function assertRenderer(){if(!view.software||view.backend!=='WebGL 2')throw Error('Expected software GL')}
  const idle=new Run(wasm,schooling,0,1).s.slice()
  idle[1]=-12;idle[2]=-7;idle[3]=-.12
  const original=r.render.bind(r),calls=[]
  r.render=(...args)=>{
   const start=performance.now()
   original(...args)
   if(args[0]===view.scene)calls.push([r.info.render.calls,r.info.render.triangles,performance.now()-start])
  }
  window.draw=(compact,redraw)=>{
   const start=performance.now()
   if(redraw){
    view.resize(.86)
    view.resize(1)
    view.prepare(schooling,0,false,false,compact)
    view.land.board('0:00.00','0','ATHENS   2004','MARKOPOULO')
   }
   const built=performance.now()
   calls.length=0
   view.draw(idle,.02,1,-1,false)
   const submit=performance.now()
   canvas.toDataURL()
   const back=document.querySelector('#behind')
   if(back.hidden||back.width!==Math.ceil(canvas.width/2)||back.height!==Math.ceil(canvas.height/2))throw Error('Wrong blur buffer')
   const bounds=r.getContext().getParameter(r.getContext().VIEWPORT)
   if(bounds[0]||bounds[1]||bounds[2]!==canvas.width||bounds[3]!==canvas.height)throw Error('Portrait clipped')
   return {compact,calls,prepare:built-start,submit:submit-built,wait:performance.now()-submit,total:performance.now()-start}
  }
 })
 const result=[]
 for(const [width,height,redraw] of [[1100,660,true],[1100,660,false],[393,813,true],[393,813,false]]){
  if(redraw)await p.setViewportSize({width,height})
  const row=await p.evaluate(v=>window.draw(true,v),redraw)
  assert.equal(row.calls.length,redraw?2:1)
  assert.ok(row.calls.at(-1)[1]>190000)
  if(redraw)assert.ok(row.calls[0][1]<400000)
  console.log(JSON.stringify(row))
  result.push(row)
  assert.deepEqual(errors,[])
  await p.screenshot({path:dir+'/'+result.length+'.jpg',quality:97})
 }
 writeFileSync(dir+'/measure.json',JSON.stringify(result,null,2))
}finally{await b.close()}
