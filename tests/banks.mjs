import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('pageerror',e=>{console.error(e);errors.push(e)})
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
 await p.waitForFunction(()=>typeof window.frame==='function')
 mkdirSync('../review',{recursive:true})
 const report={}
 for(const [name,tick,cam,low] of [['bank-exit',21488,3,false],['bank-entry',21355,0,false],['bank-side',21355,3,false],['bank-walk',21410,4,false],['bank-near',21445,13,false],['bank-compact',21488,3,true]]){
  const f=await p.evaluate(args=>window.frame('xc',...args),[tick,cam,low])
  console.log(name,f.triangles,f.calls)
  assert.equal(f.status,0)
  await p.screenshot({path:'../review/'+name+'.jpg',quality:95})
  report[name]=f
 }
 writeFileSync('../review/banks.json',JSON.stringify(report,null,2))
 assert.deepEqual(errors,[])
}finally{await b.close()}
