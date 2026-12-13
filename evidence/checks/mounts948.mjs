// Verify both GLBs on all mounts, including a reverse seek across takeoff.
import {chromium} from 'playwright'
import {createHash} from 'node:crypto'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const root='../review/mounts948'
mkdirSync(root,{recursive:true})
try{
 const builds=[],errors=[]
 for(const [tag,url] of [['prior',process.env.BEFORE||'http://localhost:5367/'],['now',process.env.BASE||'http://localhost:5330/']]){
  const page=await browser.newPage({viewport:{width:960,height:540}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/mounts.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url+'mounts.html')
  await page.evaluate(async()=>{
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{empty}=await import('/web/sim.ts')
   const {schooling}=await import('/content/courses.ts'),{pairs}=await import('/web/competition.ts')
   const canvas=document.querySelector('canvas'),view=await gameView(canvas)
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer())
   let ride
   window.prepare=(horse,low)=>{
    const sim=new Run(wasm,schooling,horse,0)
    while(sim.s[0]<1100&&!sim.finished){
     const input=empty()
     input[6]=0
     if(sim.s[0]<3)input[5]=1
     sim.step(input)
    }
    const launch=sim.rec.events.find(e=>e.type===3)?.tick,land=sim.rec.events.find(e=>e.type===12)?.tick
    if(!launch||!land)throw Error('No jump for '+horse)
    view.prepare(schooling,horse,low)
    ride=new Run(wasm,schooling,horse,0,0,0,sim.finish())
    return {name:pairs[horse].horse,launch,land}
   }
   window.capture=([tick,cam])=>{
    ride.seek(tick);view.reset();view.land.clear()
    if(view.land.footing)ride.restoreFooting(view.land.footing.stepAt)
    const s=ride.s
    view.land.board(s[26].toFixed(2),String(ride.score),'SCHOOLING','NEXT   '+s[24])
    view.draw(s,1/120,tick/120,cam,false,6.1,47,0,0,ride.landingAt(),false,false,ride.prepared,ride.leanAt())
    const actor=view.actor
    return {tick:s[0],cam,mask:s[15],calls:view.r.info.render.calls,triangles:view.r.info.render.triangles,
     pose:[...s,...actor.bones.flatMap(b=>b.matrixWorld.elements),...actor.limbs.flatMap(l=>l.hand.matrixWorld.elements)],
     png:canvas.toDataURL().split(',')[1]}
   }
  })
  const samples=[]
  for(const compact of [true,false])for(let horse=0;horse<3;horse++){
   const {name,launch,land}=await page.evaluate(a=>window.prepare(...a),[horse,compact])
   const points=[[launch-22,0],[launch,7],[Math.floor((land+launch)/2),5],[land,7],[land+31,0],[launch,7]]
   const frames=[]
   for(const point of points){
    const {pose,png,...row}=await page.evaluate(p=>window.capture(p),point)
    assert.equal(row.tick,point[0])
    const image=Buffer.from(png,'base64')
    const digest=x=>createHash('sha256').update(x).digest('hex')
    const sample={name,compact,...row,poseHash:digest(JSON.stringify(pose)),imageHash:digest(image)}
    writeFileSync(root+'/'+tag+'-'+samples.length+'.png',image)
    frames.push(sample);samples.push(sample)
   }
   assert.equal(frames[1].poseHash,frames[5].poseHash)
   console.log(tag,name,compact?'compact':'full',launch,land,'return to launch matched pose',frames[1].imageHash===frames[5].imageHash?'and image':'only')
  }
  builds.push(samples)
  await page.close()
 }
 const [a,b]=builds
 const strip=({imageHash,...r})=>r
 assert.deepEqual(errors,[])
 assert.deepEqual(a.map(strip),b.map(strip))
 console.log('Matched poses and geometry',a.length,'identical PNGs',a.filter((f,i)=>f.imageHash===b[i].imageHash).length)
 writeFileSync(root+'/mounts948.json',JSON.stringify(builds,null,2)+'\n')
}finally{await browser.close()}
