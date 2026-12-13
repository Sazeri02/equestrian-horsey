import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:960,height:540}})
const issues=[]
p.on('pageerror',e=>issues.push(e.message))
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html?graphics=gl')
 await p.waitForFunction(()=>!!window.frame)
 const dir=process.env.REVIEW||'../review'
 mkdirSync(dir,{recursive:true})
 for(const id of ['balanced','deep','late']){
  for(const tick of [784,820,868]){
   const f=await p.evaluate(([id,tick])=>window.frame(id,tick,3,false),[id,tick])
   assert.equal(f.horseTriangles,80000)
   const key=id+'-'+tick
   await p.screenshot({path:dir+'/'+key+'.jpg',quality:95})
   console.log(key,f.gpu,f.detail)
  }
 }
 assert.deepEqual(issues,[])
}finally{await b.close()}
