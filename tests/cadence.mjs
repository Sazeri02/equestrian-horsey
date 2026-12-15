// Observe the existing scheduling and Run interfaces on the Vite server.
// The optional STALL case deliberately delays one animation callback.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:720,height:405}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(160000)
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 await p.goto(process.env.BASE||'http://127.0.0.1:5330/?graphics=gl')
 await p.waitForSelector('.home')
 await p.evaluate(async()=>{
  const loaded=name=>performance.getEntriesByType('resource').find(r=>new URL(r.name).pathname==='/web/'+name+'.ts').name
  const impacts=await import(loaded('impacts'))
  const {ArenaAudio}=await import(loaded('audio')),{Run}=await import(loaded('run'))
  const strike=ArenaAudio.prototype.strike,step=Run.prototype.step
  const m=window.metrics={hits:[],frames:[],dispatch:[],ticks:0,early:0,contacts:[]}
  const frame=t=>{if(document.getElementById('hud'))m.frames.push([t,m.ticks]);requestAnimationFrame(frame)}
  requestAnimationFrame(frame)
  const BeatClock=impacts.RideClock||impacts.BeatClock
  const schedule=BeatClock.prototype.times
  BeatClock.prototype.times=function(list,tick,now){
   const times=schedule.call(this,list,tick,now)
   m.dispatch.push([tick,now,list.map((h,i)=>[h.tick,h.kind,h.limb,times[i]])])
   return times
  }
  ArenaAudio.prototype.strike=function(ctx,h,b,when,dest){
   if(h.kind==='grass')m.hits.push([h.tick,h.limb,when,ctx.currentTime])
   return strike.call(this,ctx,h,b,when,dest)
  }
  Run.prototype.step=function(cmd,cb){
   if(this.replaying||!document.getElementById('hud'))return step.call(this,cmd,cb)
   if(document.getElementById('preparing'))m.early++
   m.ticks++
   return step.call(this,cmd,e=>{
    if(e.type===1)m.contacts.push([e.tick,e.limb])
    cb?.(e)
   })
  }
 })
 await click('ride');await click('help0');await click('start')
 await p.waitForSelector('#hud')
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 if(process.env.HOLD||process.env.STALL){
  await p.waitForFunction(()=>!document.querySelector('#preparing')&&window.metrics.ticks>24)
  if(process.env.STALL){
   // Fault injection for this case only. Delay the next frame callback
   // while leaving the scheduler, browser and Web Audio clock running.
   await p.evaluate(()=>{
    const raf=window.requestAnimationFrame
    window.requestAnimationFrame=fn=>{
     if(fn.name!=='loop')return raf(fn)
     window.requestAnimationFrame=raf
     return setTimeout(()=>raf(fn),3500)
    }
   })
   await p.waitForSelector('[data-act=continue]')
   assert.match(await p.locator('main').innerText(),/Display interrupted/)
  }else await p.keyboard.press('Escape')
  await p.waitForSelector('[data-act=continue]')
  const tick=await p.evaluate(()=>window.metrics.ticks)
  await p.waitForTimeout(560)
  assert.equal(await p.evaluate(()=>window.metrics.ticks),tick)
  await click('continue')
 }
 await p.waitForSelector('[data-act=last]')
 assert.match(await p.locator('main').innerText(),/CLEAR ROUND/)
 const m=await p.evaluate(()=>window.metrics)
 const errorsMs=[],times=new Set()
 for(const [i,[tick,leg,time,now]] of m.hits.entries()){
  times.add(now)
  if(i){
   const [t,,when]=m.hits[i-1]
   const gap=(tick-t)/120
   if(gap>0)errorsMs.push(Math.round(Math.abs(gap-(time-when))*1000))
  }
 }
 errorsMs.sort((a,b)=>a-b)
 console.log({ticks:m.ticks,frames:m.frames.length,hits:m.hits.length,dispatches:times.size,errorsMs})
 if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(m))
 assert.equal(m.early,0)
 assert.deepEqual(m.hits.map(h=>h.slice(0,2)),m.contacts)
 assert.ok(m.contacts.length>20)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
