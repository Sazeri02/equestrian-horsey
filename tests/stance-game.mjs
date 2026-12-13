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
 await click('archive');await click('stance')
 const check=async(t,support)=>{
  await p.waitForFunction(t=>document.querySelector('#seek')?.value===String(t),t)
  if(support)assert.equal(await p.locator('#insight').innerText(),support)
  assert.match(await p.locator('#moment').innerText(),new RegExp('^'+t+' · '))
 }
 await check(781,'Left hind grounded')
 assert.equal(await p.locator('#camname').innerText(),'Trackside')
 assert.equal(await p.locator('#speedplay').inputValue(),'0.25')
 await p.screenshot({path:'../current930.jpg',quality:96})
 await click('attempt1');await check(781,'Hind feet clear')
 await p.screenshot({path:'../prior930.jpg',quality:96})
 await click('attempt0');await click('prev');await check(780,'Left hind grounded')
 await click('next');await check(781,'Left hind grounded')
 await click('play');await p.waitForFunction(()=>+document.querySelector('#seek').value>792)
 for(const n of [875,747,781]){
  await p.selectOption('#bookmark',String(n));await check(n,n===781?'Left hind grounded':undefined)
 }
 await p.setViewportSize({width:375,height:790})
 for(let i=0;i<3;i++)await click('cam')
 assert.equal(await p.locator('#camname').innerText(),'Footwork')
 await check(781,'Left hind grounded')
 await p.screenshot({path:'../footphone930.jpg',quality:94})
 assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await click('attempt1');await check(781,'Hind feet clear')
 assert.deepEqual(errors,[])
 console.log('Offline first vertical passed at 781. Current left hind grounded, earlier both clear. Seek, reverse, play and mobile Footwork passed.')
}finally{await b.close()}
