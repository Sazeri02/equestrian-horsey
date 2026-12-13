import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1100,height:660}})
 p.setDefaultTimeout(70000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.env.BASE||'http://localhost:4230/game/')
 const click=a=>p.locator('[data-act="'+a+'"]').first().click()
 await click('settings');await click('tab3')
 await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('MB'))
 await click('offline')
 await p.waitForFunction(()=>document.querySelector('#pack')?.textContent.includes('verified')&&!!navigator.serviceWorker.controller)
 await p.context().setOffline(true);await p.reload()
 await click('archive');await click('extension')
 const check=async(t,support)=>{
  await p.waitForFunction(t=>document.querySelector('#seek')?.value===String(t),t)
  if(support)assert.equal(await p.locator('#insight').innerText(),support)
  assert.match(await p.locator('#moment').innerText(),new RegExp('^'+t+' · '))
 }
 await check(425,'Left hind grounded')
 assert.equal(await p.locator('#camname').innerText(),'Trackside')
 assert.equal(await p.locator('#speedplay').inputValue(),'0.25')
 await p.screenshot({path:'../current931.jpg',quality:96})
 await click('attempt1');await check(425,'Hind feet clear')
 await p.screenshot({path:'../prior931.jpg',quality:96})
 await click('attempt0');await click('prev');await check(424,'Left hind grounded')
 await click('next');await check(425,'Left hind grounded')
 await click('play');await p.waitForFunction(()=>+document.querySelector('#seek').value>436)
 for(const n of [527,399,425]){
  await p.selectOption('#bookmark',String(n));await check(n,n===425?'Left hind grounded':undefined)
 }
 await p.setViewportSize({width:375,height:790})
 for(let i=0;i<3;i++)await click('cam')
 assert.equal(await p.locator('#camname').innerText(),'Footwork')
 await check(425,'Left hind grounded')
 await p.screenshot({path:'../footphone931.jpg',quality:94})
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await click('attempt1');await check(425,'Hind feet clear')
 assert.deepEqual(errors,[])
 console.log('Offline first vertical passed at 425. Current left hind grounded, earlier both clear. Seek, reverse, play and mobile Footwork passed.')
}finally{await b.close()}
