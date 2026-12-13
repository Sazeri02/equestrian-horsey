import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage({viewport:{width:1280,height:1050}})
 p.on('pageerror',e=>console.log('page error',e.message));p.on('console',e=>console.log('log',e.text().slice(0,180)))
 await p.goto('http://localhost:4203/kit/#schooling',{waitUntil:'domcontentloaded'})
 const v=p.locator('#schoolFilm')
 await v.scrollIntoViewIfNeeded()
 await v.evaluate(async m=>{m.muted=true;await m.play()})
 await p.waitForFunction(()=>document.querySelector('#schoolFilm').currentTime>.45)
 await v.evaluate(m=>m.pause())
 for(const mark of [26,48,57,8,16]){
  await p.locator('#stadium [data-mark="'+mark+'"]').click()
  for (const ms of [110,400]){
   await p.waitForTimeout(ms)
   console.log(mark, await v.evaluate(r=>[r.paused,r.currentTime,r.readyState,r.seeking,r.src.slice(0,32),r.error,document.querySelector('#schoolInfo').textContent]))
  }
  await v.evaluate(r=>r.pause())
 }
}finally{await b.close()}
