import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
 const p=await b.newPage()
 await p.route('**/menu.html',r=>r.fulfill({contentType:'text/html',body:'<html><head><link rel="stylesheet" href="/web/style.css"></head><body><main id="ui"></main><div id="live"></div></body></html>'}))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'menu.html')
 await p.evaluate(async()=>{window.home=(await import('/web/ui.ts')).home})
 for(const [width,height] of [[761,480],[960,540],[1024,576],[1100,590],[1800,540]]){
  await p.setViewportSize({width,height})
  for(const active of [false,true]){
   const v=await p.evaluate(async active=>{
    window.home(active,false,false)
    await document.fonts.ready
    const el=s=>document.querySelector(s).getBoundingClientRect()
    return [el('.homebody').top-el('.brand').bottom,el('.foot').top-el('.homebody').bottom,el('.mainnav').right/innerWidth,el('.foot').bottom-innerHeight]
   },active)
   console.log(width,height,active,v.map(a=>+a.toFixed(3)))
   assert.ok(v[0]>=0&&v[1]>=0&&v[2]<.46&&v[3]<=0)
  }
 }
}finally{await b.close()}
