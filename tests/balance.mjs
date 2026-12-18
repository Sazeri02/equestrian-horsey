import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const key=process.env.VERSION||'current'
const folder='../review/'
mkdirSync(folder,{recursive:true})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/balance.html')
 await p.waitForFunction(()=>!!window.survey)
 const rows=[],pictures=[]
 for(const hill of [false,true])for(const left of [false,true]){
  const out=await p.evaluate(([a,b])=>window.survey(a,b),[hill,left])
  rows.push(out)
  assert.equal(out.samples,1500,'Unexpected steady section duration')
  assert.ok(out.turns*(left?-1:1)>1.4,'Direction or duration changed')
  assert.equal(out.wrong,0,'Outside lean on '+(hill?'hillside':'flat')+' '+(left?'left':'right'))
  assert.ok(out.bank>5&&out.bank<11&&out.rider>2&&out.rider<out.bank,'Unbalanced rider')
  assert.ok(out.poll>32&&out.poll<90,'Neck must follow the turn')
  for(const k of ['arm','thigh','sleeve','shin','wrist','coronet','sole','rein'])assert.ok(out.peak[k].value<.01,k+' diverged at '+out.peak[k].tick)
  assert.ok(out.peak.kneeOffset.value<15&&out.peak.elbowOffset.value<20,'Lateral saddle alignment')
  assert.ok(out.peak.rimShift.value<20,'Shoe moved more than 20 mm')
  assert.ok(out.peak.rimError.value<.1&&out.contactCount>1500,'Bearing surface missed the terrain')
  if(hill)assert.ok(out.peak.crossSlope.value>3,'Insufficient crossfall for slope check')
  console.log(hill?'field':'flat',left?'left':'right',out.bank.toFixed(3),out.rider.toFixed(3),out.poll.toFixed(3),out.wrong,out.turns.toFixed(2),JSON.stringify(Object.fromEntries(Object.entries(out.peak).map(([k,v])=>[k,+v.value.toFixed(3)]))))
  if(!process.argv.includes('--quick'))for(const [t,cam] of (hill?[[361,0],[458,1],[631,3]]:[[458,0],[550,2]])){
   const name='turn-'+key+'-'+(hill?'field':'school')+'-'+(left?'l':'r')+'-'+t
   const detail=await p.evaluate(x=>window.still(...x),[hill,left,t,cam])
   pictures.push({name,...detail})
   await p.screenshot({path:folder+name+'.jpg',quality:95})
  }
 }
 assert.ok(Math.abs(rows[0].bank-rows[1].bank)<.001,'Left and right flat turns disagree')
 writeFileSync(folder+'turns-'+key+'.json',JSON.stringify({rows,pictures},null,2))
}finally{await b.close()}
