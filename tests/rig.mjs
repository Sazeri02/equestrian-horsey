import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage()
p.on('pageerror',m=>console.error(m))
const key=process.env.VERSION||'current'
mkdirSync('../review',{recursive:true})
try{
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/rig.html')
 await p.waitForFunction(()=>!!window.inspect)
 for(const [id,small] of [['school',false],['school',true],['contact',false],['test',false],['xc',false],['c',false]]){
  const report=await p.evaluate(([id,small])=>window.inspect(id,small),[id,small])
  const name=id+(small?'-compact':'')
  const peaks=report.peak
  console.log(name,report.first,report.end,JSON.stringify(Object.fromEntries(Object.entries(peaks).map(([k,x])=>[k,[+x.value.toFixed(5),x.tick,x.leg]]))))
  writeFileSync('../review/rig-'+key+'-'+name+'.json',JSON.stringify(report))
  const bound=(id,max)=>assert.ok(peaks[id].value<max,name+' '+id+' at tick '+peaks[id].tick+' measured '+peaks[id].value+' (expected below '+max+')')
  for(const id of ['sole','foreUpper','foreKnee','foreAnkle','hindUpper','hindKnee','hindAnkle'])bound(id,1e-5)
  for(const id of ['armStretch','thighStretch','sleeveStretch','shinStretch'])bound(id,1e-5)
  bound('tailTip',.115)
  bound('helmet',.054)
  bound('foreSocket',.22)
  bound('hindSocket',.08)
  bound('hindRotation0',9)
  bound('headMotion',.054)
  bound('gripMotion',.055)
  if(id==='school'){
    assert.equal(report.skins.length,35,'Missing deformation samples')
    bound('strainFraction',.05)
    bound('stretch99',2.05)
  }
  if(process.argv.includes('--quick'))break
 }
}finally{await b.close()}
