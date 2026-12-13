// Run with Vite on 5330 and the static game on 4347/game/.
// No changes to the renderer, clocks, sim state, audio or input mapping.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {platform,arch} from 'node:os'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const report={chromium:browser.version(),os:platform(),arch:arch(),render:'WebGL 2, SwiftShader'}
const errors=[]
const watch=p=>p.on('pageerror',e=>errors.push(e.message))
const quantiles=list=>{
 const s=list.slice().sort((a,b)=>a-b)
 return [.5,.95,.99,1].map(n=>+s[Math.ceil(s.length*n)-1].toFixed(2))
}
try{
 const live=await browser.newPage({viewport:{width:960,height:540}})
 watch(live)
 await live.goto((process.env.BASE||'http://127.0.0.1:4347/game/')+'?graphics=gl')
 await live.waitForSelector('.home')
 await live.evaluate(()=>document.fonts.ready)
 const click=action=>live.locator('[data-act="'+action+'"]').first().click({force:true})
 for(const a of ['ride','quick0','help0'])await click(a)
 await live.evaluate(()=>{
  const t=()=>performance.now()
  const q=window.sample={frames:[]}
  document.addEventListener('click',()=>q.start=t(),{capture:true,once:true})
  const observe=new MutationObserver(()=>{
   if(!q.start)return
   if(!q.hud&&document.querySelector('#hud'))q.hud=t()
   if(!q.sheet&&document.querySelector('[data-act="last"]')){
    q.sheet=t()
    observe.disconnect()
    requestAnimationFrame(()=>requestAnimationFrame(()=>q.after=t()))
   }
  })
  observe.observe(document.body,{childList:true,subtree:true})
  const mark=()=>{
   if(q.after)return
   q.frames.push(t())
   requestAnimationFrame(mark)
  }
  requestAnimationFrame(mark)
 })
 await click('warm')
 await live.waitForSelector('#hud')
 await live.waitForFunction(()=>!document.getElementById('preparing'))
 for(let j=0;j<6;j++)await live.keyboard.press('c')
 for(let j=0;j<3;j++)await live.keyboard.press('w')
 await live.keyboard.press('x')
 await live.waitForFunction(()=>window.sample.after,undefined,{timeout:120000})
 const q=await live.evaluate(()=>{
  const c=document.getElementById('arena')
  return {...window.sample,canvas:[c.width,c.height],result:document.querySelector('main').innerText.split('\n').slice(0,8)}
 })
 assert.ok(q.result.includes('CLEAR ROUND'))
 const intervals=q.frames.slice(1).flatMap((n,i)=>q.frames[i]>=q.hud+5000&&n<q.sheet?[n-q.frames[i]]:[])
 assert.ok(intervals.length>50)
 report.live={viewport:[960,540],...q,intervalMs:quantiles(intervals),count:intervals.length}
 console.log('Release, no capture',q.result,report.live.intervalMs,intervals.length,q.sheet-q.start,q.after-q.sheet)
 await live.close()

 const p=await browser.newPage({viewport:{width:680,height:384}})
 watch(p)
 await p.route('**/cost.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
 await p.goto((process.env.DEV||'http://localhost:5330/')+'cost.html?graphics=gl')
 report.scene=await p.evaluate(async()=>{
  const now=()=>performance.now(),start=now()
  const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
  const {schooling,ring,xc,dressage}=await import('/content/courses.ts')
  const canvas=document.querySelector('canvas'),view=await gameView(canvas),{r}=view,gl=r.getContext()
  const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
  const initMs=now()-start,rows=[],pixel=new Uint8Array(4)
  const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  for(const [id,label,base,cam,course] of [
   ['school','Approach',490,0,schooling],['school','Grandstand',623,7,schooling],
   ['contact','Back rail',1210,7,schooling],['test','Dressage',4088,0,dressage('test','Schooling test')],
   ['return','Water',24814,7,xc],['c','Night',2770,0,ring[2]]
  ]){
   const data=await (await fetch('/tests/traces/'+id+'.json')).json()
   data.c=course;data.version=15
   const run=new Run(wasm,course,0,data.help,0,0,data),s=run.s
   const begin=now()
   view.prepare(course,0,true)
   const prepareMs=now()-begin
   run.seek(base)
   view.reset();view.land.clear();if(view.land.footing)run.restoreFooting(view.land.footing.stepAt)
   const draw=()=>{
    view.land.board(s[26].toFixed(2),String(run.score),'GRE  124  ELENA VARDIS','NEXT   '+s[24])
    view.draw(s,1/60,s[0]/120,cam,false,6.1,47,0,0,run.landingAt(),false,false,run.prepared,run.leanAt())
   }
   const before=now()
   draw();sync()
   const firstMs=now()-before,frames=[]
   for(let j=0;j<64;j++){
    const a=now()
    for(let k=0;k<2;k++)run.step(empty(),e=>{if(e.type===1)view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
    const b=now()
    draw()
    const c=now()
    sync()
    const d=now()
    frames.push({tick:s[0],sim:b-a,draw:c-b,total:d-a,calls:r.info.render.calls,triangles:r.info.render.triangles})
   }
   if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL error in '+label)
   rows.push({id,label,base,cam,prepareMs,firstMs,frames,programs:r.info.programs.length,...r.info.memory})
  }
  return {initMs,backend:view.backend,canvas:[canvas.width,canvas.height],scale:view.scale,detail:'Compact',durationMs:now()-start,rows}
 })
 for(const row of report.scene.rows){
  assert.equal(row.frames.at(-1).tick,row.base+128)
  for(const k of ['total','sim','draw','calls','triangles'])row[k]=quantiles(row.frames.map(f=>f[k]))
  console.log(row.label,row.total,row.calls[0],row.triangles[0],row.programs)
 }
 assert.deepEqual(errors,[])
 writeFileSync(process.env.REPORT||'evidence/checks/route943.json',JSON.stringify(report)+'\n')
}finally{await browser.close()}
