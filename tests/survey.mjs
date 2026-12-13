import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage()
p.on('pageerror',e=>console.log(e.message))
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/survey.html')
 await p.waitForFunction(()=>!!window.survey)
 const data=await p.evaluate(()=>window.survey())
 writeFileSync('../review/measurements.json',JSON.stringify(data,null,2))
 assert.deepEqual(data.surfaces,[[90,120],[40,80]])
 assert.equal(data.letters.length,12)
 assert.equal(data.letters.filter(l=>l[1]<0).map(l=>l[0]).join(''),'KVESH')
 assert.equal(data.letters.filter(l=>l[1]>0).map(l=>l[0]).join(''),'FPBRM')
 for(let rail of data.rails){
  assert.ok(Math.abs(rail.centre-rail.nominal)<.00001,JSON.stringify(rail))
  assert.ok(Math.abs(rail.top-rail.centre-.051)<.004)
 }
 const second=data.rails.find(q=>q.id==='school'&&q.fence==='2'&&q.plane===1)
 assert.ok(Math.abs(second.span-.75)<.0001&&Math.abs(second.centre-.9)<.0001)
 assert.ok(!data.tight[0]&&data.tight[1]>0)
 console.log('Measured mesh dimensions',data.surfaces,'letters',data.letters.length,'rail centres',data.rails.length,'maximum error in metres',Math.max(...data.rails.map(x=>Math.abs(x.nominal-x.centre))),'tight samples at 6 and 10 m/s',data.tight)
}finally{await b.close()}
