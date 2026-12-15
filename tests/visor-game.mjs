import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const folder=(process.env.OUT||'../face955')+'/'
 mkdirSync(folder,{recursive:true})
 const p=await b.newPage({viewport:{width:1120,height:720}})
 p.setDefaultTimeout(105000)
 if(process.env.CINEMATIC)await p.addInitScript(()=>localStorage.setItem('athens-04',JSON.stringify({quality:3,reduced:false})))
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',msg=>{if(msg.type()==='error'&&/shader/i.test(msg.text()))errors.push(msg.text())})
 const click=id=>p.locator('[data-act="'+id+'"]').first().click()
 const wait=async t=>{
  await p.waitForFunction(t=>document.getElementById('seek')?.value===String(t),t)
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.equal(await p.locator('#seek').inputValue(),String(t))
 }
 const take=async(name,t)=>{
  await wait(t)
  await p.screenshot({path:folder+name+'.jpg',quality:97})
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&document.querySelector('.ride-ui').scrollWidth<=innerWidth))
  console.log(name,t,await p.innerText('#camname'))
 }
 await p.goto(process.env.BASE||'http://localhost:5330/')
 await click('archive');await click('riderclose')
 await take('lift',803)
 assert.equal(await p.innerText('#camname'),'Close-up')
 await p.keyboard.press('ArrowRight');await wait(804);await p.keyboard.press('ArrowLeft');await wait(803)
 for(const [name,t] of [['rest',0],['blink',441],['fold',833],['recovery',910],['landing',875]]){
  await p.selectOption('#bookmark',String(t));await take('game-'+name,t)
 }
 await p.setViewportSize({width:375,height:790})
 await p.selectOption('#bookmark','803');await take('phone',803)
 await p.setViewportSize({width:844,height:390})
 await take('landscape',803)
 await click('cam');await take('track',803)
 assert.equal(await p.innerText('#camname'),'Trackside')
 await click('cam');await wait(803)
 assert.equal(await p.innerText('#camname'),'Close-up')
 await click('play');await p.waitForFunction(()=>+document.querySelector('#seek').value>813)
 await click('play')
 console.log('Close-up resumed from Trackside at quarter speed')
 await click('back');await p.waitForSelector('[data-act=riderclose]')
 assert.deepEqual(errors,[])
}finally{await b.close()}
