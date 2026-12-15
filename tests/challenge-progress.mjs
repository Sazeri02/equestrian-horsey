// A fresh local browser profile with best times on both sides of gold.
// Verify that switching aid, mount or venue picks the right record.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1120,height:700}})
 p.setDefaultTimeout(90000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const act=key=>p.locator('[data-act="'+key+'"]').first().click()
 await p.goto(process.env.BASE||'http://127.0.0.1:5330/?graphics=gl')
 await p.locator('[data-act=circuit]').waitFor()
 await p.evaluate(()=>new Promise((resolve,reject)=>{
  const request=indexedDB.open('stride_athens')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
   const tx=request.result.transaction('progress','readwrite')
   tx.objectStore('progress').put({version:2,rides:[],best:{
    'challenge0m0-0-1':153,'challenge0m0-1-0':152.41,'challenge1m0-2-0':155.01,
    'challenge5m0-1-0':40135,'challenge2m3-1-1':141,'challenge3m3-1-1':154
   }},'now')
   tx.oncomplete=()=>{request.result.close();resolve()}
   tx.onerror=()=>reject(tx.error)
  }
 }))
 await p.reload()
 await act('circuit')
 const info=()=>p.locator('#courseInfo').innerText()
 const badges=()=>p.locator('.cities em').allTextContents()
 assert.match(await info(),/1\/10 gold · Best 2:32.41/i)
 assert.equal((await badges())[0],'Gold')
 await act('city1')
 assert.match(await info(),/1\/10 gold · Best 2:35.01/i)
 assert.equal((await badges())[1],'')
 await p.selectOption('#mount','3')
 assert.match(await info(),/2\/10 gold$/i)
 assert.deepEqual((await badges()).slice(0,4),['','','Gold','Gold'])
 await p.selectOption('#track','0')
 assert.doesNotMatch(await info(),/gold|best/i)
 assert.ok((await badges()).every(x=>!x))
 assert.deepEqual(errors,[])
 console.log('Challenge gold persisted across reload and stayed local to each horse and course')
}finally{await browser.close()}
