import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
 await p.waitForFunction(()=>!!window.frame)
 mkdirSync('../review',{recursive:true})
 for(const [t,cam,name] of [[0,12,'sock'],[675,10,'front'],[685,11,'hind']]){
  const f=await p.evaluate(([t,c])=>window.frame('school',t,c,false),[t,cam])
  assert.equal(f.horseTriangles,80000)
  console.log(name,t,cam,f.detail,f.calls,f.triangles)
  await p.screenshot({path:'../review/shoe-'+(process.env.VERSION||'current')+'-'+name+'.jpg',quality:96})
 }
}finally{await b.close()}
