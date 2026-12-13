import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1140,height:720}}),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto((process.env.BASE||'http://localhost:5173/')+'tests/lab.html')
 await p.waitForFunction(()=>!!window.study)
 mkdirSync('../review',{recursive:true})
 await p.selectOption('#joints','both')
 await p.selectOption('#moment','675')
 const tick=async n=>assert.equal(await p.inputValue('#seek'),String(n))
 await tick(675)
 await p.click('#prev');await tick(674)
 await p.click('#next');await tick(675)
 const probes={}
 for(const [id,t,cam,opt] of [['push',645,0,'near'],['apex',675,0,'both'],['land',716,1,'far'],['touch',1292,2,'both']]){
  await p.selectOption('#joints',opt)
  const [info,shot]=await p.evaluate(([t,cam])=>[window.study(t,cam).joints,document.querySelector('#review').toDataURL('image/jpeg',.96).split(',')[1]],[t,cam])
  assert.equal(info.length,4)
  for(const {angles,error,shift,limit} of info){
   assert.ok(angles.every(a=>a>0&&a<=180),'Degenerate bend at '+t)
   assert.ok(error<.001&&shift<limit,'Length or excursion limit at '+t)
  }
  probes[t]=info
  writeFileSync('../review/bends-'+id+'.jpg',Buffer.from(shot,'base64'))
 }
 writeFileSync('../review/bends.json',JSON.stringify(probes,null,2))
 console.log('Joint angle, segment and excursion checks passed at',Object.keys(probes))
 assert.deepEqual(errors,[])
}finally{await b.close()}
