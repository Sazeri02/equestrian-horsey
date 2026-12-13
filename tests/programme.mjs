// Exercise the real user-gesture path in the packaged application. Inspect the
// stereo source nodes separately from the generated mono contact sounds.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const ctx=await b.newContext({viewport:{width:1050,height:740}})
 const p=await ctx.newPage(),errors=[]
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 const url=process.env.BASE||'http://localhost:4209/game/'
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.progression=[]
  const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop
  AudioBufferSourceNode.prototype.start=function(time,offset,...rest){
   const data=this.buffer
   if(data?.numberOfChannels===2){
    const left=data.getChannelData(0),right=data.getChannelData(1)
    let sum=0,side=0,peak=0
    for(let i=0;i<data.length;i++){
     sum+=((left[i]+right[i])*.5)**2;side+=((left[i]-right[i])*.5)**2
     peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))
    }
    progression.push(this.report={seconds:data.duration,loop:this.loop,at:this.context.currentTime,offset:offset||0,hz:data.sampleRate,peak,mono:Math.sqrt(sum/data.length),side:Math.sqrt(side/data.length)})
   }
   return start.call(this,time,offset,...rest)
  }
  AudioBufferSourceNode.prototype.stop=function(t){
   if(this.report)this.report.fade=(t||this.context.currentTime)-this.context.currentTime
   return stop.call(this,t)
  }
 })
 const begin=async()=>{
  await p.goto(url);await p.waitForSelector('.home')
  assert.equal(await p.evaluate(()=>progression.length),0)
  await click('ride')
  await p.waitForFunction(()=>progression.some(r=>r.seconds>50))
  await click('help0');await click('start');await p.waitForSelector('#hud')
  await p.waitForFunction(()=>progression.length>=3)
 }
 await begin()
 await p.keyboard.press('Escape');await p.waitForSelector('[data-act=continue]')
 const paused=await p.evaluate(()=>progression)
 assert.equal(paused.length,3)
 assert.ok(paused.every(r=>r.loop&&r.fade>=0&&r.fade<.27))
 await p.waitForTimeout(560);assert.equal(await p.evaluate(()=>progression.length),3)
 await click('continue')
 for(let j=0;j<3;j++)await p.keyboard.press('w')
 await p.waitForSelector('[data-act=last]',{timeout:60000})
 const result=await p.evaluate(()=>progression)
 console.log('Packaged audio in browser',JSON.stringify(result))
 assert.deepEqual(result.map(x=>Math.round(x.seconds)).sort((x,y)=>x-y),[4,6,6,11,11,59])
 assert.equal(result.filter(r=>!r.loop).length,1)
 assert.ok(result.every(r=>r.hz===32000&&r.peak<.98&&r.mono>.025&&r.side>.002))
 assert.ok(result.filter(r=>r.loop).every(r=>r.fade>=0))
 await click('last');await p.waitForSelector('#seek')
 // The Last replay starts playing at 1×. Let the first pair of beds start before pausing.
 await p.waitForFunction(()=>progression.length>=8)
 await p.keyboard.press('Space')
 const stops=await p.evaluate(()=>progression.length)
 await p.locator('#seek').evaluate(s=>{s.value='719';s.dispatchEvent(new Event('input',{bubbles:true}))})
 await p.waitForTimeout(650)
 assert.equal(await p.evaluate(()=>progression.length),stops)
 assert.deepEqual(errors,[])
 console.log('First gesture, theme fade, resume, clear finish, replay and silent seek passed')
 await ctx.close()
 const quiet=await b.newContext({serviceWorkers:'block'})
 const q=await quiet.newPage()
 q.on('pageerror',e=>errors.push(e.message))
 await q.addInitScript(()=>{
  window.fallback=0
  const start=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(...a){fallback++;return start.call(this,...a)}
 })
 await q.route('**/sound/*.mp3',r=>r.abort())
 await q.goto(url);await q.waitForSelector('.home')
 await q.locator('[data-act=ride]').first().click({force:true})
 await q.waitForFunction(()=>window.fallback>0)
 assert.deepEqual(errors,[])
 console.log('Menu synthesis fallback when sound files unavailable passed')
}finally{await b.close()}
