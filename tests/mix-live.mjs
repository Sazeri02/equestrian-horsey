import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1050,height:740}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.notes=[];window.strikes=[];window.vibes=[]
  for(const [cls,list] of [[OscillatorNode,notes],[AudioBufferSourceNode,strikes]]){
   const start=cls.prototype.start,stop=cls.prototype.stop
   cls.prototype.start=function(t=0,...args){
    const entry={at:t,when:this.context.currentTime,len:this.buffer?.length,mono:this.buffer?.sampleRate===24000}
    this.testEntry=entry;list.push(entry);return start.call(this,t,...args)
   }
   cls.prototype.stop=function(t=0){if(this.testEntry)this.testEntry.stop=t;return stop.call(this,t)}
  }
  const pad={connected:true,id:'Fixture controller',index:0,buttons:Array.from({length:16},()=>({value:0,pressed:false})),axes:[0,0,0,0],
   vibrationActuator:{playEffect:async(type,opts)=>vibes.push([type,opts])}}
  navigator.getGamepads=()=>[pad]
 })
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 await p.goto(process.env.BASE||'http://localhost:4199/game/')
 await p.waitForSelector('.home')
 await click('settings');await click('tab4')
 const pref=k=>p.locator('[data-pref="'+k+'"]')
 assert.ok(!await pref('haptic').isChecked())
 for(const key of ['quiet','haptic'])await pref(key).check()
 await pref('offsetMs').press('ArrowRight')
 await pref('horseMix').press('ArrowLeft')
 await p.setViewportSize({width:375,height:710})
 await p.locator('[data-act=calibrate]').scrollIntoViewIfNeeded()
 await click('calibrate')
 await p.waitForFunction(()=>document.getElementById('pulse')?.innerText==='Beat 2')
 await p.screenshot({path:'../mix-phone.jpg'})
 await p.waitForFunction(()=>document.getElementById('pulse')?.innerText==='Done')
 const four=await p.evaluate(()=>window.notes.slice(-4))
 assert.equal(four.length,4)
 for(let i=1;i<4;i++)assert.ok(Math.abs(four[i].at-four[i-1].at-.625)<.003)
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 const cfg=await p.evaluate(()=>JSON.parse(localStorage.getItem('athens-04')))
 assert.equal(cfg.offsetMs,5);assert.equal(cfg.horseMix,.95)
 console.log('Calibration, four clicks at 625 ms, quiet mix, offset and bus persistence, 375 px passed')
 await p.setViewportSize({width:1050,height:740})
 await click('back');await click('ride');await click('help0');await click('start');await p.waitForSelector('#hud')
 for(let j=0;j<3;j++)await p.keyboard.press('w')
 await p.waitForFunction(()=>window.strikes.some(x=>x.mono))
 await p.keyboard.press('Escape')
 await p.waitForSelector('[data-act=continue]')
 const sample=await p.evaluate(()=>strikes.filter(x=>x.mono))
 assert.equal(sample.at(-1).stop,0)
 await p.waitForTimeout(440)
 assert.equal(await p.evaluate(()=>strikes.filter(x=>x.mono).length),sample.length)
 await click('continue')
 await p.waitForSelector('[data-act=last]')
 const {m,v}=await p.evaluate(()=>({m:strikes.filter(x=>x.mono),v:vibes}))
 const max=Math.max(...m.map(h=>h.at-h.when))
 assert.ok(max<=.09601&&m.length>20)
 assert.equal(v.length,1)
 assert.equal(v[0][1].duration,64)
 console.log('Pause cancelled sources, no new strikes while held. Samples',m.length,'maximum lead',max,'mock motor',v)
 await click('last')
 await p.waitForSelector('#seek')
 await p.keyboard.press('Space')
 await p.locator('#seek').evaluate(s=>{s.value='719';s.dispatchEvent(new Event('input',{bubbles:true}))})
 const n=await p.evaluate(()=>window.strikes.length)
 await p.waitForTimeout(660)
 assert.equal(await p.evaluate(()=>window.strikes.length),n)
 assert.equal(await p.evaluate(()=>window.vibes.length),1)
 assert.deepEqual(errors,[])
 console.log('Seek into landing was silent and did not vibrate')
}finally{await browser.close()}
