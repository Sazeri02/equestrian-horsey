// Time the delivered game, without injecting commands into the simulation.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const report=[]
for(const [label,url] of Object.entries({prior:process.env.BEFORE,now:process.env.BASE})){
 if(!url)continue
 for(const wait of (process.env.WAITS||'0,7000').split(',').map(Number)){
  const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  try{
   const p=await browser.newPage({viewport:{width:960,height:540}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(()=>{
    const t=window.measure={counts:[],slices:[],long:[]}
    const now=()=>Math.round(performance.now())
    let last=0
    const raf=()=>{
     const time=now()
     if(last&&time-last>=100)t.slices.push([last,time-last])
     last=time;requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)
    new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.duration>100)t.long.push([Math.round(e.startTime),Math.round(e.duration)])}).observe({type:'longtask',buffered:true})
    const proto=WebGL2RenderingContext.prototype
    for(const method of ['linkProgram','fenceSync','clientWaitSync','drawElements','drawElementsInstanced']){
     const orig=proto[method]
     proto[method]=function(...args){
      const out=orig.apply(this,args)
      const a=t.counts.at(-1)
      if(a)a[method]=(a[method]||0)+1
      if(method==='fenceSync')t.submitted=now()
      return out
     }
    }
    document.addEventListener('click',ev=>{
     const action=ev.target.closest('[data-act]')?.dataset.act
     if(action)t.counts.push({action,at:now()})
    },true)
    new MutationObserver(()=>{
     if(!t.home&&document.querySelector('.home'))t.home=now()
     const hud=document.querySelector('#hud')
     if(hud&&!t.hud)t.hud=now()
     if(hud?.hasAttribute('aria-busy'))t.pending??=now()
     if(t.pending&&hud&&!hud.hasAttribute('aria-busy'))t.ready??=now()
    }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-busy']})
   })
   const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
   await p.goto(url);await p.waitForSelector('.home');await click('ride')
   if(!process.env.INTRO)await click('quick0')
   await click('help0')
   const requested=await p.evaluate(()=>performance.now())
   await p.waitForTimeout(wait)
   await click(process.env.INTRO?'start':'warm')
   await p.waitForFunction(()=>window.measure.ready>0)
   const clock=await p.locator('#clock').innerText()
   for(let i=0;i<3;i++)await p.keyboard.press('w')
   await p.waitForFunction(()=>document.querySelector('#clock')?.textContent.startsWith('0:01'))
   assert.deepEqual(errors,[])
   const m=await p.evaluate(()=>window.measure),start=m.counts.at(-1).at
   assert.equal(clock,'0:00.00')
   assert.ok(m.ready>=m.pending&&m.pending>=m.hud&&m.hud>=start)
   const result={label,wait,clock,late:Math.round(start-requested-wait),build:m.hud-start,submit:m.pending-m.hud,display:m.ready-m.pending,total:m.ready-start,...m}
   console.log(JSON.stringify(result));report.push(result)
   if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(report,null,2)+'\n')
  }finally{await browser.close()}
 }
}
