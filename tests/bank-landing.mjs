import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const folder='../review/bank-'+(process.env.VERSION||'current')
mkdirSync(folder,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:832,height:468}})
 const errs=[]
 p.on('pageerror',e=>errs.push(e.message))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/gallery.html')
 await p.waitForFunction(()=>!!window.frame)
 for(const tick of [19010,19038,19048,19055,19063,19076]){
  const d=await p.evaluate(t=>window.frame('xc',t,3,false),tick)
  assert.equal(d.tick,tick)
  assert.equal(d.revision,7)
  console.log(d.tick,d.detail,d.calls,d.triangles,d.status)
  await p.screenshot({path:folder+'/'+tick+'.jpg',quality:94})
 }
 assert.deepEqual(errs,[])
}finally{await b.close()}
