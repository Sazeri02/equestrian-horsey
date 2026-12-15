// Complete a live Grand Prix and take the offered jump-off without changing
// controls, speed, time, or the scoring engine.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../tour-ui'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:620}})
 p.setDefaultTimeout(100000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const act=key=>p.locator('[data-act="'+key+'"]').first().click()
 const shot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:92})
 await p.goto(process.env.BASE||'http://localhost:5330/?graphics=gl')
 await act('circuit');await act('city1');await act('enterGP')
 await act('help0')
 assert.match(await p.locator('h2').innerText(),/Kaiserpark Run/i)
 await shot('main')
 await act('start');await p.locator('#hud').waitFor()
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 // A rider following the displayed pace prompts with default keys.
 // Observe the HUD only, leaving the simulation and clock untouched.
 await p.evaluate(()=>{
  const cue=document.getElementById('cue')
  let held=false
  window.extensions=0
  const read=()=>{
   const extend=cue.textContent.includes('Lengthen')
   if(extend!==held){
    if(extend)window.extensions++
    window.dispatchEvent(new KeyboardEvent(extend?'keydown':'keyup',{code:'KeyE',key:'e',bubbles:true}))
    held=extend
   }
  }
  new MutationObserver(read).observe(cue,{childList:true,subtree:true,characterData:true})
  read()
 })
 await p.waitForFunction(()=>document.getElementById('clock')?.innerText?.startsWith('0:1'))
 await shot('canter')
 await p.locator('[data-act=last]').waitFor({timeout:205000})
 const result=await p.locator('main').innerText()
 console.log(result.slice(0,190))
 console.log('Pace requests',await p.evaluate(()=>window.extensions))
 assert.match(result,/CLEAR ROUND/)
 assert.match(result,/inside target/i)
 await shot('clear')
 await act('jumpOff')
 assert.match(await p.locator('h2').innerText(),/KAISER SPRINT/i)
 assert.match(await p.locator('.sheet').innerText(),/Thalia/i)
 await shot('jump-off')
 await act('start');await p.locator('#hud').waitFor()
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 await p.locator('[data-act=last]').waitFor({timeout:130000})
 const sprint=await p.locator('main').innerText()
 console.log(sprint.slice(0,190))
 assert.match(sprint,/CLEAR ROUND/)
 await shot('sprint')
 await act('last');await p.locator('#seek').waitFor()
 await shot('replay')
 assert.deepEqual(errors,[])
}finally{await b.close()}
